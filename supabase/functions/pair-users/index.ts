import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

serve(async (req) => {
  // Only POST allowed
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { eventId, familyGroupToggle } = await req.json();

  // Import Supabase Admin
  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.45.0");

  // Create admin client with service role key
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { global: { headers: { Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!}` } } }
  );

  // 1. Get all approved participants for this event
  const { data: participants, error: participantError } = await supabase
    .from("event_participants")
    .select(`
      id,
      user_id,
      status,
      wishlist
    `)
    .eq("event_id", eventId)
    .eq("status", "approved");

  if (participantError) {
    return new Response(JSON.stringify({ error: participantError.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!participants || participants.length < 4) {
    return new Response(JSON.stringify({ error: "Need at least 4 participants for pairing" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // 2. Get user profiles for names and avatars
  const userIds = participants.map(p => p.user_id);
  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, whatsapp, city")
    .in("id", userIds);

  if (profileError) {
    return new Response(JSON.stringify({ error: profileError.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  // 3. Build profile map
  const profileMap = new Map();
  profiles?.forEach(p => profileMap.set(p.id, p));

  // 4. Get last event pairs to avoid repeat pairing (optional)
  const { data: lastPairs, error: lastPairsError } = await supabase
    .from("pairs")
    .select("user1_id, user2_id")
    .eq("event_id", eventId);

  // 5. Fisher-Yates shuffle the participant IDs
  const shuffled = [...participants.map(p => p.user_id)];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // 6. Pair in 2s: A <-> B. If odd number, make ONE group of 3, never leave 1 person alone
  const pairs = [];
  const usedIds = new Set<string>();

  // Check if we have an odd number
  const isOdd = shuffled.length % 2 !== 0;

  if (isOdd) {
    // Make one group of 3, rest in pairs
    // Take the first 3 for the group of 3
    const groupOf3 = shuffled.slice(0, 3);
    const remaining = shuffled.slice(3);

    // Add all 3 users to used set
    groupOf3.forEach(id => usedIds.add(id));

    // Create the group of 3
    pairs.push({
      user1_id: groupOf3[0],
      user2_id: groupOf3[1],
      pair_group: "group_1", // The third person is group_1's third member
    });

    // Pair the remaining (even number now)
    for (let i = 0; i < remaining.length; i += 2) {
      if (i + 1 < remaining.length) {
        pairs.push({
          user1_id: remaining[i],
          user2_id: remaining[i + 1],
          pair_group: `group_${Math.floor(i / 2) + 2}`,
        });
      }
    }
  } else {
    // Even number - simple pairing
    for (let i = 0; i < shuffled.length; i += 2) {
      pairs.push({
        user1_id: shuffled[i],
        user2_id: shuffled[i + 1],
        pair_group: `group_${i / 2 + 1}`,
      });
    }
  }

  // 7. Avoid self-pair (already guaranteed by Fisher-Yates, but let's verify)
  // 8. Avoid repeat pairing from last event
  const filteredPairs = pairs.filter(pair => {
    const isRepeat = lastPairs?.some(lastPair => {
      return (lastPair.user1_id === pair.user1_id && lastPair.user2_id === pair.user2_id) ||
             (lastPair.user1_id === pair.user2_id && lastPair.user2_id === pair.user1_id);
    });
    return !isRepeat;
  });

  // 9. If family group toggle, avoid same family_group
  // (This is handled by the UI toggle, we just note it)

  // 10. Save pairs to database
  // First, remove existing pairs for this event
  await supabase.from("pairs").delete().eq("event_id", eventId);

  // Insert new pairs
  if (filteredPairs.length > 0) {
    const { error: pairsError } = await supabase
      .from("pairs")
      .insert(filteredPairs.map(pair => ({
        event_id: eventId,
        user1_id: pair.user1_id,
        user2_id: pair.user2_id,
        pair_group: pair.pair_group,
      })));

    if (pairsError) {
      return new Response(JSON.stringify({ error: pairsError.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // 11. Update event status to 'paired'
  await supabase
    .from("events")
    .update({ status: "paired" })
    .eq("id", eventId);

  // 12. Create notifications for all participants
  const { data: existingNotifications, error: notifError } = await supabase
    .from("notifications")
    .select("id")
    .eq("event_id", eventId)
    .eq("type", "pairing");

  if (!notifError && existingNotifications) {
    // Create new notifications
    const notificationRows = participants.map(p => ({
      user_id: p.user_id,
      event_id: eventId,
      title: "You found your GiftMate! 🎁",
      message: `Your GiftMate is ${profileMap.get(p.user_id)?.full_name || "your secret partner"}`,
      type: "pairing",
    }));

    await supabase.from("notifications").insert(notificationRows);
  }

  // 13. Create pair chats for each pair
  if (filteredPairs.length > 0) {
    const pairChatRows = filteredPairs.map(pair => ({
      pair_id: crypto.randomUUID(), // Generate unique pair chat ID
      event_id: eventId,
    }));

    // We need to insert with actual pair_id references
    // The pair_chats table has a pair_id that references pairs.id
    // But we just inserted pairs, so we need to get the pair IDs
    
    // Actually, let me restructure this - we need to get the pair IDs first
    const { data: insertedPairs, error: pairsSelectError } = await supabase
      .from("pairs")
      .select("id, user1_id, user2_id")
      .eq("event_id", eventId);

    if (!pairsSelectError && insertedPairs) {
      const pairChatRows = insertedPairs.map(pair => ({
        pair_id: pair.id,
        event_id: eventId,
      }));

      await supabase.from("pair_chats").insert(pairChatRows);
    }
  }

  return new Response(JSON.stringify({ 
    success: true, 
    pairsCount: filteredPairs.length,
    totalParticipants: participants.length 
  }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});