
import Link from "next/link";

export default function HomePage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "60px 20px",
        fontFamily: "Arial, sans-serif",
        textAlign: "center",
        background: "#f8fafc",
      }}
    >
      <h1 style={{ fontSize: "42px", color: "#2563eb" }}>
        SmartRide
      </h1>

      <h2 style={{ marginTop: "25px" }}>
        Your Ride, Your Way!
      </h2>

      <p style={{ marginTop: "15px", color: "#64748b" }}>
        Book affordable and reliable rides across India.
      </p>

      <div style={{ marginTop: "35px" }}>
        <Link href="/login">
          <button style={buttonStyle}>Login</button>
        </Link>

        <Link href="/signup">
          <button style={buttonStyle}>Create Account</button>
        </Link>
      </div>
    </main>
  );
}

const buttonStyle = {
  padding: "14px 28px",
  margin: "10px",
  border: "none",
  borderRadius: "8px",
  background: "#2563eb",
  color: "#ffffff",
  fontSize: "16px",
  cursor: "pointer",
};
