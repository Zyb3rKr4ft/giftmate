-- Notifications RLS: Users can view their own notifications, admins can manage
alter table public.notifications enable row level security;

create policy "Users can view own notifications" on public.notifications
  for select using (user_id = auth.uid());

create policy "Users can update own notifications" on public.notifications
  for update using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Admins can manage notifications" on public.notifications
  for all using (exists (select 1 from public.events where events.host_id = auth.uid() and events.id = event_id));