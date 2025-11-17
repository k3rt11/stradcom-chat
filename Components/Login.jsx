import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../supabaseClient";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Handle Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim(),
      });

      if (error) throw error;
      const user = data?.user;
      if (!user) throw new Error("User not found after login");

      console.log("✅ Logged in:", user.email);

      // Mark user online
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          is_online: true,
          last_seen: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (updateError) throw updateError;

      console.log("🟢 User marked online successfully");
      navigate("/home");
    } catch (err) {
      console.error("❌ Login error:", err.message);
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Auto mark offline when closing tab
  useEffect(() => {
    const handleBeforeUnload = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        await supabase
          .from("profiles")
          .update({
            is_online: false,
            last_seen: new Date().toISOString(),
          })
          .eq("id", user.id);
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  // ✅ Manual Logout (for testing)
  const handleLogout = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      await supabase
        .from("profiles")
        .update({
          is_online: false,
          last_seen: new Date().toISOString(),
        })
        .eq("id", user.id);
    }
    await supabase.auth.signOut();
    navigate("/home");
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm">
        <h2 className="text-2xl font-bold text-center mb-6 text-blue-600">
          Welcome Back 👋
        </h2>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mb-4 px-4 py-2 border border-gray-300 rounded-lg"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mb-6 px-4 py-2 border border-gray-300 rounded-lg"
            required
          />

          {errorMsg && (
            <p className="text-red-500 text-sm text-center mb-3">{errorMsg}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition"
          >
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>

        {/* ✅ Sign Up Link */}
        <p className="text-center text-sm mt-5 text-gray-600">
          Don’t have an account?{" "}
          <Link
            to="/signup"
            className="text-blue-600 hover:underline font-medium"
          >
            Sign up
          </Link>
        </p>

        {/* Optional Forgot Password */}
        {/*
        <p className="text-center text-xs mt-2">
          <Link
            to="/forgot-password"
            className="text-gray-500 hover:underline"
          >
            Forgot password?
          </Link>
        </p>
        */}

        {/* For testing logout */}
        <div className="text-center mt-6">
          <button
            onClick={handleLogout}
            className="text-xs text-gray-500 hover:text-blue-500 underline"
          >
            Log out (test)
          </button>
        </div>
      </div>
    </div>
  );
}
