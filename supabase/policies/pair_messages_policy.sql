-- Pair messages RLS: Paired users can send/receive messages, host can manage
alter table public.pair_messages enable row level security;

create policy "Paired users can read messages" on public.pair_messages
  for select using (exists (
    select 1 from public.pairs
    where pairs.id = pair_messages.pair_id
    and (pairs.user1_id = auth.uid() or pairs.user2_id = auth.uid())
  ));

create policy "Users can send messages" on public.pair_messages
  for insert with check (auth.uid() = sender_id);

create policy "Host can manage messages" on public.pair_messages
  for all using (exists (select 1 from public.events where events.host_id = auth.uid() and events.id = pair_messages.event_id));