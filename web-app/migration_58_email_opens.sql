-- ============================================================================
-- MIGRATION 58: when people open and click our e-mails
-- ============================================================================
-- Resend tells the site (webhook /api/webhooks/resend) each time an e-mail is opened or a link in it is
-- clicked. We keep the first and the latest open, how many opens, and the first click, on the e-mail's own
-- row in email_sends. Shown in Admin > Clientes. Safe to run more than once.
-- ============================================================================

ALTER TABLE public.email_sends ADD COLUMN IF NOT EXISTS opened_at      timestamptz;
ALTER TABLE public.email_sends ADD COLUMN IF NOT EXISTS last_opened_at timestamptz;
ALTER TABLE public.email_sends ADD COLUMN IF NOT EXISTS open_count     integer NOT NULL DEFAULT 0;
ALTER TABLE public.email_sends ADD COLUMN IF NOT EXISTS clicked_at     timestamptz;

CREATE INDEX IF NOT EXISTS email_sends_provider_idx ON public.email_sends (provider_id);

-- Check: should list the four new columns.
SELECT column_name FROM information_schema.columns
 WHERE table_schema = 'public' AND table_name = 'email_sends'
   AND column_name IN ('opened_at', 'last_opened_at', 'open_count', 'clicked_at');
