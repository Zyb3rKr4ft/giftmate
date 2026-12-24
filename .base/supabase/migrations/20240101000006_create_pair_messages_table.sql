-- Create pair_messages table
create table if not exists public.pair_messages (
  id uuid references auth.users on delete cascade not null primary key,
  pair_id uuid references public.pairs on delete cascade not null,
  sender_id uuid references auth.users not null,
  content_text text,
  image_url text,
  is_system boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS
alter table public.pair_messages enable row level security;