
<<<<<<< HEAD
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
=======
import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
    return (
        <nav className="flex flex-wrap items-center justify-between gap-4 bg-blue-900 px-8 py-5 text-white shadow-lg">

            <h1 className="text-2xl font-bold">
                PulseWorks AI
            </h1>

            <div className="flex flex-wrap gap-6">

                <Link to="/" className="hover:text-yellow-300">
                    Home
                </Link>

                <Link to="/about" className="hover:text-yellow-300">
                    About
                </Link>

                <Link to="/contact" className="hover:text-yellow-300">
                    Contact
                </Link>

                <Link to="/service" className="hover:text-yellow-300">
                    Service
                </Link>

                <Link to="/products" className="hover:text-yellow-300">
                    Products
                </Link>

                <Link to="/tasks" className="hover:text-yellow-300">
                    Tasks
                </Link>

            </div>
        </nav>
    );
};

export default Navbar;
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
