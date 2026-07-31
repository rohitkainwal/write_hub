import React, { useContext } from "react";
import Navbar from "./../components/Navbar";
import { FaEdit } from "react-icons/fa";
import PostCard from "../components/PostCard";
import { Link } from "react-router-dom";
import { PostContext } from "../context/PostContext";

const HomePage = () => {
  const { posts, loadingPosts } = useContext(PostContext);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <Navbar />

      {/* Hero */}
      <div className="text-center pt-14 pb-4 px-4">
        <h1 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600 mb-4">
          Share Your Knowledge
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Discover stories, thinking, and expertise from writers on any topic
        </p>

        <div className="flex gap-4 justify-center mt-6">
          <Link to="/CreatePost">
            <button className="px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 flex items-center gap-2">
              <FaEdit size={18} />
              Write Article
            </button>
          </Link>
          {/*~ dropped the "My Bookmarks" button, there is no bookmark feature behind it yet */}
        </div>
      </div>

      {/* Feed */}
      <div className="max-w-6xl mx-auto px-2 pb-16">
        {!loadingPosts && posts.length > 0 && (
          <h2 className="text-left text-2xl font-bold text-gray-800 px-6 mt-10">
            Latest Articles
            <span className="ml-2 text-sm font-medium text-gray-500">
              ({posts.length})
            </span>
          </h2>
        )}

        {/*! this used to sit inside a text-center wrapper, which centered the whole feed */}
        <PostCard />
      </div>
    </div>
  );
};

export default HomePage;
