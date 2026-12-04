import React from "react";
import { Link } from "react-router-dom";
import Products from "./Products";

const Home = () => {
  return (
    <div>
      <div className="flex min-h-[42vh] flex-col items-center justify-center bg-blue-50 px-6 py-12 text-center">
        <h1 className="text-4xl font-bold text-blue-900 sm:text-5xl">
          PulseWorks AI Workspace
        </h1>

        <p className="mt-4 max-w-2xl text-lg text-gray-600">
          Full-stack React + Node.js platform with real-time Socket.IO messaging,
          OpenRouter AI chat, JWT task management, and product catalog.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/about"
            className="rounded-lg bg-blue-700 px-5 py-2.5 font-semibold text-white hover:bg-blue-800"
          >
            Socket.IO Message Demo
          </Link>
          <Link
            to="/ai"
            className="rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-blue-900 hover:bg-yellow-300"
          >
            Ask PulseWorks AI
          </Link>
          <Link
            to="/tasks"
            className="rounded-lg border border-blue-700 bg-white px-5 py-2.5 font-semibold text-blue-700 hover:bg-blue-50"
          >
            Manage Tasks
          </Link>
        </div>
      </div>

      {/* Display all products on Home page */}
      <Products />
    </div>
  );
};

export default Home;
