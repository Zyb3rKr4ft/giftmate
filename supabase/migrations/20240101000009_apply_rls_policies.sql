alter table public.events enable row level security;
alter table public.event_participants enable row level security;
alter table public.pairs enable row level security;
alter table public.pair_chats enable row level security;
alter table public.pair_messages enable row level security;
alter table public.notifications enable row level security;
alter table public.gift_status enable row level security;
alter table public.profiles enable row level security;

create policy "Anyone can view events" on public.events
  for select using (status != 'draft');

create policy "Host can manage own events" on public.events
  for all using (host_id = auth.uid());

create policy "Users can view events they participate in" on public.events
  for select using (exists (
    select 1 from public.event_participants
    where event_id = events.id and user_id = auth.uid()
  ));

create policy "Participants can view own participation" on public.event_participants
  for select using (user_id = auth.uid());

create policy "Host can manage event participants" on public.event_participants
  for all using (exists (
    select 1 from public.events
    where events.host_id = auth.uid() and events.id = event_id
  ));

create policy "Users can insert own participation" on public.event_participants
  for insert with check (auth.uid() = user_id);

create policy "Users can update own pending participation" on public.event_participants
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id and status = 'pending');

create policy "Participants can view own pairs" on public.pairs
  for select using (user1_id = auth.uid() or user2_id = auth.uid());

create policy "Host can manage pairs" on public.pairs
  for all using (exists (
    select 1 from public.events
    where events.host_id = auth.uid() and events.id = pairs.event_id
  ));

create policy "Paired users can read their chat" on public.pair_chats
  for select using (exists (
    select 1 from public.pairs
    where pairs.id = pair_chats.pair_id
    and (pairs.user1_id = auth.uid() or pairs.user2_id = auth.uid())
  ));

create policy "Host can manage pair chats" on public.pair_chats
  for all using (exists (
    select 1 from public.events
    where events.host_id = auth.uid() and events.id = pair_chats.event_id
  ));

create policy "Paired users can read messages" on public.pair_messages
  for select using (exists (
    select 1 from public.pairs
    where pairs.id = pair_messages.pair_id
    and (pairs.user1_id = auth.uid() or pairs.user2_id = auth.uid())
  ));

create policy "Users can send messages" on public.pair_messages
  for insert with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.pairs
      where pairs.id = pair_messages.pair_id
      and (pairs.user1_id = auth.uid() or pairs.user2_id = auth.uid())
    )
  );

create policy "Host can manage messages" on public.pair_messages
  for all using (exists (
    select 1
    from public.pairs
    join public.events on events.id = pairs.event_id
    where pairs.id = pair_messages.pair_id
    and events.host_id = auth.uid()
  ));

create policy "Users can view own notifications" on public.notifications
  for select using (user_id = auth.uid());

create policy "Users can update own notifications" on public.notifications
  for update using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Admins can manage notifications" on public.notifications
  for all using (exists (
    select 1 from public.events
    where events.host_id = auth.uid() and events.id = event_id
  ));

create policy "Users can view own gift status" on public.gift_status
  for select using (user_id = auth.uid());

create policy "Users can update own gift status" on public.gift_status
  for update using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Host can manage gift status" on public.gift_status
  for all using (exists (
    select 1
    from public.pairs
    join public.events on events.id = pairs.event_id
    where pairs.id = gift_status.pair_id
    and events.host_id = auth.uid()
  ));

create policy "Anyone can view profiles" on public.profiles
  for select using (true);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);
