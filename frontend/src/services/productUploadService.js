// Lightweight fallback service to persist compared products locally.
// If you later add a backend endpoint, replace the implementation below
// with an API call and keep the same function signature.

export const uploadProduct = async (products = []) => {
  try {
    const key = "uploadedProducts";
    const existing = JSON.parse(localStorage.getItem(key) || "[]");
    const merged = Array.isArray(existing) ? [...products, ...existing] : products;
    // Keep only recent 50 to avoid unbounded growth
    const trimmed = merged.slice(0, 50);
    localStorage.setItem(key, JSON.stringify(trimmed));
    return { success: true, count: products.length };
  } catch (e) {
    // Swallow storage errors to avoid breaking the flow
    return { success: false, error: e?.message || "storage_failed" };
  }
};

export default {
  uploadProduct,
};


