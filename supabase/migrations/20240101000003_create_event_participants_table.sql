-- Create event_participants table
create table if not exists public.event_participants (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events on delete cascade not null,
  user_id uuid references auth.users on delete cascade not null,
  status text check (status in ('pending', 'approved', 'removed')) default 'pending' not null,
  wishlist jsonb default '[]'::jsonb,
  UNIQUE(event_id, user_id)
);

-- Enable RLS
alter table public.event_participants enable row level security;