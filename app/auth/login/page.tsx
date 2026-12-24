"use client";

import { signIn, signInWithGoogle } from "@/lib/supabase";
import { useState, type ChangeEvent } from "react";

export default function LoginPage() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      await signIn({
        email: form.email,
        password: form.password,
      });
    } catch (e: any) {
      setError(e.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-{#fff5f5} p-4 md:p-8">
      <div className="max-w-md mx-auto bg-white rounded-xl p-8 shadow-lg">
        <h2 className="text-2xl font-bold text-{#0b0b14} mb-6 text-center">
          Welcome Back
        </h2>
        
        {error && (
          <div className="bg-{#FEE2E2} text-{#DC2626} p-4 rounded mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-{#0b0b14} mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-{#0b0b14} mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
            />
          </div>

          <button
            type="submit"
            className="w-full px-6 py-3 bg-{#FF2D55} text-white font-medium rounded-md hover:bg-{#EA214B} transition-colors"
          >
            Sign In
          </button>
        </form>

        <p className="text-center text-{#6B7280} mt-6 text-sm">
          Don't have an account? <a href="/auth/signup" className="font-medium text-{#FF2D55} hover:text-{#EA214B} transition-colors">Create account</a>
        </p>

        {/* Google Sign-In Button */}
        <div className="mt-6">
          <button
            onClick={signInWithGoogle}
            className="w-full px-6 py-3 border border-{#FF2D55} text-{#FF2D55} font-medium rounded-md hover:bg-{#FF2D55} text-white hover:text-white transition-colors flex items-center justify-center gap-2"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M22.54 5.41a1.96 1.96 0 0 0-1.42-1.42H14.08a1.96 1.96 0 0 0-1.42 1.42l-5.06 5.06a1.96 1.96 0 0 0 0 2.83l5.06 5.06a1.96 1.96 0 0 0 2.83 0l5.06-5.06a1.96 1.96 0 0 0-1.42-1.42zM4.16 17.84a1.96 1.96 0 0 0 0 2.77l7.73 7.73a1.96 1.96 0 0 0 2.77 0l-7.73-7.73a1.96 1.96 0 0 0-2.77 0zm11.8-5.52a1.96 1.96 0 1 1 0 3.5l-1.87 1.87a1.96 1.96 0 0 1-2.76 0l1.87-1.87a1.96 1.96 0 0 1 2.76 0zM9.7 9.7a1.96 1.96 0 1 1 2.76 0l2.59 2.59a1.96 1.96 0 0 1-2.76 2.76l-2.59-2.59a1.96 1.96 0 0 1 0-2.76zM4.16 6.84a1.96 1.96 0 0 0 0 2.77l7.73 7.73a1.96 1.96 0 0 0 2.77 0l-7.73-7.73a1.96 1.96 0 0 0-2.77 0zm13.2 1.38a1.96 1.96 0 0 1-2.77 0l-1.87-1.87a1.96 1.96 0 0 1 0-2.77l1.87 1.87a1.96 1.96 0 0 1 2.77 0z" />
            </svg>
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  );
}