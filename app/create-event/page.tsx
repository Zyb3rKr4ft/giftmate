"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function CreateEventPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title: "",
    description: "",
    budget_min: "",
    budget_max: "",
    join_deadline: "",
    exchange_date: "",
    max_participants: "10",
    pairing_mode: "secret",
    join_mode: "auto",
    invite_code: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean | null>(null);

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => Math.max(1, prev - 1));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const { data: { user} } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const baseSlug = form.title
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 8)}`;
      const inviteCode = form.invite_code.trim() || crypto.randomUUID().slice(0, 8);

      const { data: createdEvent, error } = await supabase
        .from("events")
        .insert({
          host_id: user.id,
          slug,
          title: form.title,
          description: form.description,
          budget_min: form.budget_min,
          budget_max: form.budget_max,
          join_deadline: form.join_deadline,
          exchange_date: form.exchange_date,
          max_participants: parseInt(form.max_participants),
          pairing_mode: form.pairing_mode,
          join_mode: form.join_mode,
          invite_code: inviteCode,
          status: "pending",
        })
        .select("slug")
        .single();

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => {
        window.location.href = `/event/${createdEvent.slug}`;
      }, 2000);
    } catch (e: any) {
      setError(e.message || "Failed to create event");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-{#fff5f5} p-4 md:p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-xl p-8 shadow-lg">
        {error && <p role="alert" className="text-red-600 mb-4">{error}</p>}
        {success && <p role="status" className="text-green-700 mb-4">Event created. Redirecting...</p>}
        {step === 1 && (
          <div>
            <h2 className="text-2xl font-bold text-{#0b0b14} mb-6">Create Event</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                  Event Title
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                  placeholder="Community Christmas Gift Exchange 2026"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                  placeholder="Share details about your gift exchange event..."
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                  Budget Range
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <input
                      type="number"
                      value={form.budget_min}
                      onChange={(e) => setForm({ ...form, budget_min: e.target.value })}
                      min="0"
                      className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                      placeholder="₹5,000"
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      value={form.budget_max}
                      onChange={(e) => setForm({ ...form, budget_max: e.target.value })}
                      min="1"
                      className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                      placeholder="₹10,000"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                  Join Deadline
                </label>
                <input
                  type="datetime-local"
                  value={form.join_deadline}
                  onChange={(e) => setForm({ ...form, join_deadline: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                  Exchange Date
                </label>
                <input
                  type="datetime-local"
                  value={form.exchange_date}
                  onChange={(e) => setForm({ ...form, exchange_date: e.target.value })}
                  required
                  className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                />
              </div>

              <button
                type="button"
                onClick={nextStep}
                className="w-full px-6 py-3 bg-{#FF2D55} text-white font-medium rounded-md hover:bg-{#EA214B} transition-colors"
              >
                Next: Event Details
              </button>
            </form>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold text-{#0b0b14} mb-6">Event Details</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                  Max Participants (min 4)
                </label>
                <input
                  type="number"
                  value={form.max_participants}
                  onChange={(e) => setForm({ ...form, max_participants: e.target.value })}
                  min="4"
                  required
                  className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                  placeholder="10"
                />
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="pairing_mode"
                    value="secret"
                    checked={form.pairing_mode === "secret"}
                    onChange={(e) => setForm({ ...form, pairing_mode: e.target.value })}
                  />
                  Secret Mode (anonymous until exchange date)
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="pairing_mode"
                    value="open"
                    checked={form.pairing_mode === "open"}
                    onChange={(e) => setForm({ ...form, pairing_mode: e.target.value })}
                  />
                  Open Mode (real names visible immediately)
                </label>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="join_mode"
                    value="auto"
                    checked={form.join_mode === "auto"}
                    onChange={(e) => setForm({ ...form, join_mode: e.target.value })}
                  />
                  Auto-join (anyone can join)
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="join_mode"
                    value="admin_approval"
                    checked={form.join_mode === "admin_approval"}
                    onChange={(e) => setForm({ ...form, join_mode: e.target.value })}
                  />
                  Admin approval (host approves join requests)
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-{#0b0b14} mb-2">
                  Invite Code
                </label>
                <input
                  type="text"
                  value={form.invite_code}
                  onChange={(e) => setForm({ ...form, invite_code: e.target.value })}
                  className="w-full px-4 py-3 border border-{#E5E7EB} rounded-md focus:outline-none focus:border-{#FF2D55}"
                  placeholder="auto-generated"
                />
                <p className="text-xs text-{#6B7280} mt-1">
                  Share this code with participants to join
                </p>
              </div>

              <button
                type="submit"
                className="w-full px-6 py-3 bg-{#16A34A} text-white font-medium rounded-md hover:bg-{#15803D} transition-colors"
              >
                Create Event
              </button>

              <button
                type="button"
                onClick={prevStep}
                className="w-full px-6 py-3 border border-{#E5E7EB} text-{#0b0b14} font-medium rounded-md hover:bg-{#F3F4F6} transition-colors mt-2"
              >
                Back: Event Basics
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}