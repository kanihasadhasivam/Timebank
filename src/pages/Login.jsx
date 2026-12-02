
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Login.css";
import API_BASE_URL from "../api";
import exchangeImage from "../assets/timebank-exchange.png";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response =await fetch(
        `${API_BASE_URL}/login/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            password,
          }),
        }
      );

    const data = await response.json();

if (!response.ok || !data.access) {
  throw new Error(data.detail || "Invalid username or password.");
}

// Check user role
const roleResponse = await fetch(
  `${API_BASE_URL}/check-role/`,
  {
    method: "GET",
    headers: {
      Authorization: `Bearer ${data.access}`,
    },
  }
);

const roleData = await roleResponse.json();

if (!roleResponse.ok || !roleData.role) {
  throw new Error("Unable to fetch user role.");
}

const role = roleData.role.toLowerCase();

if (!["admin", "member", "verifier"].includes(role)) {
  throw new Error("Invalid user role.");
}

// Store login details
localStorage.setItem("access_token", data.access);
localStorage.setItem("refresh_token", data.refresh || "");
localStorage.setItem("isLoggedIn", "true");
localStorage.setItem("role", role);
localStorage.setItem("username", roleData.username || username);

navigate("/dashboard", { replace: true });

    } catch (err) {
      setError(err.message || "Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-container">

      {/* LEFT SIDE - LOGIN FORM */}

      <form className="login-box" onSubmit={handleSubmit}>

        

        <h3>Welcome Back!</h3>

        <p className="login-subtitle">
          Login to continue your skill exchange journey.
        </p>

        {error && (
          <p role="alert" className="error-message">
            {error}
          </p>
        )}

        <label>Username</label>

        <input
          type="text"
          placeholder="Enter your username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label>Password</label>

        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="register-link">
          Don't have an account?{" "}
          <Link to="/register">Register here</Link>
        </p>

      </form>

      {/* RIGHT SIDE - IMAGE */}

      <div className="login-visual">

        <img
          src={exchangeImage}
          alt="Two people exchanging their skills"
        />


      </div>

    </main>
  );
}
