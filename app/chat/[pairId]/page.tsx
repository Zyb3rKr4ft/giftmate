"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function ChatPage() {
  const { pairId } = useParams<{ pairId: string }>();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState<any>(null);
  const [partner, setPartner] = useState<any>(null);
  const [secretMode, setSecretMode] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      const { data: { user} } = await supabase.auth.getUser();
      setUser(user);

      if (!user || !pairId) {
        setLoading(false);
        return;
      }

      // Get pair details
      const { data: pair, error: pairError } = await supabase
        .from("pairs")
        .select(`
          *,
          event_id,
          user1_id,
          user2_id
        `)
        .eq("id", pairId)
        .single();

      if (pairError) throw pairError;
      
      setEvent({ ...pair });

      // Determine partner
      if (pair.user1_id === user.id) {
        setPartner({ id: pair.user2_id });
      } else {
        setPartner({ id: pair.user1_id });
      }

      // Check event pairing mode
      const { data: eventData, error: eventError } = await supabase
        .from("events")
        .select("pairing_mode")
        .eq("id", pair.event_id)
        .single();

      if (eventError) throw eventError;
      setSecretMode(eventData.pairing_mode === "secret");

      // Fetch messages
      const { data: eventMessages, error: msgError } = await supabase
        .from("pair_messages")
        .select(`
          *,
          profiles!sender_id (full_name, avatar_url)
        `)
        .eq("pair_id", pairId)
        .order("created_at", { ascending: true });

      if (msgError) throw msgError;
      setMessages(eventMessages || []);

      setLoading(false);
    } catch (e: any) {
      console.error("Chat init error:", e);
      setLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setInput("");

    if (!input.trim()) return;

    try {
      await supabase
        .from("pair_messages")
        .insert({
          pair_id: pairId,
          sender_id: user?.id,
          content_text: input,
          is_system: false,
        });

      setInput("");
    } catch (e: any) {
      console.error("Send message error:", e);
    }
  };

  const handleImageSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    try {
      const { data: upload, error: uploadError } = await supabase.storage
        .from("pair-images")
        .upload(`${pairId}/${crypto.randomUUID()}-${file.name}`, file);
      if (uploadError) throw uploadError;

      const { data: publicUrl } = supabase.storage
        .from("pair-images")
        .getPublicUrl(upload.path);
      const { data: message, error: messageError } = await supabase
        .from("pair_messages")
        .insert({
          pair_id: pairId,
          sender_id: user.id,
          content_text: "",
          image_url: publicUrl.publicUrl,
          is_system: false,
        })
        .select(`*, profiles!sender_id (full_name, avatar_url)`)
        .single();
      if (messageError) throw messageError;

      setMessages((previous) => [...previous, message]);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Image upload failed");
    } finally {
      e.target.value = "";
    }
  };

  const revealName = () => {
    // In secret mode, show the real name after exchange date
    // This is handled by the UI - after exchange date, names are always visible
    setSecretMode(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="animate-spin inline-block mr-4 h-8 w-8 border-2 border-{#FF2D55} border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold text-{#0b0b14} mb-2">Sign in to chat</h2>
        <p className="text-{#6B7280}">
          Please sign in to access your private chat
        </p>
        <a href="/auth/login" className="font-medium text-{#FF2D55} hover:text-{#EA214B} transition-colors">Sign in</a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-{#fff5f5} p-4 md:p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-xl p-8 shadow-lg">
        {/* Partner info and mode toggle */}
        <div className="mb-6 p-4 bg-{#FFF5F7} rounded-xl border border-{#FFB800}">
          <div className="flex items-center gap-3">
            <img
              src={partner.avatar_url || "https://ui-avatars.com/api/?name=" + (partner.full_name || "GiftMate") + "&background=FF2D55"}
              alt={partner.full_name || "Partner"}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div>
              <p className="font-medium text-{#0b0b14}">{partner.full_name || "Your GiftMate"}</p>
              <p className="text-{#6B7280} text-sm">
                {secretMode ? "Chat is secret until exchange date" : "Real name visible"}
              </p>
            </div>
          </div>
          
          {secretMode && event?.pairing_mode === "secret" && (
            <p className="text-{#FF2D55} text-sm mt-2">
              🎅 Your real name will be revealed on {new Date(event.exchange_date).toLocaleDateString()}
            </p>
          )}
        </div>

        {/* Chat messages */}
        <div className="h-96 overflow-y-auto mb-4 padding-y">
          {error && <p role="alert" className="text-red-600">{error}</p>}
          {messages.map((msg) => {
            const isSystem = msg.is_system;
            const isMe = msg.sender_id === user?.id;
            const showName = !secretMode || !isSystem;
            
            return (
              <div
                key={msg.id}
                className={`mb-3 ${
                  isMe ? "flex items-end" : "flex items-start"
                }`}
              >
                {isSystem && (
                  <div className="inline-block px-3 py-1.5 text-xs rounded-full bg-{#16A34A} text-white mr-2">
                    {msg.content_text}
                  </div>
                )}
                
                {!isSystem && (
                  <div className={isMe ? "bg-{#FF2D55} text-white" : "bg-{#E5E7EB} text-{#0b0b14}"}>
                    <div className="px-3 py-2 rounded-tl-md rounded-bl-md max-w-xs">
                      {showName && msg.profiles 
                        ? <p className="font-medium text-{#0b0b14} truncate">{msg.profiles.full_name}</p>
                        : <p className="text-{#6B7280} truncate">You</p>}
                      </div>
                      <div className="px-3 py-2 rounded-tr-md rounded-br-md">
                        {msg.content_text || ""}
                        {msg.image_url && (
                          <img
                            src={msg.image_url}
                            alt="Message image"
                            className="mt-2 w-full h-40 object-cover rounded"
                          />
                        )}
                      </div>
                    </div>
                )}

                {isSystem && !isMe && (
                  <div className="inline-block px-3 py-1.5 text-xs rounded-full bg-{#16A34A} text-white ml-2">
                    {msg.content_text}
                  </div>
                )}
              </div>
            );
          })}

          {/* Scroll to bottom */}
          <div className="h-64 invisible"></div>
        </div>

        {/* Message input */}
        <form
          onSubmit={handleSend}
          className="p-3 border-t border-{#E5E7EB} bg-white"
        >
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
            />
            <button
              type="submit"
              className="px-5 py-3 bg-{#FF2D55} text-white font-medium rounded-md hover:bg-{#EA214B} transition-colors"
            >
              Send
            </button>
          </div>

          {/* Photo upload */}
          <div className="mt-2">
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="text-{#6B7280} text-sm hover:text-{#FF2D55} transition-colors mt-1"
            >
              Add photo
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}