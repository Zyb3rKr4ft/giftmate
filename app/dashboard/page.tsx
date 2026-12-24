"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function DashboardPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [pairings, setPairings] = useState<any[]>([]);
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
        window.location.href = "/auth/login";
        return;
      }

      // Fetch user's events
      const { data: userEvents, error: eventsError } = await supabase
        .from("event_participants")
        .select(`
          event_id,
          status,
          events (*)
        `)
        .eq("user_id", user.id);

      if (eventsError) throw eventsError;

      if (userEvents && userEvents.length > 0) {
        const eventIds = userEvents.map((ep: any) => ep.event_id);
        
        const { data: eventsData, error: eventsDataError } = await supabase
          .from("events")
          .select("*")
          .in("id", eventIds);

        if (eventsDataError) throw eventsDataError;
        setEvents(eventsData || []);
      }

      // Fetch pairings
      const { data: userPairs, error: pairsError } = await supabase
        .from("pairs")
        .select(`
          *,
          event_id,
          user1 (
            full_name,
            avatar_url
          ),
          user2 (
            full_name,
            avatar_url
          )
        `)
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);

      if (pairsError) throw pairsError;
      setPairings(userPairs || []);

      setLoading(false);
    } catch (e: any) {
      console.error("Dashboard init error:", e);
      setLoading(false);
    }
  };

  const handleJoinEvent = async (eventId: string) => {
    try {
      const { error } = await supabase
        .from("event_participants")
        .upsert({
          event_id: eventId,
          user_id: user?.id,
          status: "pending",
        });

      if (error) throw error;
    } catch (e: any) {
      console.error("Join event error:", e);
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
          <h2 className="text-3xl font-bold text-{#0b0b14} mb-2">Dashboard</h2>
          <p className="text-{#6B7280}">Your GiftMate activities</p>
        </header>

        {/* My Events */}
        {user?.role === "host" && (
          <div className="mb-6">
            <h3 className="text-xl font-bold text-{#0b0b14} mb-4">My Events</h3>
            {events.length === 0 && (
              <p className="text-{#6B7280}">No events yet</p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="p-3 bg-{#F8F9FA} rounded-md hover:bg-{#FDFDFD} transition-colors"
                >
                  <h4 className="font-medium text-{#0b0b14} truncate">{event.title}</h4>
                  <p className="text-{#6B7280} text-sm mt-1">
                    {event.status}: {event.max_participants} participants
                  </p>
                  <a
                    href={`/event/${event.slug}/admin`}
                    className="text-{#FF2D55} text-sm font-medium mt-2 block"
                  >
                    Manage
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Pairings */}
        <div>
          <h3 className="text-xl font-bold text-{#0b0b14} mb-4">My Pairings</h3>
          {pairings.length === 0 && (
            <p className="text-{#6B7280}">No pairings yet</p>
          )}
          
          {pairings.map((pair) => {
            const isUser1 = pair.user1_id === user?.id;
            const partnerId = isUser1 ? pair.user2_id : pair.user1_id;
            const partner = pair.event_id 
              ? { id: partnerId } 
              : { full_name: "Partner", avatar_url: "https://ui-avatars.com/api/?name=Partner&background=CCCCCC" };

            return (
              <div
                key={pair.id}
                className="p-4 bg-{#F8F9FA} rounded-md mb-3 animate-fade-in"
                style={{ animationDelay: `${pair.id.length * 0.05}s` }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <img
                    src={partner.avatar_url || "https://ui-avatars.com/api/?name=Partner&background=CCCCCC"}
                    alt={partner.full_name || "Partner"}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-medium text-{#0b0b14} truncate">
                      {partner.full_name || "Your GiftMate"}
                    </p>
                    <p className="text-{#6B7280} text-xs">
                      {new Date(pair.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {pair.event_id && (
                  <p className="text-{#6B7280} text-xs">
                    Event: {pair.event_id}
                  </p>
                )}

                {!pair.event_id && (
                  <p className="text-{#FF2D55} text-sm font-medium">
                    Awaiting pairing
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  );
}