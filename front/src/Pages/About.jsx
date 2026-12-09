import React from "react";
import useCount from "../hooks/Count";
import Parent from "../components/Parent";
import StudentContext from "../content/StudentContext";
import SendMessage from "../components/SendMessage";

const About = () => {
  const Student = "Aishwarya";
  const { count, increment, decrement, reset } = useCount();

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-slate-100 p-6 sm:p-8">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-8 text-center shadow-lg sm:p-10">
        <h1 className="text-4xl font-bold text-blue-800">About Us</h1>

        <p className="mt-4 text-lg text-gray-600">
          PulseWorks AI combines React, Express, MongoDB, OpenRouter AI,
          Cloudinary uploads, and real-time Socket.IO messaging.
        </p>

        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <h2 className="text-2xl font-bold text-slate-900">Counter: {count}</h2>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={increment}
              className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700"
            >
              Increment
            </button>
            <button
              type="button"
              onClick={decrement}
              className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
            >
              Decrement
            </button>
            <button
              type="button"
              onClick={reset}
              className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-slate-800">
          <StudentContext.Provider value={Student}>
            <Parent />
          </StudentContext.Provider>
        </div>

        <SendMessage />
      </div>
    </div>
  );
};

export default About;
