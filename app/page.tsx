"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function LandingPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from("events")
        .select("*")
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="animate-spin inline-block mr-4 h-8 w-8 border-2 border-{#FF2D55} border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-{#fff5f5} p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-5xl font-bold text-{#0b0b14} mb-4">
            Find Your GiftMate
          </h1>
          <p className="text-{#6B7280} text-2xl max-w-2xl">
            Gift someone. Feel loved.
          </p>
        </header>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-{#0b0b14} mb-4">How It Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-{#FFF5F7} rounded-xl border border-{#FFB800} hover:border-{#FF2D55} transition-colors">
              <div className="text-3xl mb-2">🎁</div>
              <h3 className="font-medium text-{#0b0b14}">Create</h3>
              <p className="text-{#6B7280} text-sm">Set up your event with budget, date, and pairing mode</p>
            </div>
            <div className="p-4 bg-{#FFF5F7} rounded-xl border border-{#FFB800} hover:border-{#FF2D55} transition-colors">
              <div className="text-3xl mb-2">📤</div>
              <h3 className="font-medium text-{#0b0b14}">Share</h3>
              <p className="text-{#6B7280} text-sm">Share your event link or invite code with friends</p>
            </div>
            <div className="p-4 bg-{#FFF5F7} rounded-xl border border-{#FFB800} hover:border-{#FF2D55} transition-colors">
              <div className="text-3xl mb-2">🔀</div>
              <h3 className="font-medium text-{#0b0b14}">Get Paired</h3>
              <p className="text-{#6B7280} text-sm">After the deadline, get matched with your GiftMate</p>
            </div>
            <div className="p-4 bg-{#FFF5F7} rounded-xl border border-{#FFB800} hover:border-{#FF2D55} transition-colors">
              <div className="text-3xl mb-2">🎉</div>
              <h3 className="font-medium text-{#0b0b14}">Exchange</h3>
              <p className="text-{#6B7280} text-sm">Give and receive gifts on the exchange date</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-{#0b0b14} mb-4">Live Events</h2>
          {events.length === 0 && (
            <p className="text-{#6B7280}">No active events at the moment</p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {events.map((event) => (
              <div
                key={event.id}
                className="group bg-white rounded-xl overflow-shadow shadow-sm border border-{#E5E7EB} hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="relative h-48 overflow-hidden rounded-t-xl">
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
                  <p className="text-{#6B7280} text-sm">{event.description || "No description"}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-{#16A34A} font-medium">₹{event.budget_min} - ₹{event.budget_max}</span>
                    <span className="text-{#FF2D55} text-sm font-medium">{event.status}</span>
                  </div>
                  <button
                    onClick={() => window.location.href = `/event/${event.slug}`}
                    className="w-full px-4 py-2 bg-{#FF2D55} text-white font-medium rounded-md hover:bg-{#EA214B} transition-colors mt-2"
                  >
                    Join Event
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}