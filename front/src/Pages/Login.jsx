import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData((previous) => ({ ...previous, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.msg || data.message || "Login failed. Check your email and password.");
        return;
      }
      if (!data.token) {
        setError("The server did not return a login token. Check the backend login controller.");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user || {}));
      navigate("/tasks", { replace: true });
    } catch (err) {
      setError("Cannot connect to the backend. Make sure it is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto mt-10 max-w-md rounded-2xl bg-white p-6 shadow">
      <h1 className="mb-5 text-2xl font-bold">Login</h1>
      {error && <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-red-700">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block font-medium">Email</span>
          <input className="w-full rounded border p-3" type="email" name="email"
            autoComplete="email" value={formData.email} onChange={handleChange} required />
        </label>
        <label className="block">
          <span className="mb-1 block font-medium">Password</span>
          <input className="w-full rounded border p-3" type="password" name="password"
            autoComplete="current-password" value={formData.password} onChange={handleChange} required />
        </label>
        <button disabled={loading} className="w-full rounded bg-blue-700 p-3 font-semibold text-white disabled:opacity-60">
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
      <p className="mt-4 text-sm">New user? <Link className="text-blue-700 underline" to="/register">Create an account</Link></p>
    </main>
  );
}
