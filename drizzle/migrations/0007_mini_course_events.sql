-- Let the free mini course (/free-price-course) count visits, sign-ups, Lesson 3 and join taps.
-- Adds four event names to the analytics list, and "hero_slide_tap" from 0006 in case that file was
-- never run. Nothing else changes. The counts show in Admin > Analytics.
-- Safe to run again.
begin;
alter table public.analytics_events drop constraint if exists analytics_events_name_check;
alter table public.analytics_events add constraint analytics_events_name_check
  check (name in ('signup', 'preview_read', 'purchase', 'membership_start',
    'membership_cancel', 'podcast_play', 'newsletter_signup', 'hero_slide_tap',
    'mini_course_visit', 'mini_course_signup', 'mini_course_lesson_3', 'mini_course_join_tap'));

drop policy if exists "analytics insert" on public.analytics_events;
create policy "analytics insert" on public.analytics_events for insert to anon, authenticated
  with check (user_id is not distinct from auth.uid()
    and name in ('signup', 'preview_read', 'podcast_play', 'newsletter_signup', 'hero_slide_tap',
      'mini_course_visit', 'mini_course_signup', 'mini_course_lesson_3', 'mini_course_join_tap'));
commit;
