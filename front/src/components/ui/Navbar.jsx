
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [loggedIn, setLoggedIn] = useState(
    Boolean(localStorage.getItem("token"))
  );

  React.useEffect(() => {
    setLoggedIn(Boolean(localStorage.getItem("token")));
  }, [location]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setLoggedIn(false);
    navigate("/login", { replace: true });
  };

  return (
    <nav className="flex flex-wrap items-center justify-between gap-4 bg-blue-900 px-8 py-5 text-white shadow-lg">

      <Link to="/" className="text-2xl font-bold">
        PulseWorks AI
      </Link>

      <div className="flex flex-wrap items-center gap-5">

        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link to="/contact">Contact</Link>
        <Link to="/service">Service</Link>
        <Link to="/products">Products</Link>

        {loggedIn ? (
          <>
            <Link
              to="/ai"
              className="rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-blue-900 hover:bg-yellow-300"
            >
              ✨ AI Ask
            </Link>

            <Link to="/tasks">My Tasks</Link>

            <button
              onClick={logout}
              className="rounded border border-white px-3 py-1 hover:bg-white hover:text-blue-900"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}

      </div>
    </nav>
  );
}
