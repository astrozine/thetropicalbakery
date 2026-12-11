# Money rules for every project

I don't have money to spare. Every project must stay as close to free as possible. If anything you are about to do could cost money, stop and ask me first.

## Vercel
- Only the `main` branch should deploy. When you set up a new Vercel project, turn off preview deployments in its settings.
- Set Deployment Retention on every new project: Canceled and Errored 1 week, Pre-Production 30 days, Production 30 days.
- Don't push every small change. Batch work into fewer commits and push when a feature is finished. Every push to main is a paid build.
- Never put large files (videos, audio, big images, sample libraries, datasets) inside the app or its functions. Keep them out of the repo and load them from outside storage, so each deployment stays small.
- Never turn on paid add-ons (bigger build machines, on-demand concurrent builds, Observability Plus, extra team members, Blob or database plans) without asking me.

## GitHub
- No scheduled or cron workflows in GitHub Actions unless I ask for them.
- Keep Actions workflows minimal, and don't run builds on every branch.

## Supabase
- Stay on the free plan. Never create a new Supabase project, upgrade a plan or turn on paid add-ons without asking me.
- If a project isn't being used, suggest pausing it.

## Anything else
- Never sign up for a paid service, start a paid trial or upgrade a plan without asking me first.
- When you set up a new project, tell me in one line what it could cost per month.
