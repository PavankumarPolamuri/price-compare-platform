import ScrollAnimationWrapper from "./ScrollAnimationWrapper";
import { useRef,useState, useEffect } from "react";

function TestimonialCard({ name, username, text, profile }) {
  const cardRef = useRef();
  const [glow, setGlow] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setGlow(true);
          setTimeout(() => setGlow(false), 800); // glow lasts 0.8s
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      style={{
        background: "#fff",
        borderRadius: "16px",
        boxShadow: glow
          ? "0 0 20px 4px rgba(255,20,147,0.6)"
          : "0 0 0 1px #e5e7eb",
        padding: "24px",
        minWidth: "275px",
        minHeight: "140px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        transition: "transform 0.3s ease, box-shadow 0.3s ease, border 0.3s ease",
        cursor: "pointer",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-8px)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
    >
      <img
        src={profile}
        alt={name}
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "50%",
          objectFit: "cover",
          position: "absolute",
          top: "-20px",
          left: "16px",
          border: "2px solid #ff1493",
          transition: "transform 0.3s ease",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.2)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      />
      <div style={{ marginTop: "24px" }}>
        <div style={{ fontWeight: "bold", marginLeft: "56px" }}>{name}</div>
        <div style={{ color: "#888", fontSize: "14px", marginBottom: "16px", marginLeft: "56px" }}>
          @{username}
        </div>
        <div style={{ fontSize: "16px", marginLeft: "56px" }}>{text}</div>
      </div>
      <div style={{ color: "#bbb", marginTop: "16px", fontSize: "13px", marginLeft: "56px" }}>
        3 days ago
      </div>
    </div>
  );
}

// Testimonials Grid Component
export default function Testimonials() {
  const data = [
    {
      name: "Rohit Sharma",
      username: "rohit123",
      text: "Compario helped me quickly find the best deals on Amazon and Flipkart. I saved a lot of money!",
      profile: "https://randomuser.me/api/portraits/men/11.jpg",
    },
    {
      name: "Priya Singh",
      username: "priya_s",
      text: "The image upload feature is amazing! I just snap a product and Compario instantly finds the lowest prices for me.",
      profile: "https://randomuser.me/api/portraits/women/21.jpg",
    },
    {
      name: "Ankit Verma",
      username: "ankitv",
      text: "I love how easy it is to compare prices across multiple e-commerce platforms. Compario saves my time and effort.",
      profile: "https://randomuser.me/api/portraits/men/33.jpg",
    },
    {
      name: "Sneha Patel",
      username: "sneha_patel",
      text: "Finding the best deals was never this simple. Compario gives me real-time prices and recommendations.",
      profile: "https://randomuser.me/api/portraits/women/42.jpg",
    },
    {
      name: "Vikram Kumar",
      username: "vikramk",
      text: "I highly recommend Compario to anyone who shops online. It’s fast, reliable, and shows the lowest prices instantly.",
      profile: "https://randomuser.me/api/portraits/men/55.jpg",
    },
    {
      name: "Aisha Khan",
      username: "aishak",
      text: "The comparison feature of Compario is a game-changer. I no longer have to check multiple websites manually.",
      profile: "https://randomuser.me/api/portraits/women/63.jpg",
    },
  ];

  return (
    <div style={{ padding: "60px 20px", background: "#f8fafc" }}>
      <h1
        style={{
          textAlign: "center",
          fontSize: "2.5rem",
          fontWeight: "bold",
          marginBottom: "36px",
          color: "#023e8a",
        }}
      >
        Don’t just take our word for it
      </h1>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "24px",
          maxWidth: "1200px",
          margin: "0 auto",
        }}
      >
        {data.map((item, index) => (
          <ScrollAnimationWrapper key={index} delay={index * 100}>
            <TestimonialCard
              name={item.name}
              username={item.username}
              text={item.text}
              profile={item.profile}
            />
          </ScrollAnimationWrapper>
        ))}
      </div>
    </div>
  );
}