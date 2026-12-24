-- Create pair_chats table
create table if not exists public.pair_chats (
  id uuid references auth.users on delete cascade not null primary key,
  pair_id uuid references public.pairs on delete cascade not null,
  event_id uuid references public.events on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS
alter table public.pair_chats enable row level security;