-- Event participants RLS: Participants can view their own participation, host can manage
alter table public.event_participants enable row level security;

create policy "Participants can view own participation" on public.event_participants
  for select using (user_id = auth.uid());

create policy "Host can manage event participants" on public.event_participants
  for all using (exists (select 1 from public.events where events.host_id = auth.uid() and events.id = event_id));

create policy "Users can insert own participation" on public.event_participants
  for insert with check (auth.uid() = user_id);

create policy "Users can update own pending participation" on public.event_participants
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id and status = 'pending');