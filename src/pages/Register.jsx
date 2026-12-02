
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/timebank/register/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username,
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const errorMessage = Object.values(data)
          .flat()
          .join(" ");

        throw new Error(errorMessage || "Registration failed.");
      }

      navigate("/login", { replace: true });

      setUsername("");
      setEmail("");
      setPassword("");

    } catch (err) {
      setError(err.message || "Cannot connect to server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-container">

      <form className="register-box" onSubmit={handleSubmit}>

        <h2>Time Bank</h2>

        <p className="register-subtitle">
          Share Skills. Exchange Time.
        </p>

        <h3>Create Your Account</h3>

        <p className="register-description">
          Join our community and start exchanging skills.
        </p>

        {error && (
          <p className="register-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="register-success" role="status">
            {success}
          </p>
        )}

        <label>Username</label>
        <input
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Create password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />


        <button type="submit" disabled={loading}>
          {loading ? "Creating Account..." : "Register"}
        </button>

        <p className="register-login-link">
          Already have an account?{" "}
          <Link to="/login">Login here</Link>
        </p>

      </form>

    </main>
  );
}
