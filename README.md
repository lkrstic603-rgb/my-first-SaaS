# FlipProfit SaaS starter

A Vercel + Supabase + Stripe starter for FlipProfit. Subscription price is intended to be $9.99/month.

## 1. Upload to GitHub and deploy
Upload the contents of this folder (not the ZIP) to the root of your GitHub repository, then import that repository into Vercel.

## 2. Supabase
Create a Supabase project. In SQL Editor, run all of `supabase/schema.sql`.
In `index.html`, replace:
- `REPLACE_WITH_SUPABASE_URL` with your Project URL
- `REPLACE_WITH_SUPABASE_PUBLISHABLE_KEY` with your publishable key

## 3. Vercel environment variables
Add these for Production:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (your publishable key)
- `SUPABASE_SERVICE_ROLE_KEY` (secret; server-side only)
- `STRIPE_SECRET_KEY` (use test key while testing)
- `STRIPE_WEBHOOK_SECRET` (from Stripe webhook endpoint)
- `STRIPE_PRICE_ID` (the recurring $9.99/month price ID)
- `SITE_URL` (your Vercel production URL)

After changing environment variables, redeploy the project.

## 4. Stripe test setup
Create a recurring $9.99 USD monthly price. Add a webhook endpoint:
`https://YOUR-VERCEL-DOMAIN/api/stripe-webhook`
Subscribe to:
- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`

Copy the webhook signing secret into `STRIPE_WEBHOOK_SECRET`. Test with Stripe test mode before enabling live payments.

## Notes
This is a starter implementation, not a production security audit. Test signup, email confirmation, flip CRUD, checkout, cancellations, and webhook updates before launch. Configure Supabase email delivery/SMTP before public launch. Keep all secret keys in Vercel, never in browser code or GitHub.

If you are under 18, have a parent or guardian help own and configure any payment account, following Stripe's age and account requirements.
