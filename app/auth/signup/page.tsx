"use client";

import { signUp } from "@/lib/supabase";
import { useState, type ChangeEvent } from "react";

export default function SignupPage() {
  const [form, setForm] = useState({
    full_name: "",
    username: "",
    email: "",
    password: "",
    city: "",
    whatsapp: "",
    wishlist_1: "",
    wishlist_2: "",
    wishlist_3: "",
    likes: "",
    dislikes: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean | null>(null);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      const { data, error } = await signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            full_name: form.full_name,
            username: form.username,
            city: form.city,
            whatsapp: form.whatsapp,
          },
        },
      });

      if (error) {
        setError(error.message);
      } else {
        setSuccess(true);
        // Auto-login after signup - redirect to profile completion
        setTimeout(() => {
          window.location.href = "/onboarding";
        }, 2000);
      }
    } catch (e: any) {
      setError(e.message || "Signup failed");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-{#fff5f5} p-4 md:p-8">
      <div className="max-w-md mx-auto bg-white rounded-xl p-8 shadow-lg">
        <h2 className="text-2xl font-bold text-{#0b0b14} mb-6 text-center">
          Create Account
        </h2>
        
        {error && (
          <div className="bg-{#FEE2E2} text-{#DC2626} p-4 rounded mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-{#BBF7D0} text-{#059669} p-4 rounded mb-6">
            Account created! Please complete your profile.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-{#0b0b14} mb-2">
              Full Name
            </label>
            <input
              type="text"
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-{#0b0b14} mb-2">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
              placeholder="Choose a unique username"
            />
          </div>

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

          <div>
            <label className="block text-sm font-medium text-{#0b0b14} mb-2">
              City
            </label>
            <input
              type="text"
              name="city"
              value={form.city}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-{#0b0b14} mb-2">
              WhatsApp (optional, only paired partner sees)
            </label>
            <input
              type="tel"
              name="whatsapp"
              value={form.whatsapp}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
              placeholder="+1 234 567 8900"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                Likes (comma separated)
              </label>
              <input
                type="text"
                name="likes"
                value={form.likes}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                placeholder="e.g., cooking, traveling, reading"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                Dislikes (comma separated)
              </label>
              <input
                type="text"
                name="dislikes"
                value={form.dislikes}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                placeholder="e.g., spicy food, horror movies"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-{#0b0b14} mb-2">
              Wishlist Items (3 items with link + price)
              <p className="text-xs text-{#6B7280} mt-1">
                Separate with pipes: item1|link1|price1|item2|link2|price2|item3|link3|price3
              </p>
            </label>
            <input
              type="text"
              name="wishlist_1"
              value={form.wishlist_1}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
              placeholder="Example: Gift card Amazon|https://amzn.to/...|₹500"
            />
          </div>

          <button
            type="submit"
            className="w-full px-6 py-3 bg-{#FF2D55} text-white font-medium rounded-md hover:bg-{#EA214B} transition-colors"
          >
            Create Account
          </button>
        </form>

        <p className="text-center text-{#6B7280} mt-6 text-sm">
          Already have an account? <a href="/auth/login" className="font-medium text-{#FF2D55} hover:text-{#EA214B} transition-colors">Sign in</a>
        </p>
      </div>
    </div>
  );
}