import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

export default function Admin() {
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    const getAdmin = async () => {
      const { data } = await supabase.auth.getUser();
      setAdmin(data.user);
    };
    getAdmin();

    const fetchUsers = async () => {
      const { data } = await supabase.from("profiles").select("*");
      setUsers(data || []);
    };

    const fetchMessages = async () => {
      const { data } = await supabase.from("messages").select("*").order("created_at", { ascending: true });
      setMessages(data || []);
    };

    fetchUsers();
    fetchMessages();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="flex justify-between items-center bg-blue-700 text-white px-6 py-3 shadow">
        <h1 className="text-xl font-bold">Admin Dashboard</h1>
        <div className="flex items-center space-x-4">
          <span>{admin?.email}</span>
          <button
            onClick={handleLogout}
            className="bg-white text-blue-700 px-3 py-1 rounded hover:bg-blue-100"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="p-6 grid grid-cols-2 gap-6">
        {/* Users Section */}
        <div className="bg-white rounded-xl shadow p-4">
          <h2 className="text-lg font-bold mb-3">Registered Users</h2>
          <ul className="space-y-2">
            {users.map((u) => (
              <li key={u.id} className="border p-2 rounded-md">
                <p className="font-medium">{u.email}</p>
                <p className={`text-sm ${u.is_online ? "text-green-500" : "text-gray-400"}`}>
                  {u.is_online ? "Online" : "Offline"}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Messages Section */}
        <div className="bg-white rounded-xl shadow p-4">
          <h2 className="text-lg font-bold mb-3">Messages</h2>
          <div className="overflow-y-auto max-h-[70vh] space-y-3">
            {messages.map((m) => (
              <div key={m.id} className="border p-3 rounded-md text-sm">
                <p>
                  <strong>{m.from}</strong> → <strong>{m.to}</strong>
                </p>
                <p>{m.text}</p>
                <p className="text-xs text-gray-400">{new Date(m.created_at).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
