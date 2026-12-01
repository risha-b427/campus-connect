-- Removes everything supabase/demo/demo_feed.sql created.
-- Deleting the demo accounts also deletes their profiles, connections and
-- check-ins (ON DELETE CASCADE). Your own account is not touched.
DELETE FROM auth.users
WHERE id::text LIKE 'd0000000-0000-4000-8000-00000000000_';
