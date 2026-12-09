
import React from "react";
import useCount from "../hooks/Count";
import Parent from "../components/Parent";
import StudentContext from "../content/StudentContext";
import SendMessage from "../components/SendMessage";

const About = () => {

    const Student = "Aishwarya";

    const { count, increment, decrement, reset } = useCount();

    return (
        <div className="flex min-h-[80vh] items-center justify-center bg-slate-100 p-8">

            <div className="w-full max-w-2xl rounded-xl bg-white p-10 text-center shadow-lg">

                <h1 className="text-4xl font-bold text-blue-800">
                    About Us
                </h1>

                <p className="mt-5 text-lg text-gray-600">
                    This website is created to practice React JS,
                    JavaScript, components, hooks and API integration.
                </p>

                {/* Counter */}
                <div className="mt-8">
                    <h2 className="text-2xl font-bold">
                        Counter: {count}
                    </h2>

                    <div className="mt-4 flex justify-center gap-3">
                        <button
                            onClick={increment}
                            className="rounded bg-green-600 px-4 py-2 text-white">
                            Increment
                        </button>

                        <button
                            onClick={decrement}
                            className="rounded bg-red-600 px-4 py-2 text-white">
                            Decrement
                        </button>

                        <button
                            onClick={reset}
                            className="rounded bg-blue-600 px-4 py-2 text-white">
                            Reset
                        </button>
                    </div>
                </div>

                {/* Student Context */}
                <div className="mt-8">
                    <StudentContext.Provider value={Student}>
                        <Parent />
                    </StudentContext.Provider>
                </div>

                {/* Socket.IO Send Message */}
                <div className="mt-8 border-t pt-6">
                    <SendMessage />
                </div>

            </div>
        </div>
    );
};

export default About;
