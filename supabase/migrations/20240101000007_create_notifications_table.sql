-- Create notifications table
create table if not exists public.notifications (
  id uuid references auth.users on delete cascade not null primary key,
  user_id uuid references auth.users not null,
  event_id uuid references public.events on delete set null,
  title text not null,
  message text not null,
  type text not null default 'pairing',
  is_read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Enable RLS
alter table public.notifications enable row level security;