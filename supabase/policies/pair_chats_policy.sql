-- Pair chats RLS: Paired users can read their chat, host can manage
alter table public.pair_chats enable row level security;

create policy "Paired users can read their chat" on public.pair_chats
  for select using (exists (
    select 1 from public.pairs
    where pairs.id = pair_chats.pair_id
    and (pairs.user1_id = auth.uid() or pairs.user2_id = auth.uid())
  ));

create policy "Host can manage pair chats" on public.pair_chats
  for all using (exists (select 1 from public.events where events.host_id = auth.uid() and events.id = pair_chats.event_id));