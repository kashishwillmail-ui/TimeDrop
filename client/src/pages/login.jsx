
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("Opening your timeline...");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        setMessage("Login successful ✨");

        setTimeout(() => {
          navigate("/dashboard");
        }, 700);
      } else {
        setMessage(data.message || "Login failed");
      }
    } catch (error) {
      console.error(error);
      setMessage("Cannot connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-glow"></div>

      <Link to="/" className="auth-logo">
        ⏳ <span>TimeDrop</span>
      </Link>

      <div className="auth-card">
        <div className="auth-icon">🔒</div>

        <p className="auth-label">WELCOME BACK</p>

        <h1>Open your timeline.</h1>

        <p className="auth-description">
          Sign in to revisit the messages waiting in your future.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email address</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="auth-button"
            disabled={loading}
          >
            {loading ? "Please wait..." : "Enter TimeDrop →"}
          </button>
        </form>

        {message && (
          <p style={{ textAlign: "center", marginTop: "16px" }}>
            {message}
          </p>
        )}

        <p className="auth-switch">
          New to TimeDrop?{" "}
          <Link to="/signup">Create an account</Link>
        </p>

        <p className="auth-security">
          🔐 Your memories stay private until their moment arrives.
        </p>
      </div>
    </div>
  );
}

export default Login;
