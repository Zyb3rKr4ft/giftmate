-- Gift status RLS: Participants can view their own gift status, host can manage
alter table public.gift_status enable row level security;

create policy "Users can view own gift status" on public.gift_status
  for select using (user_id = auth.uid());

create policy "Users can update own gift status" on public.gift_status
  for update using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Host can manage gift status" on public.gift_status
  for all using (
    exists (
      select 1
      from public.pairs
      join public.events on events.id = pairs.event_id
      where pairs.id = gift_status.pair_id
      and events.host_id = auth.uid()
    )
  );