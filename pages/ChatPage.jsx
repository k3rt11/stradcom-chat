import React, { useEffect, useState, useRef } from "react";
import { supabase } from "../supabaseClient";
import Navbar from "../Components/Navbar";
import { useNavigate } from "react-router-dom";
import EmojiPicker from "emoji-picker-react";
import { Paperclip, Smile } from "lucide-react";

export default function ChatPage() {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [channels, setChannels] = useState([]);
  const [activeChannel, setActiveChannel] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [users, setUsers] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  // ✅ Load session and user profile
  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      const currentUser = data?.session?.user;
      if (!currentUser) {
        navigate("/");
        return;
      }

      setUser(currentUser);

      await supabase
        .from("profiles")
        .update({ is_online: true, last_seen: new Date().toISOString() })
        .eq("id", currentUser.id);
    };

    init();
  }, [navigate]);

  // ✅ Fetch channels
  useEffect(() => {
    const loadChannels = async () => {
      const { data, error } = await supabase
        .from("channels")
        .select("*")
        .order("name");

      if (error) console.error(error);
      setChannels(data || []);
      if (data?.length && !activeChannel) setActiveChannel(data[0]);
    };
    loadChannels();
  }, [activeChannel]);

  // ✅ Fetch messages
  useEffect(() => {
    if (!activeChannel) return;

    const loadMessages = async () => {
      const { data, error } = await supabase
        .from("messages")
        .select("id, user_id, text, file_url, created_at")
        .eq("channel_id", activeChannel.id)
        .order("created_at", { ascending: true });

      if (error) {
        console.error("Error fetching messages:", error);
        return;
      }

      // Fetch sender emails for all messages
      const enriched = await Promise.all(
        data.map(async (msg) => {
          const { data: profile } = await supabase
            .from("profiles")
            .select("email")
            .eq("id", msg.user_id)
            .single();
          return { ...msg, email: profile?.email || "Unknown" };
        })
      );

      setMessages(enriched);
    };

    loadMessages();

    // Realtime updates
    const sub = supabase
      .channel(`messages_${activeChannel.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        async (payload) => {
          if (payload.new.channel_id === activeChannel.id) {
            const { data: profile } = await supabase
              .from("profiles")
              .select("email")
              .eq("id", payload.new.user_id)
              .single();
            setMessages((prev) => [
              ...prev,
              { ...payload.new, email: profile?.email || "Unknown" },
            ]);
          }
        }
      )
      .subscribe();

    return () => supabase.removeChannel(sub);
  }, [activeChannel]);

  // ✅ Fetch all users for sidebar
  useEffect(() => {
    const fetchUsers = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("email, is_online, last_seen");
      setUsers(data || []);
    };
    fetchUsers();
  }, []);

  // ✅ Send text message
  const sendMessage = async () => {
    if (!newMessage.trim() || !activeChannel || !user) return;

    const { error } = await supabase.from("messages").insert([
      {
        user_id: user.id,
        channel_id: activeChannel.id,
        text: newMessage.trim(),
      },
    ]);

    if (error) console.error("Send message error:", error);
    setNewMessage("");
    setShowEmoji(false);
  };

  // ✅ Emoji handler
  const onEmojiClick = (emojiData) => {
    setNewMessage((prev) => prev + emojiData.emoji);
  };

  // ✅ File upload handler
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file || !activeChannel || !user) return;

    setUploading(true);
    const bucket = "chat-files";
    const fileName = `${user.id}-${Date.now()}-${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(fileName, file);

    if (uploadError) {
      alert("Upload failed. Make sure 'chat-files' bucket exists.");
      console.error(uploadError);
      setUploading(false);
      return;
    }

    const { data: publicURL } = supabase.storage
      .from(bucket)
      .getPublicUrl(fileName);

    await supabase.from("messages").insert([
      {
        user_id: user.id,
        channel_id: activeChannel.id,
        text: "📎 File uploaded",
        file_url: publicURL.publicUrl,
      },
    ]);

    setUploading(false);
  };

  // ✅ UI
  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <Navbar userEmail={user?.email} />

      <div className="flex flex-1">
        {/* Channels sidebar */}
        <div className="w-64 bg-white border-r flex flex-col">
          <h2 className="p-4 font-semibold text-lg border-b">Channels</h2>
          <div className="flex-1 overflow-y-auto">
            {channels.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveChannel(c)}
                className={`w-full text-left px-4 py-2 hover:bg-blue-100 ${
                  activeChannel?.id === c.id ? "bg-blue-200 font-bold" : ""
                }`}
              >
                #{c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Chat area */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b bg-white">
            <h1 className="text-lg font-semibold">
              #{activeChannel?.name || "Select a channel"}
            </h1>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 bg-gray-50 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.email === user?.email ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`px-4 py-2 rounded-2xl max-w-xs break-words shadow-sm ${
                    msg.email === user?.email
                      ? "bg-blue-500 text-white"
                      : "bg-white text-gray-800"
                  }`}
                >
                  {msg.file_url ? (
                    <a
                      href={msg.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-sm"
                    >
                      📎 {msg.file_url.split("/").pop()}
                    </a>
                  ) : (
                    <p className="text-sm">{msg.text}</p>
                  )}
                  <p className="text-xs opacity-70 mt-1">
                    {msg.email === user?.email ? "You" : msg.email}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Input area */}
          <div className="p-3 border-t bg-white flex items-center gap-2 relative">
            <button
              onClick={() => setShowEmoji((v) => !v)}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <Smile size={22} />
            </button>

            <input
              type="text"
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              className="flex-1 border rounded-full px-4 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />

            <button
              onClick={() => fileInputRef.current.click()}
              disabled={uploading}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <Paperclip size={22} />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
            />

            <button
              onClick={sendMessage}
              className="bg-blue-500 text-white px-5 py-2 rounded-full hover:bg-blue-600"
            >
              Send
            </button>

            {showEmoji && (
              <div className="absolute bottom-14 left-3 z-10">
                <EmojiPicker onEmojiClick={onEmojiClick} />
              </div>
            )}
          </div>
        </div>

        {/* Users sidebar */}
        <div className="w-64 bg-white border-l flex flex-col">
          <h2 className="p-4 font-semibold text-lg border-b">Users</h2>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {users.map((u) => (
              <div
                key={u.email}
                className="flex items-center justify-between border-b pb-1"
              >
                <p className="text-sm">{u.email}</p>
                <span
                  className={`w-3 h-3 rounded-full ${
                    u.is_online ? "bg-green-500" : "bg-gray-400"
                  }`}
                ></span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
