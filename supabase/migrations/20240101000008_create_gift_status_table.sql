-- Create gift_status table
create table if not exists public.gift_status (
  id uuid references auth.users on delete cascade not null primary key,
  pair_id uuid references public.pairs on delete cascade not null,
  user_id uuid references auth.users not null,
  status text check (status in ('not_bought', 'bought', 'sent', 'received')) default 'not_bought' not null,
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS
alter table public.gift_status enable row level security;