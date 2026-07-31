import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { FaArrowLeft } from "react-icons/fa";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <Navbar />

      <div className="flex flex-col items-center justify-center px-4 py-24 text-center">
        <h1 className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600">
          404
        </h1>
        <h2 className="text-2xl font-bold text-gray-800 mt-4">
          This page doesn't exist
        </h2>
        <p className="text-gray-600 mt-2 max-w-md">
          The link might be broken, or the page may have been moved.
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
        >
          <FaArrowLeft size={14} />
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
