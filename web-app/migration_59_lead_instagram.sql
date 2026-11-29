-- ============================================================================
-- MIGRATION 59: the Instagram handle people may leave with the free recipes
-- ============================================================================
-- Optional field on /free-recipes (all languages). Stored without the @, lower case. Shown in Admin > Clientes
-- as a link, so Dolly can follow up there. Safe to run more than once.
-- ============================================================================

ALTER TABLE public.funnel_leads ADD COLUMN IF NOT EXISTS instagram text
    CHECK (instagram IS NULL OR instagram ~ '^[a-z0-9._]{1,30}$');

-- Check: should show one row, "instagram".
SELECT column_name FROM information_schema.columns
 WHERE table_schema = 'public' AND table_name = 'funnel_leads' AND column_name = 'instagram';
