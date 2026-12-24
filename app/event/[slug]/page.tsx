"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function EventPage() {
  const { slug } = useParams();
  const [event, setEvent] = useState<any>(null);
  const [participantsCount, setParticipantsCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetchEvent();
    fetchCurrentUser();
  }, []);

  const fetchEvent = async () => {
    try {
      const { data, error } = await supabase
        .from("events")
        .select(`
          *,
          event_participants (status)
        `)
        .eq("slug", slug)
        .single();

      if (error) throw error;
      setEvent(data);
      setParticipantsCount(data.event_participants?.length || 0);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCurrentUser = async () => {
    const { data: { user} } = await supabase.auth.getUser();
    setUser(user);
  };

  const handleJoin = async () => {
    if (!user) {
      window.location.href = "/auth/login";
      return;
    }

    try {
      // Check if already participating
      const { data: existingParticipation } = await supabase
        .from("event_participants")
        .select("status")
        .eq("event_id", event?.id)
        .eq("user_id", user.id)
        .single();

      if (existingParticipation) {
        if (existingParticipation.status === "approved") {
          // Already joined, show message
          return;
        }
        // Remove and re-approve
        await supabase
          .from("event_participants")
          .update({ status: "removed" })
          .eq("event_id", event.id)
          .eq("user_id", user.id);
      }

      // Add as participant
      const { error } = await supabase
        .from("event_participants")
        .upsert({
          event_id: event.id,
          user_id: user.id,
          status: "pending",
        });

      if (error) throw error;
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleApprove = async () => {
    if (!user || event.host_id !== user.id) return;

    try {
      await supabase
        .from("event_participants")
        .update({ status: "approved" })
        .eq("event_id", event.id)
        .eq("status", "pending");
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleRemoveParticipant = async (participantId: string) => {
    if (!user || event.host_id !== user.id) return;

    try {
      await supabase
        .from("event_participants")
        .update({ status: "removed" })
        .eq("event_id", event.id)
        .eq("user_id", participantId);
    } catch (e: any) {
      setError(e.message);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="animate-spin inline-block mr-4 h-8 w-8 border-2 border-{#FF2D55} border-t-transparent rounded-full" />
      </div>
    );
  }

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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="p-4 bg-{#F8F9FA} rounded-md">
            <p className="text-{#16A34A} font-medium text-xl">₹{event.budget_min} - ₹{event.budget_max}</p>
            <p className="text-{#6B7280} text-sm mt-1">Budget range</p>
          </div>
          <div className="p-4 bg-{#F8F9FA} rounded-md">
            <p className="text-{#FF2D55} font-medium text-xl">{event.max_participants}</p>
            <p className="text-{#6B7280} text-sm mt-1">Max participants</p>
          </div>
          <div className="p-4 bg-{#F8F9FA} rounded-md">
            <p className="text-{#FF2D55} font-medium text-xl">{event.join_deadline ? new Date(event.join_deadline).toLocaleDateString() : "N/A"}</p>
            <p className="text-{#6B7280} text-sm mt-1">Join deadline</p>
          </div>
          <div className="p-4 bg-{#F8F9FA} rounded-md">
            <p className="text-{#FF2D55} font-medium text-xl">{event.exchange_date ? new Date(event.exchange_date).toLocaleDateString() : "N/A"}</p>
            <p className="text-{#6B7280} text-sm mt-1">Exchange date</p>
          </div>
        </div>

        <p className="text-{#6B7280} text-sm mb-4">
          {event.rules || "No specific rules. Follow the gift exchange guidelines."}
        </p>

        {user ? (
          <div>
            {event.join_mode === "auto" && (
              <button
                onClick={handleJoin}
                className="w-full px-6 py-3 bg-{#FF2D55} text-white font-medium rounded-md hover:bg-{#EA214B} transition-colors mb-3"
                disabled={event.status !== "paired"}
              >
                {event.status === "paired" ? "Already Paired" : "Join Event"}
              </button>
            )}

            {event.join_mode === "admin_approval" && (
              <>
                {event.host_id === user.id ? (
                  <>
                    <p className="text-{#6B7280} text-sm mb-2">Pending participants:</p>
                    {event.event_participants?.filter((p: any) => p.status === "pending").map((p: any) => (
                      <div key={p.user_id} className="p-3 bg-{#FEE2E2} rounded-md mb-2">
                        <span className="font-medium">{p.user_id}</span>
                        <button
                          onClick={() => handleRemoveParticipant(p.user_id)}
                          className="text-{#FF2D55} text-sm float-right remove-btn"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={handleApprove}
                      className="w-full px-6 py-3 bg-{#16A34A} text-white font-medium rounded-md hover:bg-{#15803D} transition-colors mt-3"
                      disabled={event.event_participants?.filter((p: any) => p.status === "pending").length === 0}
                    >
                      Approve All Pending
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleJoin}
                    className="w-full px-6 py-3 bg-{#16A34A} text-white font-medium rounded-md hover:bg-{#15803D} transition-colors mb-3"
                    disabled={event.status !== "pending"}
                  >
                    Request to Join (Admin approval)
                  </button>
                )}
              </>
            )}
          </div>
        ) : (
          <button
            onClick={() => window.location.href = "/auth/login"}
            className="w-full px-6 py-3 bg-{#FF2D55} text-white font-medium rounded-md hover:bg-{#EA214B} transition-colors mb-3"
          >
            Sign in to join event
          </button>
        )}

        <div className="mt-6 pt-6 border-t border-{#E5E7EB}">
          <p className="text-{#6B7280} text-sm">
            Countdown to exchange: <span id="countdown" className="font-medium text-{#FF2D55}"></span>
          </p>
        </div>
      </div>
    </div>
  );
}