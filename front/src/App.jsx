<<<<<<< HEAD

import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Components
import Navbar from "./components/ui/Navbar";

// Pages
import Home from "./Pages/Home";
import About from "./Pages/About";
import Contact from "./Pages/Contact";
import Service from "./Pages/Service";
import Products from "./Pages/Products";
import ProductDetails from "./Pages/ProductDetails";
import Task from "./Pages/Task";

const App = () => {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/about" element={<About />} />

        <Route path="/contact" element={<Contact />} />

        <Route path="/service" element={<Service />} />

        <Route path="/products" element={<Products />} />

        <Route
          path="/productDetails/:id"
          element={<ProductDetails />}
        />

        {/* Task Management Page */}
        <Route path="/tasks" element={<Task />} />

      </Routes>
    </BrowserRouter>
=======
import Students from "./components/Students";
import Toggle from "./components/Toggle";
import Count from "./hooks/Count";
import { Button } from "@/components/ui/button";

const App = () => {
  const name = "test";

  return (
    <>
      <div className="pl-96 text-cyan-300 bg-blue-700">App</div>

      <Count />
      <Toggle />

      <Button variant="destructive">Delete</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>

      <h1>This is {name}</h1>
      <Students name="user" age={20} />
    </>
>>>>>>> 8c496f6dd7c3c0ef5926e039d249209ab34b33a7
  );
};

export default App;
