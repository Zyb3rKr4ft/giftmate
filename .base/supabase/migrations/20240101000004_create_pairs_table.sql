-- Create pairs table
create table if not exists public.pairs (
  id uuid references auth.users on delete cascade not null primary key,
  event_id uuid references public.events on delete cascade not null,
  user1_id uuid references public.profiles not null,
  user2_id uuid references public.profiles not null,
  pair_group text default 'group_1',
  created_at timestamp with time zone default timezone('utc'::text, now()),
  unique (event_id, user1_id, user2_id)
);

-- Enable RLS
alter table public.pairs enable row level security;