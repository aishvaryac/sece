
import React from "react";

export default function AIChat() {
    return (
        <div className="min-h-screen bg-blue-50 p-10 text-center">
            <h1 className="text-4xl font-bold text-blue-900">
                PulseWorks AI Chat
            </h1>

            <p className="mt-5 text-xl">
                Welcome to AI Assistant!
            </p>

            <textarea
                className="mt-8 w-full max-w-xl rounded-lg border p-4"
                rows="4"
                placeholder="Ask AI something..."
            />

            <br />

            <button className="mt-4 rounded-lg bg-blue-700 px-8 py-3 text-white">
                Ask AI
            </button>
        </div>
    );
}
