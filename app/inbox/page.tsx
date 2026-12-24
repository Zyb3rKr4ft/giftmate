"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function InboxPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      const { data: { user} } = await supabase.auth.getUser();
      setUser(user);

      if (!user) {
        setLoading(false);
        return;
      }

      // Fetch notifications
      const { data: notifs, error: notifError } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (notifError) throw notifError;
      setNotifications(notifs || []);

      // Fetch chats - pairs that involve this user
      const { data: userChats, error: chatError } = await supabase
        .from("pair_chats")
        .select(`
          *,
          pairs (
            id,
            user1_id,
            user2_id,
            event_id
          )
        `)
        .eq("event_id", "eq.null"); // Will be filtered per event

      // Actually, let's get pairs for this user's events
      const { data: events, error: eventsError } = await supabase
        .from("event_participants")
        .select("event_id")
        .eq("user_id", user.id)
        .eq("status", "approved");

      if (eventsError) throw eventsError;

      if (events && events.length > 0) {
        const eventIds = events.map((e: any) => e.event_id);
        
        const { data: pairChats, error: pcError } = await supabase
          .from("pair_chats")
          .select(`
            *,
            pairs (
              id,
              user1_id,
              user2_id
            )
          `)
          .in("event_id", eventIds);

        if (pcError) throw pcError;
        setChats(pairChats || []);
      }

      setLoading(false);
    } catch (e: any) {
      console.error("Inbox init error:", e);
      setLoading(false);
    }
  };

  const markAsRead = async (notifId: string) => {
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notifId);
  };

  const handleSendMessage = async (pairId: string, eventId: string, content: string, imageFile?: File) => {
    try {
      let image_url = null;
      if (imageFile) {
        const { data: upload, error: uploadError } = await supabase.storage
          .from("pair-images")
          .upload(`/${pairId}/${imageFile.name}`, imageFile);
        if (uploadError) throw uploadError;
        const { data: publicUrl } = supabase.storage
          .from("pair-images")
          .getPublicUrl(upload.path);
        image_url = publicUrl.publicUrl;
      }

      const { error } = await supabase
        .from("pair_messages")
        .insert({
          pair_id: pairId,
          sender_id: user?.id,
          content_text: content,
          image_url,
          is_system: false,
        });

      if (error) throw error;
    } catch (e: any) {
      console.error("Send message error:", e);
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
      <div className="max-w-3xl mx-auto bg-white rounded-xl p-8 shadow-lg">
        <header className="mb-6">
          <h2 className="text-2xl font-bold text-{#0b0b14} mb-2">Inbox</h2>
          <p className="text-{#6B7280}">Your messages and pairings</p>
        </header>

        {/* Notifications */}
        <div className="mb-6">
          <h3 className="text-xl font-bold text-{#0b0b14} mb-4">Notifications</h3>
          {notifications.length === 0 && (
            <p className="text-{#6B7280}">No new notifications</p>
          )}

          {notifications.map((notif) => (
            <div
              key={notif.id}
              className="p-4 bg-{#F8F9FA} rounded-md mb-3 animate-fade-in"
              style={{ animationDelay: `${notif.id.length * 0.1}s` }}
            >
              <p className="font-medium text-{#0b0b14} mb-1">{notif.title}</p>
              <p className="text-{#6B7280} text-sm">{notif.message}</p>
              <button
                onClick={() => markAsRead(notif.id)}
                className="text-{#FF2D55} text-sm float-right mt-1 read-btn"
              >
                Mark as read
              </button>
            </div>
          ))}
        </div>

        {/* Chats */}
        <div>
          <h3 className="text-xl font-bold text-{#0b0b14} mb-4">Chats</h3>
          {chats.length === 0 && (
            <p className="text-{#6B7280}">No active chats</p>
          )}

          {chats.map((chat) => (
            <div
              key={chat.id}
              className="p-4 bg-{#F8F9FA} rounded-md mb-3 animate-fade-in"
              style={{ animationDelay: `${chat.id.length * 0.1}s` }}
            >
              <div className="flex items-center justify-between mb-2">
                <p className="font-medium text-{#0b0b14}">
                  {chat.pairs?.user1_id === user?.id
                    ? chat.pairs?.user2_id
                    : chat.pairs?.user1_id}
                </p>
                <span className="text-{#6B7280} text-xs">
                  {new Date(chat.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="text-{#6B7280} text-sm line-clamp-2">
                {chat.last_message?.content_text || "No messages yet"}
              </p>
              <button
                onClick={() => window.location.href = `/chat/${chat.id}`}
                className="text-{#FF2D55} text-sm font-medium hover:underline mt-2"
              >
                View chat
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}