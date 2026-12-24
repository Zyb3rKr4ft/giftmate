"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    full_name: "",
    username: "",
    avatar_url: "",
    whatsapp: "",
    city: "",
    wishlist_1: "",
    wishlist_2: "",
    wishlist_3: "",
    likes: "",
    dislikes: "",
  });

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      const { data: { user} } = await supabase.auth.getUser();
      setUser(user);

      if (!user) {
        window.location.href = "/auth/login";
        return;
      }

      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileError) throw profileError;
      setProfile(profileData);

      // Parse wishlist
      if (profileData?.wishlist_text) {
        const items = profileData.wishlist_text.split(" | ");
        setWishlist(items);
      }
      const items = profileData?.wishlist_text?.split(" | ") || [];
      setForm({
        full_name: profileData?.full_name || "",
        username: profileData?.username || "",
        avatar_url: profileData?.avatar_url || "",
        whatsapp: profileData?.whatsapp || "",
        city: profileData?.city || "",
        wishlist_1: items[0] || "",
        wishlist_2: items[1] || "",
        wishlist_3: items[2] || "",
        likes: profileData?.likes || "",
        dislikes: profileData?.dislikes || "",
      });

      setLoading(false);
    } catch (e: any) {
      console.error("Profile init error:", e);
      setLoading(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: form.full_name,
          username: form.username,
          avatar_url: form.avatar_url,
          whatsapp: form.whatsapp,
          city: form.city,
          wishlist_text: [
            form.wishlist_1,
            form.wishlist_2,
            form.wishlist_3,
          ].filter(Boolean).join(" | "),
          likes: form.likes,
          dislikes: form.dislikes,
        })
        .eq("id", user?.id);

      if (error) throw error;
      const { data: updatedProfile, error: updatedProfileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user?.id)
        .single();
      if (updatedProfileError) throw updatedProfileError;
      setProfile(updatedProfile);
      setLoading(false);
    } catch (e: any) {
      setError(e.message || "Failed to update profile");
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="animate-spin inline-block mr-4 h-8 w-8 border-2 border-{#FF2D55} border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-{#fff5f5} p-4 md:p-8">
      <div className="max-w-md mx-auto bg-white rounded-xl p-8 shadow-lg">
        <h2 className="text-2xl font-bold text-{#0b0b14} mb-6 text-center">My Profile</h2>
        
        {error && (
          <div className="bg-{#FEE2E2} text-{#DC2626} p-4 rounded mb-6">
            {error}
          </div>
        )}

        {profile && (
          <form onSubmit={handleUpdate} className="space-y-6">
            <input type="hidden" name="id" value={user.id} />
            
            <div>
              <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                Full Name
              </label>
              <input
                type="text"
                name="full_name"
                value={profile.full_name || ""}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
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
                value={profile.username || ""}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
                className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                placeholder="giftmate-user-123"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                Avatar URL
              </label>
              <input
                type="text"
                name="avatar_url"
                value={profile.avatar_url || ""}
                onChange={(e) => setForm({ ...form, avatar_url: e.target.value })}
                className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                placeholder="https://ui-avatars.com/api/?..."
              />
              <p className="text-xs text-{#6B7280} mt-1">
                Use a public image URL
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                City
              </label>
              <input
                type="text"
                name="city"
                value={profile.city || ""}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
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
                value={profile.whatsapp || ""}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                placeholder="+1 234 567 8900"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                Likes (comma separated)
              </label>
              <input
                type="text"
                name="likes"
                value={profile.likes || ""}
                onChange={(e) => setForm({ ...form, likes: e.target.value })}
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
                value={profile.dislikes || ""}
                onChange={(e) => setForm({ ...form, dislikes: e.target.value })}
                className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                placeholder="e.g., spicy food, horror movies"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                Wishlist Items
              </label>
              <p className="text-xs text-{#6B7280} mt-1">
                Format: item1|link1|price1|item2|link2|price2|item3|link3|price3
              </p>
              <input
                type="text"
                name="wishlist_1"
                value={form.wishlist_1}
                onChange={(e) => setForm({ ...form, wishlist_1: e.target.value })}
                className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                placeholder="Gift card Amazon|https://amzn.to/...|₹500"
              />
              <input
                type="text"
                name="wishlist_2"
                value={form.wishlist_2}
                onChange={(e) => setForm({ ...form, wishlist_2: e.target.value })}
                className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                placeholder="Book|https://amzn.to/...|₹300"
              />
              <input
                type="text"
                name="wishlist_3"
                value={form.wishlist_3}
                onChange={(e) => setForm({ ...form, wishlist_3: e.target.value })}
                className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                placeholder="Chocolate|https://amzn.to/...|₹200"
              />
            </div>

            <button
              type="submit"
              className="w-full px-6 py-3 bg-{#FF2D55} text-white font-medium rounded-md hover:bg-{#EA214B} transition-colors"
            >
              Update Profile
            </button>
          </form>
        )}
      </div>
    </div>
  );
}