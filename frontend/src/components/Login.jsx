import { useState } from "react";
import axios from "axios";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(""); // success/error message
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      // Login request
      const res = await axios.post("http://127.0.0.1:8000/api/login", {
        email,
        password,
      });

      // Save token in localStorage
      localStorage.setItem("token", res.data.token);

      // Success message
      setMessage(`✅ ${res.data.message} Welcome, ${res.data.user.name}!`);

      // Clear form
      setEmail("");
      setPassword("");
    } catch (err) {
      setMessage(
        ` ${err.response?.data?.message || "Login failed"}`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="form"
      className="d-flex justify-content-center align-items-center"
      style={{ minHeight: "80vh", backgroundColor: "#2e3158" }}
    >
      <div
        className="p-5 rounded-4 shadow-lg position-relative"
        style={{ width: "430px", backgroundColor: "#3a3d66" }}
      >
        {/* Logo + Title */}
        <div className="text-center mb-4">
          <div
            className="mx-auto mb-3"
            style={{
              width: "55px",
              height: "55px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #2ad1c9, #3d5af1)",
            }}
          ></div>
          <h3 className="text-white fw-bold">Admin Panel</h3>
          <p className="text-light small">Control panel login</p>
        </div>

        <h5 className="text-white text-center mb-4">Welcome Back!</h5>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="text-white small mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-control bg-transparent text-white border-0 border-bottom rounded-0"
              placeholder="email@example.com"
              style={{ borderBottom: "1px solid #bbbbbb" }}
              required
            />
          </div>

          <div className="mb-4">
            <label className="text-white small mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-control bg-transparent text-white border-0 border-bottom rounded-0"
              style={{ borderBottom: "1px solid #bbbbbb" }}
              required
            />
          </div>

          {message && (
            <p
              className={
                message.startsWith("✅")
                  ? "text-success text-center"
                  : "text-danger text-center"
              }
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            className="btn w-100"
            style={{ backgroundColor: "#2cd4f3", fontWeight: "600" }}
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
