"use client";

import { useState } from "./hooks";
import { IndianRupee, TrendingUp, PieChart, Shield, X } from "lucide-react";
import { useRouter } from "next/navigation";

type AuthMode = "login" | "signup";

interface FormData {
  fullName: string;
  email: string;
  password: string;
  rememberMe: boolean;
}

export default function Home() {
  const router = useRouter();

  const showAuth = useState<boolean>(false);
  const authMode = useState<AuthMode>("login");
  const formData = useState<FormData>({
    fullName: "",
    email: "",
    password: "",
    rememberMe: false,
  });

  const handleAuthClick = (mode: AuthMode): void => {
    authMode.setValue(mode);
    showAuth.setValue(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value, type, checked } = e.target;
    formData.setValue((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    console.log("Form submitted:", {
      authMode: authMode.value,
      formData: formData.value,
    });

    const { fullName, email, password } = formData.value;
    const mode = authMode.value;

    try {
      const payload =
        mode === "signup"
          ? { email, password, name: fullName }
          : { email, password };

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Authentication failed");
        return;
      }

      router.push("/expenses");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Navigation */}
      <nav className="fixed w-full bg-white/10 backdrop-blur-md z-40 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <IndianRupee className="w-8 h-8 text-purple-400" />
            <span className="text-2xl font-bold text-white">ExpenseFlow</span>
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => handleAuthClick("login")}
              className="px-6 py-2 text-white hover:text-purple-300 transition-colors"
            >
              Log In
            </button>
            <button
              onClick={() => handleAuthClick("signup")}
              className="px-4 py-2 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-purple-500/50"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-6xl font-bold text-white mb-6 leading-tight">
              Track Every Dollar,
              <br />
              <span className="bg-linear-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Build Your Wealth
              </span>
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Take control of your finances with intelligent expense tracking,
              powerful insights, and beautiful visualizations.
            </p>
            <button
              onClick={() => handleAuthClick("signup")}
              className="px-8 py-4 bg-linear-to-r from-purple-500 to-pink-500 text-white text-lg rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-2xl hover:shadow-purple-500/50 hover:scale-105"
            >
              Get Started
            </button>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mt-20">
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20 hover:border-purple-400/50 transition-all hover:scale-105">
              <TrendingUp className="w-12 h-12 text-purple-400 mb-4" />
              <h3 className="text-2xl font-bold text-white mb-3">
                Smart Analytics
              </h3>
              <p className="text-gray-300">
                Get real-time insights into your spending patterns.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20 hover:border-pink-400/50 transition-all hover:scale-105">
              <PieChart className="w-12 h-12 text-pink-400 mb-4" />
              <h3 className="text-2xl font-bold text-white mb-3">
                Visual Reports
              </h3>
              <p className="text-gray-300">Beautiful category-wise spending.</p>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-white/20 hover:border-blue-400/50 transition-all hover:scale-105">
              <Shield className="w-12 h-12 text-blue-400 mb-4" />
              <h3 className="text-2xl font-bold text-white mb-3">Security</h3>
              <p className="text-gray-300">
                Your data is secure and protected.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Auth Modal */}
      {showAuth.value && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-linear-to-br from-slate-800 to-slate-900 rounded-2xl p-8 max-w-md w-full border border-white/20 shadow-2xl animate-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-3xl font-bold text-white">
                {authMode.value === "login" ? "Welcome Back" : "Create Account"}
              </h2>
              <button
                onClick={() => showAuth.setValue(false)}
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Close modal"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              {authMode.value === "signup" && (
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-sm font-medium text-gray-300 mb-2"
                  >
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={formData.value.fullName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="John Doe"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.value.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-300 mb-2"
                >
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.value.password}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="••••••••"
                />
              </div>

              <button
                onClick={handleSubmit}
                className="w-full py-3 bg-linear-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-purple-500/50 font-semibold"
              >
                {authMode.value === "login" ? "Log In" : "Sign Up"}
              </button>
            </div>

            <div className="mt-6 text-center">
              <p className="text-gray-400">
                {authMode.value === "login"
                  ? "Don't have an account? "
                  : "Already have an account? "}
                <button
                  onClick={() =>
                    authMode.setValue(
                      authMode.value === "login" ? "signup" : "login",
                    )
                  }
                  className="text-purple-400 hover:text-purple-300 font-semibold"
                >
                  {authMode.value === "login" ? "Sign Up" : "Log In"}
                </button>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
