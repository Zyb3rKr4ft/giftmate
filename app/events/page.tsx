"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function EventsBrowsePage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from("events")
        .select(`
          *,
          event_participants!inner (status)
        `)
        .eq("status", "paired")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setEvents(data || []);
    } catch (e: any) {
      console.error("Error fetching events:", e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-{#fff5f5} p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-{#0b0b14} mb-2">
            Browse Events
          </h1>
          <p className="text-{#6B7280}">
            Find your GiftMate. Gift someone. Feel loved.
          </p>
        </header>

        {loading && (
          <div className="py-12 text-center">
            <span className="animate-spin inline-block mr-4 h-8 w-8 border-2 border-{#FF2D55} border-t-transparent rounded-full" />
            Loading events...
          </div>
        )}

        {!loading && events.length === 0 && (
          <div className="py-12 text-center text-{#6B7280}">
            No active events found. <br />
            <a href="/create-event" className="font-medium text-{#FF2D55} hover:text-{#EA214B} transition-colors">
              Create your first event
            </a>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => (
            <div
              key={event.id}
              className="group bg-white rounded-xl overflow-shadow shadow-sm border border-{#E5E7EB} hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="relative h-64 overflow-hidden rounded-t-xl">
                {event.cover_url && (
                  <img
                    src={event.cover_url}
                    alt={event.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                )}
                {!event.cover_url && (
                  <div className="absolute inset-0 bg-{#FF2D55} opacity-20 flex items-center justify-center">
                    <span className="text-white font-medium">Cover</span>
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="text-xl font-bold text-{#0b0b14} mb-1">{event.title}</h3>
                <p className="text-{#6B7280} text-sm mb-2">{event.description || "No description"}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-{#16A34A} font-medium">₹{event.budget_min} - ₹{event.budget_max}</span>
                    <span className="text-{#6B7280} text-xs">•</span>
                    <span className="text-{#6B7280} text-xs">{event.max_participants} participants max</span>
                  </div>
                  <span className="text-{#FF2D55} text-sm font-medium">{event.status}</span>
                </div>
                <div className="mt-3 pt-3 border-t border-{#E5E7EB}">
                  <button
                    onClick={() => window.location.href = `/event/${event.slug}`}
                    className="w-full px-4 py-2 bg-{#FF2D55} text-white font-medium rounded-md hover:bg-{#EA214B} transition-colors"
                  >
                    View Event
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}