"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminDashboard() {
  const { slug } = useParams();
  const [event, setEvent] = useState<any>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const [status, setStatus] = useState<string>("joined");
  const [user, setUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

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

      // Fetch event
      const { data, error: eventError } = await supabase
        .from("events")
        .select(`
          *,
          event_participants (
            id,
            status,
            wishlist
          )
        `)
        .eq("slug", slug)
        .single();

      if (eventError) throw eventError;
      setEvent(data);
      setParticipants(data.event_participants || []);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const approveParticipant = async (participantId: string) => {
    try {
      await supabase
        .from("event_participants")
        .update({ status: "approved" })
        .eq("event_id", event?.id)
        .eq("id", participantId);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const removeParticipant = async (participantId: string) => {
    try {
      // First unpair if they have a pair
      const { data: pair } = await supabase
        .from("pairs")
        .select("*")
        .or(`user1_id.eq.${participantId},user2_id.eq.${participantId}`)
        .eq("event_id", event?.id)
        .single();

      if (pair) {
        await supabase.from("pairs").delete().eq("id", pair.id);
        await supabase.from("pair_chats").delete().eq("pair_id", pair.id);
      }

      await supabase
        .from("event_participants")
        .update({ status: "removed" })
        .eq("event_id", event?.id)
        .eq("id", participantId);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const triggerPairing = async () => {
    try {
      const { error } = await supabase.functions.invoke("pair-users", {
        body: { eventId: event.id },
      });

      if (error) throw error;
    } catch (e: any) {
      setError(e.message);
    }
  };

  const exportCSV = () => {
    if (!participants.length) return;

    const headers = "Name,Email,Wishlist\n";
    const rows = participants.map((p: any) => {
      const name = p.user?.full_name || "Unknown";
      const email = p.user?.email || "";
      const wishlist = (p.wishlist_text || "").replace(/\|/g, ", ");
      return `"${name}","${email}","${wishlist}"`;
    });

    const csv = headers + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${event.slug}_participants.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (error) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold text-{#DC2626} mb-2">Error</h2>
        <p className="text-{#6B7280}">{error}</p>
        <a href="/events" className="font-medium text-{#FF2D55} hover:text-{#EA214B} transition-colors">Back to events</a>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold text-{#0b0b14} mb-2">Event Not Found</h2>
        <a href="/events" className="font-medium text-{#FF2D55} hover:text-{#EA214B} transition-colors">Back to events</a>
      </div>
    );
  }

  // Check if user is host
  const isHost = event.host_id === user?.id;
  const canManage = isHost || user?.role === "admin";

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-{#fff5f5} p-4 md:p-8">
      <div className="max-w-3xl mx-auto bg-white rounded-xl p-8 shadow-lg">
        {event.cover_url && (
          <div className="h-64 rounded-xl overflow-hidden mb-6">
            <img
              src={event.cover_url}
              alt={event.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="mb-6">
          <h1 className="text-3xl font-bold text-{#0b0b14} mb-1">{event.title}</h1>
          <p className="text-{#6B7280} text-sm">{event.description || ""}</p>
        </div>

        {/* Event stats */}
        {canManage && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-{#F8F9FA} rounded-md">
              <p className="text-2xl font-bold text-{#FF2D55}">{event.event_participants?.length || 0}</p>
              <p className="text-{#6B7280} text-sm">Joined</p>
            </div>
            <div className="p-4 bg-{#F8F9FA} rounded-md">
              <p className="text-2xl font-bold text-{#16A34A}">{event.max_participants}</p>
              <p className="text-{#6B7280} text-sm">Max capacity</p>
            </div>
            <div className="p-4 bg-{#F8F9FA} rounded-md">
              <p className="text-2xl font-bold text-{#FF2D55}">
                {event.status}
              </p>
              <p className="text-{#6B7280} text-sm">Status</p>
            </div>
          </div>
        )}

        {/* Participants list */}
        <div>
          <h3 className="text-xl font-bold text-{#0b0b14} mb-4">Participants</h3>
          
          {participants.map((p: any) => {
            const isApproved = p.status === "approved";
            const isHostParticipant = p.user_id === event.host_id;
            
            return (
              <div
                key={p.id}
                className={`p-4 bg-{#F8F9FA} rounded-md mb-3 ${
                  isApproved ? "" : "border-{#FEE2E2} border-opacity-50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <img
                    src={p.user?.avatar_url || "https://ui-avatars.com/api/?name=" + (p.user?.full_name || "User") + "&background=CCCCCC"}
                    alt={p.user?.full_name || "User"}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-{#0b0b14} truncate">
                      {p.user?.full_name || "Unknown"}
                    </p>
                    <p className="text-{#6B7280} text-xs">
                      {p.user?.email || "no-email"}
                    </p>
                  </div>
                </div>

                <div className="mt-2 flex gap-2">
                  {isHost && !isHostParticipant && (
                    <>
                      {p.status === "pending" && (
                        <button
                          onClick={() => approveParticipant(p.id)}
                          className="px-3 py-1 bg-{#16A34A} text-white text-sm rounded hover:bg-{#15803D} transition-colors"
                        >
                          Approve
                        </button>
                      )}
                      {p.status === "approved" && (
                        <button
                          onClick={() => removeParticipant(p.id)}
                          className="px-3 py-1 bg-{#FF2D55} text-white text-sm rounded hover:bg-{#EA214B} transition-colors"
                        >
                          Remove
                        </button>
                      )}
                    </>
                  )}

                  {p.status === "approved" && p.wishlist_text && (
                    <button
                      className="px-3 py-1 bg-{#FFB800} text-{#0b0b14} text-sm rounded hover:bg-{#e6a700} transition-colors"
                      title="View wishlist"
                    >
                      📋
                    </button>
                  )}
                </div>

                <p className="text-{#6B7280} text-xs mt-1">
                  {p.status}: {p.wishlist_text ? "Has wishlist" : "No wishlist"}
                </p>
              </div>
            )
          })}

          {!participants.length && (
            <p className="text-{#6B7280} text-sm mb-3">No participants yet</p>
          )}
        </div>

        {/* Admin actions */}
        {canManage && event.status !== "paired" && (
          <div className="mt-6 p-4 bg-{#FFF5F7} rounded-xl border border-{#FFB800} mb-6">
            <h4 className="text-{#0b0b14} font-medium mb-3">Pairing</h4>
            <p className="text-{#6B7280} text-sm mb-4">
              Click below to shuffle and pair all approved participants. This cannot be undone.
            </p>
            <button
              onClick={triggerPairing}
              className="w-full px-6 py-3 bg-{#FF2D55} text-white font-medium rounded-md hover:bg-{#EA214B} transition-colors"
              disabled={event.event_participants?.filter((p: any) => p.status === "approved").length < 4}
            >
              {event.event_participants?.filter((p: any) => p.status === "approved").length >= 4
                ? "Shuffle & Pair Now"
                : "Need at least 4 approved participants"}
            </button>
          </div>
        )}

        {canManage && (
          <div>
            <button
              onClick={exportCSV}
              className="w-full px-6 py-3 bg-{#16A34A} text-white font-medium rounded-md hover:bg-{#15803D} transition-colors mt-3"
            >
              Export CSV
            </button>
          </div>
        )}
      </div>
    </div>
  );
}