import React from "react";
import { Link } from "react-router-dom";

const Home = ({ user }) => {
  return (
    <div className="min-h-screen animated-bg">
      {/* Hero Section */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 drop-shadow-lg">
          Welcome to{" "}
          <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            E-Library
          </span>
        </h1>
        <p className="text-xl text-white/70 mb-10 max-w-2xl mx-auto">
          Your digital reading companion. Access thousands of books anytime,
          anywhere.
        </p>
        {user ? (
          <Link
            to="/library"
            className="inline-block px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/25"
          >
            Browse Library
          </Link>
        ) : (
          <div className="flex gap-4 justify-center flex-wrap">
            <Link
              to="/signup"
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/25"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="px-8 py-4 bg-white/10 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/20 transition-all duration-300"
            >
              Login
            </Link>
          </div>
        )}
      </div>

      {/* Features Section */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-white text-center mb-12">
          Features
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-card p-6 text-center hover:scale-105 transition-transform duration-300">
            <h3 className="text-xl font-semibold text-white mb-2">
              Read Anywhere
            </h3>
            <p className="text-white/60">
              Access your books from any device with our responsive PDF reader.
            </p>
          </div>
          <div className="glass-card p-6 text-center hover:scale-105 transition-transform duration-300">
            <h3 className="text-xl font-semibold text-white mb-2">
              Save Progress
            </h3>
            <p className="text-white/60">
              Never lose your place. We remember where you left off.
            </p>
          </div>
          <div className="glass-card p-6 text-center hover:scale-105 transition-transform duration-300">
            <h3 className="text-xl font-semibold text-white mb-2">
              Easy Search
            </h3>
            <p className="text-white/60">
              Find books by title, author, or category in seconds.
            </p>
          </div>
          <div className="glass-card p-6 text-center hover:scale-105 transition-transform duration-300">
            <h3 className="text-xl font-semibold text-white mb-2">
              My Library
            </h3>
            <p className="text-white/60">
              Build your personal collection of favorite books.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
