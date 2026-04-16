from fastapi import APIRouter
from pydantic import BaseModel
import logging
from concurrent.futures import ThreadPoolExecutor, as_completed

from scraper import scrape_amazon_lowest_price, scrape_flipkart, scrape_snapdeal

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

price_router = APIRouter()


# =========================
# Request body schema
# =========================
class ProductQuery(BaseModel):
    product_name: str


# =========================
# Default headers
# =========================
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    )
}


# =========================
# Helper function to fetch prices
# =========================
def normalize_product_data(data, site):
    """Normalize product data to ensure consistent delivery and rating fields."""
    if not data:
        return None

    # --- Delivery normalization ---
    raw_delivery = data.get('delivery') or data.get('delivery_text') or data.get('delivery_date')

    def sanitize_delivery(value: str) -> str:
        if not value:
            return "Check on site"
        text = str(value).strip()
        # Collapse whitespace
        import re as _re
        text = _re.sub(r"\s+", " ", text)
        # Common verbose prefixes to drop
        prefixes = [
            "Delivery:", "Delivered by", "Delivery by", "Get it by",
            "Expected by", "Generally delivered in", "Delivery available",
        ]
        for p in prefixes:
            if text.lower().startswith(p.lower()):
                text = text[len(p):].strip()
                break
        # Keep short, date-like or day-range text
        return text if text else "Check on site"

    delivery_clean = sanitize_delivery(raw_delivery)
    
    # Preserve enhanced delivery information
    delivery_charges = data.get('delivery_charges')
    delivery_type = data.get('delivery_type')
    delivery_text_full = data.get('delivery_text')

    # --- Rating normalization ---
    raw_rating = data.get('rating')
    rating_value = None
    if isinstance(raw_rating, (int, float)):
        rating_value = float(raw_rating)
    elif isinstance(raw_rating, str):
        import re as _re
        m = _re.search(r"(\d+(?:\.\d+)?)", raw_rating)
        if m:
            try:
                rating_value = float(m.group(1))
            except Exception:
                rating_value = None
    # Clamp to 0-5 if parsed
    if isinstance(rating_value, float):
        if rating_value < 0:
            rating_value = 0.0
        if rating_value > 5:
            # Some sites report percentages like 90; convert 0-100 → 0-5 if needed
            rating_value = 5.0 if rating_value > 10 else rating_value

    # Reviews / number of ratings
    raw_reviews = data.get('reviews') or data.get('review_count') or data.get('num_ratings')
    num_ratings = 0
    if raw_reviews is not None:
        try:
            num_ratings = int(str(raw_reviews).replace(',', '').strip())
        except Exception:
            num_ratings = 0

    # Ensure site is set
    if 'site' not in data:
        data['site'] = site

    # Image pick (prefer primary image, else first of list)
    image_val = data.get('image')
    if not image_val and isinstance(data.get('images'), list) and data['images']:
        image_val = data['images'][0]

    normalized = {
        "title": data.get('title', f"Product ({site})"),
        "price": data.get('price', 0) or 0,
        "original_price": data.get('original_price') or data.get('mrp', 0) or 0,
        "discount": data.get('discount') or "0%",
        "rating": rating_value,  # numeric 0-5 or None
        "num_ratings": num_ratings,
        "reviews": num_ratings,  # keep legacy key too
        "delivery": delivery_clean,
        "delivery_date": delivery_clean,  # keep for frontend compatibility
        "site": site,
        "url": data.get('url', '#') or '#',
        "image": image_val,
        "emi": data.get('emi'),
        "description": data.get('description') or data.get('title', ''),
    }
    
    # Add enhanced delivery information if available
    if delivery_charges:
        normalized["delivery_charges"] = delivery_charges
    if delivery_type:
        normalized["delivery_type"] = delivery_type
    if delivery_text_full and delivery_text_full != delivery_clean:
        normalized["delivery_text"] = delivery_text_full

    return normalized


def fetch_prices(product_name: str, pincode: str = "534002"):
    """Fetch prices from all e-commerce sites in parallel."""
    results = []
    
    def fetch_amazon():
        try:
            amazon_data = scrape_amazon_lowest_price(product_name, pincode=pincode, headless=True)
            if amazon_data and not amazon_data.get('error'):
                normalized = normalize_product_data(amazon_data, "Amazon")
                if normalized and normalized.get('price', 0) > 0:
                    return normalized
        except Exception as e:
            logger.warning(f"Error fetching Amazon: {e}")
        return None
    
    def fetch_flipkart():
        try:
            flipkart_data = scrape_flipkart(product_name, pincode=pincode, headless=True)
            if flipkart_data:
                normalized = normalize_product_data(flipkart_data, "Flipkart")
                if normalized and normalized.get('price', 0) > 0:
                    return normalized
        except Exception as e:
            logger.warning(f"Error fetching Flipkart: {e}")
        return None
    
    def fetch_snapdeal():
        try:
            snapdeal_data = scrape_snapdeal(product_name, pincode=pincode, headless=True)
            if snapdeal_data:
                normalized = normalize_product_data(snapdeal_data, "Snapdeal")
                if normalized and normalized.get('price', 0) > 0:
                    return normalized
        except Exception as e:
            logger.warning(f"Error fetching Snapdeal: {e}")
        return None

    try:
        # Run all scrapers in parallel
        with ThreadPoolExecutor(max_workers=3) as executor:
            future_amazon = executor.submit(fetch_amazon)
            future_flipkart = executor.submit(fetch_flipkart)
            future_snapdeal = executor.submit(fetch_snapdeal)
            
            # Map futures to site names for logging
            futures_map = {
                future_amazon: 'amazon',
                future_flipkart: 'flipkart',
                future_snapdeal: 'snapdeal'
            }
            
            # Collect results as they complete
            for future in as_completed(futures_map.keys()):
                site = futures_map[future]
                try:
                    result = future.result()
                    if result:
                        results.append(result)
                except Exception as e:
                    logger.warning(f"{site.capitalize()} scraper error: {e}")
        
    except Exception as e:
        logger.error(f"Error in fetch_prices: {e}")

    return results


# =========================
# Endpoint: Get lowest price
# =========================
@price_router.post("/get-lowest-price")
def get_lowest_price(query: ProductQuery):
    all_prices = fetch_prices(query.product_name)
    valid_prices = [p for p in all_prices if p.get("price", 0) > 0]

    if not valid_prices:
        return {
            "lowest_price": 0,
            "site": "",
            "product_url": "",
            "emi": None,
            "image": None,
            "delivery_date": None,
            "all_prices": []
        }

    # Find lowest price product
    lowest = min(valid_prices, key=lambda x: x.get("price", float('inf')))

    # Return structure matching frontend expectations
    return {
        "lowest_price": lowest.get("price", 0),
        "site": lowest.get("site", ""),
        "product_url": lowest.get("url", ""),
        "emi": lowest.get("emi"),
        "image": lowest.get("image"),
        "delivery_date": lowest.get("delivery") or lowest.get("delivery_date"),
        "all_prices": all_prices  # Frontend expects this array with all products
    }


# =========================
# Endpoint: Root check
# =========================
@price_router.get("/")
def router_root():
    return {"message": "Price scraper router is running"}