# Sitessy

[Sitessy](https://sitessy.in/) is an independent web design and development studio in India. We build websites, online stores and AI workflows.

[Visit sitessy.in](https://sitessy.in/) · [About the studio](https://sitessy.in/about/) · [Contact Sitessy](https://sitessy.in/contact/)

## Client case studies

- [The Bees Bake House](https://sitessy.in/work/the-bees-bake-house/) — Bakery launch website
- [Chaapa House](https://sitessy.in/work/chaapa-house/) — Aquarium catalog with WhatsApp inquiries
- [Open Kitchen](https://sitessy.in/work/open-kitchen/) — Restaurant menu and location guide for Coonoor

## Local development

Use Node 24, npm ci, then npm run demo. Open http://127.0.0.1:4380/ and /admin/. The demo key is sitessy-local-demo-only-no-live-data. This key works only in the local simulator. Use fictional data. Restarting clears its temporary Postgres database. No email leaves the demo.
Run npm test for database, booking and notification tests. npm run build generates the static frontend alone. npm run dev is for frontend edits only.

## Netlify launch

Deploy the repository with Netlify's build pipeline. The old root HTML is retained for reference. Do not drag and drop dist or use the earlier static ZIP. Functions and the SQL migration are required. Check the database migration in the deploy log before testing. Use the Netlify project environment settings, with function scope and production context. Keep secrets out of Git, client code and chat.

- ADMIN_TOKEN — generate a unique random value using a password manager (at least 32 characters). Keep this private. It grants full access to inquiries and publishing. Rotate it to revoke access.
- BOOKING_TIMES_IST — approved weekday start times, comma separated on the hour or half hour, such as 10:00,14:30. If unset, the default is every 30 minutes from 9 AM through 10 PM IST. Set to an empty string to disable booking. Times repeat Monday to Friday over the next two weeks with 24 hours notice. These 30-minute slots must be reserved exclusively for website callers. There is no external calendar sync. Customers call +91 6369714360. Use the desk to cancel a booking and release its slot.
- RESEND_API_KEY — create a sending-only key for your verified domain at https://resend.com/api-keys. Use a dedicated preview database and test addresses for testing. Do not add production credentials to deploy previews.
- MAIL_FROM — a sender on the verified domain, for example Sitessy <hello@sitessy.in>. Verify the required DNS records at https://resend.com/domains before enabling. The notification and reply inbox is sitessysol@gmail.com.
- RESEND_WEBHOOK_SECRET — signing secret for https://sitessy.in/.netlify/functions/delivery. Subscribe to email.delivered, email.bounced, email.failed, email.delivery_delayed, email.complained and email.suppressed in Resend. Use a dedicated account or domain filter for these events.

Redeploy after setting variables. Confirm database connectivity at /.netlify/functions/studio?op=public. Sign in at /admin/. Submit a real test from an inbox you control, check both mailboxes, then check team and receipt status in the desk. Accepted means Resend accepted a message. Delivered means the receiving server accepted it, without guaranteeing inbox placement. The production scheduled function retries transient send failures every five minutes with increasing delays, up to six attempts. Mail stored while credentials are absent is queued and will be sent once configured. Review queued requests before enabling.

## Management

The desk shows the newest 500 leads. Search by name, email or project. Update stage and private notes, cancel bookings, retry exhausted API failures and delete closed records. Choose Website content to edit homepage copy, project descriptions, services or article paragraphs. Reload the public page to see edits. Overrides are plain text fetched in the browser. Page creation, media, metadata and static fallback text remain in src. The chat guide is local and rules based. No visitor messages are sent to an AI provider.

Client assets come from Harish-Raja-R/thebeesbakehouselaunch (public/assets/brand-logo.webp), chaapa-house (WhatsApp image logo) and open-kitchen (images/logo_open-kitchen.png). Forma and Orris are illustrative concepts.
