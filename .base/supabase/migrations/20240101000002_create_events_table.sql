-- Create events table
create table if not exists public.events (
  id uuid references auth.users on delete cascade not null primary key,
  host_id uuid references auth.users not null,
  slug text unique not null,
  title text not null,
  description text,
  cover_url text,
  budget_min text,
  budget_max text,
  join_deadline timestamp with time zone not null,
  exchange_date timestamp with time zone not null,
  pairing_mode text check (pairing_mode in ('secret', 'open')) default 'secret' not null,
  join_mode text check (join_mode in ('auto', 'admin_approval')) default 'auto' not null,
  max_participants integer check (max_participants >= 4) not null default 10,
  status text check (status in ('draft', 'pending', 'approved', 'paired', 'cancelled')) default 'draft' not null,
  invite_code text unique,
  created_at timestamp with time zone default timezone('utc'::text, now()),
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- Create trigger for updated_at
create trigger handle_events_updated_at
  before update on public.events
  for each row
  execute function handle_updated_at();