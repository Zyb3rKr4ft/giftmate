"use client";

import { useState, useEffect, type ChangeEvent } from "react";
import { supabase } from "@/lib/supabase";

export default function OnboardingPage() {
  const [form, setForm] = useState({
    full_name: "",
    username: "",
    avatar: "https://ui-avatars.com/api/?name=GiftMate&background=FF2D55",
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

  useEffect(() => {
    // Check if user is already onboarded
    const checkOnboarding = async () => {
      const { data: { user} } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = "/auth/login";
      }
    };
    checkOnboarding();
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const { error } = await supabase
        .from("profiles")
        .insert({
          id: (await supabase.auth.getUser()).data.user?.id,
          username: form.username,
          full_name: form.full_name,
          avatar_url: form.avatar,
          city: form.city,
          whatsapp: form.whatsapp,
          wishlist_text: [
            form.wishlist_1,
            form.wishlist_2,
            form.wishlist_3,
          ].filter(Boolean).join(" | "),
          likes: form.likes,
          dislikes: form.dislikes,
        })
        .select()
        .single();

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
    } catch (e: any) {
      setError(e.message || "Failed to save profile");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-{#fff5f5} p-4 md:p-8">
      <div className="max-w-md mx-auto bg-white rounded-xl p-8 shadow-lg">
        <h2 className="text-2xl font-bold text-{#0b0b14} mb-6 text-center">
          Complete Your Profile
        </h2>
        
        {error && (
          <div className="bg-{#FEE2E2} text-{#DC2626} p-4 rounded mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-{#BBF7D0} text-{#059669} p-4 rounded mb-6">
            Profile completed! Welcome to GiftMate. 🎉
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
              <p className="text-xs text-{#6B7280} mt-1">
                Must be unique. Used by your partner to identify you.
              </p>
            </label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
              placeholder="giftmate-user-123"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-{#0b0b14} mb-2">
              Avatar
            </label>
            <input
              type="text"
              name="avatar"
              value={form.avatar}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
              placeholder="https://ui-avatars.com/api/?..."
            />
            <p className="text-xs text-{#6B7280} mt-1">
              Or use a URL from ui-avatars.com
            </p>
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
              <p className="text-xs text-{#6B7280} mt-1">
                Format: +1 234 567 8900
              </p>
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
                Format: item1|link1|price1|item2|link2|price2|item3|link3|price3
              </p>
            </label>
            <div className="space-y-2">
              <input
                type="text"
                name="wishlist_1"
                value={form.wishlist_1}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                placeholder="Gift card Amazon|https://amzn.to/...|₹500"
              />
              <input
                type="text"
                name="wishlist_2"
                value={form.wishlist_2}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                placeholder="Book|https://amzn.to/...|₹300"
              />
              <input
                type="text"
                name="wishlist_3"
                value={form.wishlist_3}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                placeholder="Chocolate|https://amzn.to/...|₹200"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full px-6 py-3 bg-{#FF2D55} text-white font-medium rounded-md hover:bg-{#EA214B} transition-colors"
          >
            Complete Profile
          </button>
        </form>

        <p className="text-center text-{#6B7280} mt-6 text-sm">
          Already have a profile? <a href="/auth/login" className="font-medium text-{#FF2D55} hover:text-{#EA214B} transition-colors">Sign in</a>
        </p>
      </div>
    </div>
  );
}