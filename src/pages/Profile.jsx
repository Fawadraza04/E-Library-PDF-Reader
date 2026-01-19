import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";

const Profile = ({ user }) => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    booksRead: 0,
    inProgress: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const userBooksData = JSON.parse(
          localStorage.getItem("userBooks") || "{}",
        );

        // Filter books for current user
        const books = Object.values(userBooksData).filter(
          (book) => book.userId === user.uid,
        );

        const completed = books.filter((book) => book.progress >= 100).length;
        const inProgress = books.filter((book) => book.progress < 100).length;
        const totalPages = books.reduce(
          (sum, book) => sum + (book.lastPage || 0),
          0,
        );

        setStats({
          booksRead: completed,
          inProgress: inProgress,
          totalPages: totalPages,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (err) {
      console.log(err);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center p-4">
        <div className="glass-card p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold text-white mb-2">Login Required</h2>
          <p className="text-white/60 mb-6">
            Please login to view your profile.
          </p>
          <Link to="/login" className="btn-primary inline-block">
            Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen animated-bg py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Profile Card */}
        <div className="glass-card p-8 text-center mb-6">
          {/* Avatar */}
          <div className="w-28 h-28 mx-auto mb-6 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center overflow-hidden border-4 border-red-500/30">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-5xl text-white">U</span>
            )}
          </div>

          <h1 className="text-3xl font-bold text-white mb-2">
            {user.displayName || "Reader"}
          </h1>
          <p className="text-white/50 text-lg mb-8">{user.email}</p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <span className="text-3xl font-bold text-green-400 block">
                {loading ? "..." : stats.booksRead}
              </span>
              <span className="text-sm text-white/50">Books Read</span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <span className="text-3xl font-bold text-blue-400 block">
                {loading ? "..." : stats.inProgress}
              </span>
              <span className="text-sm text-white/50">In Progress</span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-xl p-4">
              <span className="text-3xl font-bold text-purple-400 block">
                {loading ? "..." : stats.totalPages}
              </span>
              <span className="text-sm text-white/50">Pages Read</span>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full py-3 bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold rounded-xl hover:from-red-700 hover:to-red-800 transition-all duration-300 flex items-center justify-center gap-2"
          >
            Logout
          </button>
        </div>

        {/* Account Info Card */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            Account Information
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-white/10">
              <span className="text-white/60">Email</span>
              <span className="text-white">{user.email}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-white/10">
              <span className="text-white/60">Member Since</span>
              <span className="text-white">
                {user.metadata?.creationTime
                  ? new Date(user.metadata.creationTime).toLocaleDateString()
                  : "N/A"}
              </span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-white/60">Account Status</span>
              <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
                Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
