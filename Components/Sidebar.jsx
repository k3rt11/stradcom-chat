import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

export default function ChannelSidebar({
  currentChannel,
  setCurrentChannel,
  onLogout,
}) {
  const [channels, setChannels] = useState([]);
  const [newChannel, setNewChannel] = useState("");

  useEffect(() => {
    fetchChannels();
  }, []);

  async function fetchChannels() {
    const { data } = await supabase.from("channels").select("*").order("name");
    setChannels(data || []);
  }

  async function addChannel() {
    if (!newChannel.trim()) return;
    const { data, error } = await supabase
      .from("channels")
      .insert({ name: newChannel })
      .select()
      .single();
    if (!error && data) {
      setChannels((prev) => [...prev, data]);
      setNewChannel("");
      setCurrentChannel(data);
    }
  }

  return (
    <div className="w-64 bg-white border-r flex flex-col">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="font-semibold text-blue-600">Channels</h2>
        <button
          onClick={onLogout}
          className="text-xs text-gray-600 hover:text-blue-600"
        >
          Logout
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {channels.map((ch) => (
          <div
            key={ch.id}
            onClick={() => setCurrentChannel(ch)}
            className={`p-2 rounded-lg cursor-pointer mb-1 ${
              currentChannel?.id === ch.id
                ? "bg-blue-100 text-blue-700 font-semibold"
                : "hover:bg-gray-100"
            }`}
          >
            # {ch.name}
          </div>
        ))}
      </div>

      <div className="p-3 border-t">
        <input
          type="text"
          placeholder="New channel name"
          className="w-full border rounded-lg px-3 py-1 text-sm"
          value={newChannel}
          onChange={(e) => setNewChannel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addChannel()}
        />
        <button
          onClick={addChannel}
          className="mt-2 w-full bg-blue-600 hover:bg-blue-700 text-white text-sm py-1 rounded-lg transition"
        >
          + Create Channel
        </button>
      </div>
    </div>
  );
}
