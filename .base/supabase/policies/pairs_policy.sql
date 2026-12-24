-- Pairs RLS: Participants can view their own pairs, host can manage all pairs
alter table public.pairs enable row level security;

create policy "Participants can view own pairs" on public.pairs
  for select using (user1_id = auth.uid() or user2_id = auth.uid());

create policy "Host can manage pairs" on public.pairs
  for all using (exists (select 1 from public.events where events.host_id = auth.uid() and events.id = pairs.event_id));