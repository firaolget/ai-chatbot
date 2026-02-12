import React, { useEffect, useState } from "react";
import { api } from "./api";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";
import Hero from "./components/Hero";
import Chatbot from "./components/Chatbot";
import AdminPanel from "./components/AdminPanel";

function App() {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [authMode, setAuthMode] = useState("login"); // "login" | "register"

  useEffect(() => {
    const loadMe = async () => {
      try {
        const res = await api.get("/auth/me");
        setUser(res.data.user);
      } catch {
        setUser(null);
      } finally {
        setLoadingUser(false);
      }
    };
    loadMe();
  }, []);

  const handleLoggedIn = (u) => {
    setUser(u);
  };

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      // ignore
    } finally {
      setUser(null);
      setAuthMode("login");
    }
  };

  if (loadingUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ye-sky-dark text-gray-200">
        <div className="animate-pulse text-lg">Loading YeSelam AI...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-ye-sky-dark flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-ye-sky-soft/80 backdrop-blur rounded-2xl shadow-xl p-8 border border-slate-700">
          <h1 className="text-2xl font-semibold text-white text-center mb-6">
            YeSelam AI
          </h1>
          <div className="flex justify-center mb 4 space-x-2">
            <button
              onClick={() => setAuthMode("login")}
              className={`px-4 py-2 rounded-full text-sm ${
                authMode === "login"
                  ? "bg-ye-teal text-slate-900 font-semibold"
                  : "bg-slate-800 text-slate-300"
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setAuthMode("register")}
              className={`px-4 py-2 rounded-full text-sm ${
                authMode === "register"
                  ? "bg-ye-teal text-slate-900 font-semibold"
                  : "bg-slate-800 text-slate-300"
              }`}
            >
              Register
            </button>
          </div>
          {authMode === "login" ? (
            <LoginForm onLoggedIn={handleLoggedIn} />
          ) : (
            <RegisterForm onLoggedIn={handleLoggedIn} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-ye-sky-dark via-ye-sky-soft to-slate-900 text-gray-100">
      <header className="border-b border-slate-800/80 backdrop-blur bg-slate-900/40">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-xl bg-ye-teal-soft/20 border border-ye-teal-soft/60 flex items-center justify-center text-ye-teal text-sm font-bold">
              YS
            </div>
            <div>
              <div className="font-semibold text-white tracking-tight">
                YeSelam AI
              </div>
              <div className="text-xs text-slate-400">
                Addis Insight for your docs
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-slate-300">
              {user.name}{" "}
              <span className="text-xs text-ye-teal/80 uppercase">
                {user.role}
              </span>
            </span>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-full text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-12">
        <Hero />

        <section id="about" className="grid md:grid-cols-3 gap-6 items-stretch">
          <div className="md:col-span-2 bg-slate-900/50 rounded-2xl border border-slate-800/80 p-6 shadow-lg">
            <h2 className="text-lg font-semibold mb-2 text-white">
              What is YeSelam AI?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              YeSelam AI is a focused assistant for your own knowledge,
              blending uploaded files and curated website content into one
              calm, trustworthy chat experience. It speaks with clarity, keeps
              answers grounded in your data, and remembers your conversations
              when you come back.
            </p>
            <p className="mt-3 text-sm text-slate-400">
              Built with Ethiopian teams in mind, it is designed to be fast,
              private, and simple to run on your own stack.
            </p>
          </div>
          <div className="bg-slate-900/60 rounded-2xl border border-ye-teal/40 p-5 shadow-lg flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-semibold text-ye-teal mb-2">
                How it thinks
              </h3>
              <ul className="text-xs text-slate-300 space-y-1.5">
                <li>• Prioritises uploaded Ethiopian docs first</li>
                <li>• Falls back to your website content</li>
                <li>• Uses vector search for meaning, not keywords</li>
                <li>• Refuses to guess when data is missing</li>
              </ul>
            </div>
            <div className="mt-4 text-[11px] text-slate-500">
              Configure everything from a simple admin panel. No microservices,
              no heavy MLOps.
            </div>
          </div>
        </section>

        <section id="chat" className="grid md:grid-cols-3 gap-6 items-start">
          <div className="md:col-span-2">
            <Chatbot />
          </div>
          {user.role === "admin" && (
            <div>
              <AdminPanel />
            </div>
          )}
        </section>

        <footer className="pt-6 pb-10 text-xs text-slate-500 text-center">
          YeSelam AI • Crafted for focused, grounded answers.
        </footer>
      </main>
    </div>
  );
}

export default App;

