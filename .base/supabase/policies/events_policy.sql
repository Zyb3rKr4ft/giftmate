-- Events RLS: Anyone can view published events, host can manage their events
alter table public.events enable row level security;

create policy "Anyone can view events" on public.events
  for select using (status != 'draft');

create policy "Host can manage own events" on public.events
  for all using (host_id = auth.uid());

create policy "Users can view events they participate in" on public.events
  for select using (exists (
    select 1 from public.event_participants
    where event_id = events.id and user_id = auth.uid()
  ));