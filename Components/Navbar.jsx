// src/components/Navbar.jsx
import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();

  // 🧠 Fetch the logged-in user's profile
  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        setUserEmail(user.email);

        // Optional: Fetch name from `profiles` table if you store it there
        const { data: profile } = await supabase
          .from("profiles")
          .select("name")
          .eq("id", user.id)
          .single();

        if (profile) setUserName(profile.name);
      }
    };

    fetchUser();
  }, []);

  // 🧠 Logout properly
  const handleLogout = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      // Mark the current user offline
      await supabase
        .from("profiles")
        .update({
          is_online: false,
          last_seen: new Date().toISOString(),
        })
        .eq("id", user.id);
    }

    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <nav className="bg-blue-600 text-white px-6 py-3 flex justify-between items-center shadow-md">
      <h1 className="font-bold text-lg">💬 Messenger App</h1>

      <div className="flex items-center space-x-4">
        <span className="text-sm font-medium">
          {userName || userEmail || "Guest"}
        </span>
        <button
          onClick={handleLogout}
          className="bg-white text-blue-600 px-3 py-1 rounded-lg hover:bg-gray-100 transition"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
