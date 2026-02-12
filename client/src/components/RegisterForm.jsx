import React, { useState } from "react";
import { api } from "../api";

function RegisterForm({ onLoggedIn }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/register", {
        name,
        email,
        password,
        inviteCode: inviteCode || undefined,
      });
      onLoggedIn(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to register");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="text-xs text-red-400 bg-red-900/20 border border-red-700 rounded-md px-3 py-2">
          {error}
        </div>
      )}
      <div className="space-y-1">
        <label className="text-xs text-slate-300">Full name</label>
        <input
          type="text"
          className="w-full rounded-lg bg-slate-900/70 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-ye-teal"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs text-slate-300">Email</label>
        <input
          type="email"
          className="w-full rounded-lg bg-slate-900/70 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-ye-teal"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs text-slate-300">Password</label>
        <input
          type="password"
          className="w-full rounded-lg bg-slate-900/70 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-ye-teal"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs text-slate-300">
          Admin invite code{" "}
          <span className="text-slate-500">(optional, for admin role)</span>
        </label>
        <input
          type="text"
          className="w-full rounded-lg bg-slate-900/70 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-1 focus:ring-ye-teal"
          value={inviteCode}
          onChange={(e) => setInviteCode(e.target.value)}
          placeholder="Leave empty for normal user"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full mt-2 inline-flex justify-center items-center px-3 py-2 rounded-lg text-sm font-medium bg-ye-teal text-slate-900 hover:bg-ye-teal-soft disabled:opacity-60 transition"
      >
        {loading ? "Creating account..." : "Create YeSelam account"}
      </button>
    </form>
  );
}

export default RegisterForm;

