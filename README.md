# LearnHub — free education website starter

A responsive React website with a Supabase-backed course library, administrator login, and image/video uploads.

## What is included
- Responsive homepage and study library
- Search across title, category and description
- Category filter
- Admin sign-in (no public admin registration)
- Admin-only course publishing and deletion
- Image/video upload to Supabase Storage
- Demo cards before connecting the database

## Free services
- Supabase Free: database, authentication and file storage (subject to current plan limits)
- GitHub: code hosting
- Netlify: static website hosting (subject to current plan limits)

A custom domain is optional and usually paid. Free plans have storage, bandwidth and usage limits. Avoid uploading copyrighted material unless you have permission.

## Step 1 — Create your Supabase project
1. Open https://supabase.com/ and create a free account.
2. Create a new project. Save the database password somewhere safe.
3. Wait for the project to finish provisioning.
4. Open **Project Settings → API** (or **Connect**) and copy the Project URL and the publishable/anon public key. Never use a `service_role` or secret key in website code.

## Step 2 — Create the database and storage bucket
1. In Supabase, open **SQL Editor → New query**.
2. Open `supabase/schema.sql` from this project.
3. Copy all its SQL into the editor and click **Run**.
4. The script creates the courses/admin tables, security rules and public media bucket.

## Step 3 — Create your administrator account
1. In Supabase, open **Authentication → Users**.
2. Choose **Add user**, enter your admin email and a strong password, and create the user.
3. Copy the new user's UUID.
4. Open **SQL Editor** and run this command, replacing the placeholder with that UUID:

   `insert into public.admins (user_id) values ('YOUR-USER-UUID');`

Only this account is authorized to upload and manage course materials. Do not share its password.

## Step 4 — Add your Supabase settings
1. Install Node.js (LTS) from https://nodejs.org/ on your computer.
2. Extract this ZIP folder.
3. In the project folder, make a copy of `.env.example` and name the copy `.env`.
4. Put your Project URL and public anon/publishable key in `.env`:

   `VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co`

   `VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY`

5. Do not put a service-role or secret key in `.env` or share your admin password.

## Step 5 — Run the website on your computer
Open a terminal in the project folder and run:

```bash
npm install
npm run dev
```

Open the local address printed by Vite (usually http://localhost:5173).

To make a production build:

```bash
npm run build
```

The finished site is created in the `dist` folder.

## Step 6 — Publish free with Netlify
1. Create a GitHub account at https://github.com/ if you do not already have one.
2. Create a new repository and upload the project files. Include `src`, `supabase`, `index.html`, `package.json`, and other project files. Do not upload your `.env` file.
3. Sign in at https://www.netlify.com/ and choose **Add new project → Import an existing project**.
4. Connect GitHub and select your repository.
5. Set build command to `npm run build` and publish directory to `dist`.
6. In Netlify project settings, open **Environment variables** and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
7. Deploy. Netlify will provide a free `*.netlify.app` address.

## Step 7 — Test admin features
1. Open your deployed website.
2. Click **Admin**.
3. Sign in with the admin email/password you created in Supabase.
4. Add a title, category, description and optional image/video.
5. Publish. Check that the new item appears in the public study library.
6. Test search and category filtering.

## Important security and usage notes
- The website uses Supabase Row Level Security. Public visitors can read course entries and media; only user IDs in `public.admins` can create, update or delete entries and upload media.
- The media bucket is public so uploaded lesson media can be viewed without signing in. Do not upload private documents or personal information.
- The starter app does not yet include student accounts, payments, quizzes, downloadable PDFs, or a rich text editor.
- Free service limits can change. Check each provider's current plan before relying on it for a large audience.
- If you change the website name, update the visible “LearnHub” text in `src/App.jsx` and the page title in `index.html`.
