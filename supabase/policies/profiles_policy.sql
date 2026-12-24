-- Profiles RLS: Everyone can view profiles, owners can update their own
alter table public.profiles enable row level security;

create policy "Anyone can view profiles" on public.profiles
  for select using (true);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);