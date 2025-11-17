// src/pages/HomePage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { motion } from "framer-motion";
import logo from "../assets/logo.png";


export default function HomePage() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // ✅ Fetch user session
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getSession();
      const currentUser = data?.session?.user;
      if (!currentUser) {
        navigate("/"); // redirect to login if not signed in
      } else {
        setUser(currentUser);
      }
    };
    getUser();
  }, [navigate]);

  // ✅ Logout
  const handleLogout = async () => {
    if (user?.email) {
      await supabase
        .from("profiles")
        .update({ is_online: false })
        .eq("email", user.email);
    }
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-blue-200 to-blue-300 flex flex-col items-center text-gray-800">
      {/* 🧭 Navbar */}
      <nav className="w-full bg-white/70 backdrop-blur-md shadow-md py-3 px-6 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <img
            src="{logo}"
            alt=""
            className="w-10 h-10 rounded-full"
          />
          <h1 className="text-xl font-semibold text-blue-700">
            StradCom Chat
          </h1>
        </div>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-1 rounded-lg shadow transition"
        >
          Logout
        </button>
      </nav>

      {/* 💬 Main Content */}
      <div className="flex-grow flex flex-col justify-center items-center text-center px-6">
        <motion.div
          className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.h2
            className="text-3xl font-bold text-blue-600 mb-4"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
          >
            Welcome 👋
          </motion.h2>

          <p className="text-gray-500 mb-6">
            {user?.email ? `Logged in as: ${user.email}` : "Loading user..."}
          </p>

          <div className="space-y-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/chat")}
              className="w-full bg-blue-600 text-white py-2 rounded-lg shadow hover:bg-blue-700 transition"
            >
              💬 Go to Chat
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/profile")}
              className="w-full bg-indigo-500 text-white py-2 rounded-lg shadow hover:bg-indigo-600 transition"
            >
              👤 View Profile
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="py-4 text-sm text-gray-500">
        Made with ❤️ by <span className="font-semibold">StradCom Team</span>
      </footer>
    </div>
  );
}
