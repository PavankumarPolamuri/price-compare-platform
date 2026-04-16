import React from "react";
import "react-responsive-carousel/lib/styles/carousel.min.css"; 
import { Carousel } from "react-responsive-carousel";

const heroImages = [
  { imgUrl: "https://static.vecteezy.com/system/resources/previews/018/780/169/non_2x/3d-illustration-of-amazon-logo-free-png.png", alt: "Amazon" },
  { imgUrl: "https://www.freepnglogos.com/uploads/flipkart-logo-png/flipkart-logo-transparent-png-download-0.png", alt: "Flipkart" },
  { imgUrl: "https://static.vecteezy.com/system/resources/previews/050/816/807/non_2x/meesho-transparent-icon-free-png.png", alt: "Meesho" },
  { imgUrl: "https://pnghdpro.com/wp-content/themes/pnghdpro/download/social-media-and-brands/myntra-logo-app-icon-hd.png", alt: "Mynthra" },
  { imgUrl: "https://pnghdpro.com/wp-content/themes/pnghdpro/download/social-media-and-brands/croma-logo-hd.png", alt: "croma" },
  { imgUrl: "https://i0.wp.com/blog.ajio.com/wp-content/uploads/2025/04/Ajio-logo.png?w=1060&ssl=1", alt: "Digital Reliance" },
  { imgUrl: "https://assets-netstorage.groww.in/stocks-ipo/logos/logos-110.png", alt: "Snapdeal" },
];

const HeroCarousel = () => {
  return (
    <div style={{ position: "relative", width: "100%", maxWidth: "500px" }}>
      <Carousel
        showThumbs={false}
        infiniteLoop
        showArrows={false}
        showStatus={false}
        autoPlay
        interval={2000}
      >
        {heroImages.map((image) => (
          <img
            key={image.alt}
            src={image.imgUrl}
            alt={image.alt}
            style={{ width: "100%", height: "auto", objectFit: "contain" }}
          />
        ))}
      </Carousel>
    </div>
  );
};

export default HeroCarousel;
