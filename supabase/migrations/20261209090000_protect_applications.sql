-- Applications now go through the server route /api/apply, which validates input,
-- applies spam checks and rate limits, then inserts with the server-only key.
-- Visitors can no longer insert directly with the publishable key.
drop policy if exists "applications_insert" on public.applications;
revoke insert on table public.applications from anon;

-- Salted hash of the submitter's IP address, used only for rate limiting.
alter table public.applications add column ip_hash text;
create index applications_ip_hash_submitted_idx on public.applications (ip_hash, submitted_at desc);
create index applications_email_submitted_idx on public.applications (lower(email), submitted_at desc);

-- Defense in depth: the server route enforces the same limits.
alter table public.applications
  add constraint applications_full_name_length check (char_length(full_name) between 2 and 120),
  add constraint applications_email_length check (char_length(email) between 3 and 254),
  add constraint applications_phone_length check (phone is null or char_length(phone) <= 40),
  add constraint applications_position_length check (position is null or char_length(position) <= 80),
  add constraint applications_nationality_length check (nationality is null or char_length(nationality) <= 80),
  add constraint applications_current_club_length check (current_club is null or char_length(current_club) <= 120),
  add constraint applications_video_url_check check (highlight_video_url is null or (char_length(highlight_video_url) <= 500 and highlight_video_url ~* '^https?://')),
  add constraint applications_message_length check (message is null or char_length(message) <= 4000);
