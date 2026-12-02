
create schema if not exists private;
revoke all on schema private from public;
create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 username text not null unique check (username ~ '^[a-z0-9_-]{3,48}$'),
 displayname text not null check (length(displayname) between 1 and 40),
 bio text not null default '' check(length(bio)<=280),
 city text not null default '' check(length(city)<=80),
 avatar text not null default '' check(length(avatar)<=700000),
 genres jsonb not null default '[]', artists jsonb not null default '[]',
 location jsonb not null default '{"shareLevel":"none","shareText":""}',
 created_at timestamptz not null default now()
);
create table public.user_state (
 user_id uuid primary key references public.profiles(id) on delete cascade,
 collections jsonb not null default '{"savedDiscussions":[],"savedReviews":[],"createdReviews":[],"savedMusic":[],"likedSongs":[],"savedGenres":[],"savedSubgenres":[],"savedNiches":[],"followedUsers":[],"followedArtists":[],"createdPosts":[],"createdEvents":[],"itemsById":{}}',
 progress jsonb not null default '{}'
);
create table public.communities (
 id text primary key, owner_id uuid references public.profiles(id), data jsonb not null
);
create table public.posts (
 id text primary key, community_id text not null references public.communities(id),
 author_id uuid not null references public.profiles(id), data jsonb not null,
 created_at timestamptz not null default now()
);
create table public.discussions (
 id text primary key, post_id text not null references public.posts(id),
 parent_id text references public.discussions(id), author_id uuid not null references public.profiles(id),
 body text not null check(length(trim(body)) between 1 and 10000),
 created_at timestamptz not null default now(),
 unique(id,post_id), foreign key(parent_id,post_id) references public.discussions(id,post_id)
);
create table public.messages (
 id uuid primary key default gen_random_uuid(),
 sender_id uuid not null references public.profiles(id),
 recipient_id uuid not null references public.profiles(id),
 body text not null check(length(trim(body)) between 1 and 5000),
 created_at timestamptz not null default now(), check(sender_id<>recipient_id)
);
create table public.reviews (
 id text primary key, item_id text not null, author_id uuid not null references public.profiles(id),
 body text not null check(length(trim(body)) between 1 and 10000),
 created_at timestamptz not null default now()
);
create index on public.posts(community_id);
create index on public.posts(author_id);
create index on public.discussions(post_id,created_at);
create index on public.discussions(author_id);
create index on public.discussions(parent_id,post_id);
create index on public.messages(sender_id,created_at);
create index on public.messages(recipient_id,created_at);
create index on public.reviews(item_id);
create index on public.reviews(author_id);
create index on public.communities(owner_id);
alter table public.profiles enable row level security;
alter table public.user_state enable row level security;
alter table public.communities enable row level security;
alter table public.posts enable row level security;
alter table public.discussions enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
grant select on public.profiles, public.communities, public.posts, public.discussions, public.reviews to anon, authenticated;
grant update(displayname,bio,city,avatar,genres,artists,location) on public.profiles to authenticated;
grant select,insert,update on public.user_state to authenticated;
grant insert on public.communities,public.posts,public.discussions,public.reviews,public.messages to authenticated;
grant select on public.messages to authenticated;
create policy profiles_read on public.profiles for select using (true);
create policy profiles_edit on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy state_owner on public.user_state for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy communities_read on public.communities for select using(true);
create policy communities_create on public.communities for insert to authenticated with check(owner_id=(select auth.uid()));
create policy posts_read on public.posts for select using(true);
create policy posts_create on public.posts for insert to authenticated with check(author_id=(select auth.uid()));
create policy discussions_read on public.discussions for select using(true);
create policy discussions_create on public.discussions for insert to authenticated with check(author_id=(select auth.uid()));
create policy reviews_read on public.reviews for select using(true);
create policy reviews_create on public.reviews for insert to authenticated with check(author_id=(select auth.uid()));
create policy messages_read on public.messages for select to authenticated using(sender_id=(select auth.uid()) or recipient_id=(select auth.uid()));
create policy messages_send on public.messages for insert to authenticated with check(sender_id=(select auth.uid()));
create function private.new_account() returns trigger language plpgsql security definer set search_path = '' as $$
begin
 insert into public.profiles(id, username, displayname) values (
 new.id, 'listener-' || replace(new.id::text,'-',''),
 left(coalesce(nullif(trim(new.raw_user_meta_data->>'displayname'),''),'Listener'),40));
 insert into public.user_state(user_id) values(new.id);
 return new;
end; $$;
revoke all on function private.new_account() from public, anon, authenticated;
create trigger on_resonate_signup after insert on auth.users for each row execute function private.new_account();

