import React from "react";
import "react-responsive-carousel/lib/styles/carousel.min.css"; 
import { Carousel } from "react-responsive-carousel";

const heroImages = [
  { imgUrl: "/assets/images/hero-9.png", alt: "smartwatch" },
  { imgUrl: "/assets/images/hero-8.png", alt: "bag" },
  { imgUrl: "/assets/images/hero-7.png", alt: "lamp" },
  { imgUrl: "/assets/images/hero-6.png", alt: "air fryer" },
  { imgUrl: "/assets/images/smartsavings.png", alt: "chair" },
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

      {/* Decorative arrow */}
      <img
        src="/assets/icons/hand-drawn-arrow.svg"
        alt="arrow"
        style={{
          position: "absolute",
          left: "-15%",
          bottom: 0,
          width: "175px",
          height: "175px",
          zIndex: 0,
        }}
      />
    </div>
  );
};

export default HeroCarousel;
