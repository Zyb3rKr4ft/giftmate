-- Gift status RLS: Participants can view their own gift status, host can manage
alter table public.gift_status enable row level security;

create policy "Users can view own gift status" on public.gift_status
  for select using (user_id = auth.uid());

create policy "Host can manage gift status" on public.gift_status
  for all using (exists (select 1 from public.pairs where pairs.event_id = gift_status.pair_id and exists (select 1 from public.events where events.host_id = auth.uid() and events.id = pairs.event_id)));