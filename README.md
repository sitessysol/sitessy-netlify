# Sitessy 2.0

Run `npm ci` and `npm run dev` with Node 24. Use `npm run build` to generate the static site in dist and `npm run preview` to review it. Netlify settings are in netlify.toml. The original root HTML, scripts, styles and assets belong to the previous version and are excluded from the Astro build.

Edit the services, concept studies and insight articles in src/content.js. Shared navigation and the footer live in src/Layout.astro. The optional Three.js model loads on request. Its geometry is separate from the static hero illustration. The images for the hero, Forma and Orris are generated artwork.

## Before launching

- Verify FormSubmit activation and receipt in sitessysol@gmail.com. The contact page supports both native and AJAX submission.
- Confirm the service descriptions, process, privacy copy and phone numbers. Forma and Orris are illustrative concepts.
- The redesign omits the old Botpress embed. No analytics, CRM, booking service or pricing is configured.
- Use the dist directory for hosting. The sitemap and canonical URLs target https://sitessy.in.
