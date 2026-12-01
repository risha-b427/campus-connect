-- Campus Connect: demo data for presentations
--
-- Creates 5 demo classmates, connects them to YOUR account, and gives them
-- recent check-ins, so the Feed, Home and the map's busyness colors all
-- have something to show.
--
-- How to run: Supabase dashboard → SQL Editor → paste this whole file → Run.
-- Change the email on the line marked "1." to the account you log in with.
-- Safe to run again: it just refreshes the check-in times to "now".
-- To remove everything it made, run supabase/demo/remove_demo_feed.sql.
--
-- The demo accounts have no password, so nobody can log in as them.

DO $$
DECLARE
  my_email  text := 'rishab5@illinois.edu';  -- 1. your login email
  me        uuid;
  spot_ids  uuid[];
  n         int;
  demo      record;
BEGIN
  SELECT id INTO me FROM auth.users WHERE lower(email) = lower(my_email);
  IF me IS NULL THEN
    RAISE EXCEPTION 'No account with email %. Sign up in the app first, then run this again.', my_email;
  END IF;

  -- Well-known spots first, then everything else.
  SELECT array_agg(id ORDER BY array_position(ARRAY[
    'Grainger Library First Floor', 'Illini Union Basement', 'Funk',
    'Orange Room', 'CIF', 'Caffe Paradiso'
  ]::text[], name::text) NULLS LAST, name) INTO spot_ids FROM public.spots;
  n := coalesce(array_length(spot_ids, 1), 0);
  IF n = 0 THEN
    RAISE EXCEPTION 'There are no study spots in the database. Run supabase/seed.sql first.';
  END IF;

  -- Your profile row (normally made automatically at sign-up).
  INSERT INTO public.users (user_id, username, display_name)
  VALUES (me, 'user_' || substr(replace(me::text, '-', ''), 1, 8), split_part(my_email, '@', 1))
  ON CONFLICT (user_id) DO NOTHING;

  -- Demo classmates and their connection to you.
  FOR demo IN
    SELECT * FROM (VALUES
      ('d0000000-0000-4000-8000-000000000001'::uuid, 'maya.demo@campusconnect.test',   'Maya Chen'),
      ('d0000000-0000-4000-8000-000000000002'::uuid, 'arjun.demo@campusconnect.test',  'Arjun Mehta'),
      ('d0000000-0000-4000-8000-000000000003'::uuid, 'sofia.demo@campusconnect.test',  'Sofia Ramirez'),
      ('d0000000-0000-4000-8000-000000000004'::uuid, 'daniel.demo@campusconnect.test', 'Daniel Okafor'),
      ('d0000000-0000-4000-8000-000000000005'::uuid, 'priya.demo@campusconnect.test',  'Priya Shah')
    ) AS t(id, email, name)
  LOOP
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', demo.id, 'authenticated', 'authenticated',
      demo.email, '', now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(),
      '', '', '', ''
    )
    ON CONFLICT (id) DO NOTHING;

    -- The sign-up trigger already made a profile row; give it a real name.
    INSERT INTO public.users (user_id, username, display_name)
    VALUES (demo.id, replace(split_part(demo.email, '@', 1), '.', '_'), demo.name)
    ON CONFLICT (user_id) DO UPDATE SET display_name = EXCLUDED.display_name;

    -- connections stores each pair once, smaller id first.
    INSERT INTO public.connections (user_1, user_2)
    VALUES (least(me, demo.id), greatest(me, demo.id))
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- Fresh check-ins (old demo ones are replaced so times are always recent).
  DELETE FROM public.check_ins
  WHERE user_id::text LIKE 'd0000000-0000-4000-8000-00000000000_';

  INSERT INTO public.check_ins (user_id, spot_id, note, crowd_level, noise_level, check_in_time, check_out_time)
  VALUES
    -- Studying right now (no check-out yet)
    ('d0000000-0000-4000-8000-000000000001', spot_ids[1 + (0 % n)], 'CS 374 problem set',     7, 4, now() - interval '18 minutes', NULL),
    ('d0000000-0000-4000-8000-000000000002', spot_ids[1 + (1 % n)], NULL,                     5, 7, now() - interval '45 minutes', NULL),
    ('d0000000-0000-4000-8000-000000000003', spot_ids[1 + (2 % n)], 'Studying for BADM 310',  2, 2, now() - interval '70 minutes', NULL),
    -- Earlier today and yesterday
    ('d0000000-0000-4000-8000-000000000004', spot_ids[1 + (5 % n)], NULL,                     8, 7, now() - interval '3 hours',  now() - interval '1 hour'),
    ('d0000000-0000-4000-8000-000000000005', spot_ids[1 + (3 % n)], 'Group project meeting',  6, 6, now() - interval '5 hours',  now() - interval '4 hours'),
    ('d0000000-0000-4000-8000-000000000001', spot_ids[1 + (4 % n)], NULL,                     4, 3, now() - interval '26 hours', now() - interval '24 hours'),
    ('d0000000-0000-4000-8000-000000000005', spot_ids[1 + (0 % n)], NULL,                     6, 4, now() - interval '2 days',   now() - interval '2 days' + interval '90 minutes');

  RAISE NOTICE 'Demo data ready: 5 connections and 7 check-ins for %.', my_email;
END $$;
