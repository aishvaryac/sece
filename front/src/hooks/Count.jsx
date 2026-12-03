<<<<<<< HEAD
import { useState } from "react";

export default function useCount(initialValue = 0) {
  const [count, setCount] = useState(initialValue);
  return {
    count,
    increment: () => setCount((value) => value + 1),
    decrement: () => setCount((value) => value - 1),
    reset: () => setCount(initialValue),
  };
}
=======
<<<<<<< HEAD

import { useEffect, useState } from "react";
=======
import { useState } from "react";
import { Button } from "@/components/ui/button";
>>>>>>> 8c496f6dd7c3c0ef5926e039d249209ab34b33a7

const Count = () => {
  const [count, setCount] = useState(0);

<<<<<<< HEAD
  useEffect(() => {
    console.log("From useEffect");
  }, []);

  return (
    <div>
      <h2 className="text-4xl font-bold text-blue-700 mb-5">
        Count: {count}
      </h2>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setCount((c) => c + 1)}
          className="bg-green-600 text-white px-5 py-2 rounded-lg"
        >
          Increment +
        </button>

        <button
          onClick={() => setCount((c) => c - 1)}
          className="bg-red-600 text-white px-5 py-2 rounded-lg"
        >
          Decrement -
        </button>

        <button
          onClick={() => setCount(0)}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg"
        >
          Reset
        </button>
      </div>
=======
  return (
    <div>
      <h3>Count: {count}</h3>
      <Button onClick={() => setCount((c) => c + 1)}>Increase</Button>
>>>>>>> 8c496f6dd7c3c0ef5926e039d249209ab34b33a7
    </div>
  );
};

export default Count;
>>>>>>> c08e1632e89c8186dc445a704aafce6845da9c6c
