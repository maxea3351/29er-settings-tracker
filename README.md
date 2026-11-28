# 29er Settings Tracker

A mobile-friendly website for saving 29er setup settings by weekend. It uses GitHub Pages for hosting and Supabase Auth + Database for private cloud storage.

## 1. Create the Supabase project
1. Go to https://supabase.com and create a project.
2. Open **SQL Editor** in the Supabase dashboard.
3. Choose **New query**, paste all of `supabase-setup.sql`, and click **Run**.
4. Open **Project Settings → API** (or **Data API / API Keys**, depending on the dashboard).
5. Copy the **Project URL** and the **anon / publishable public key**. Do not use a `service_role` or secret key.

## 2. Add your Supabase details
1. Open `config.js`.
2. Replace the two placeholder values with your Project URL and anon/public key.
3. Save the file.

The public/anon key is designed to be used in a website. The database's Row Level Security rules in the SQL file restrict each account to its own settings. Never publish a service-role or secret key.

## 3. Upload these files to GitHub
1. Open your `29er-settings-tracker` repository.
2. Choose **Add file → Upload files**.
3. Upload `index.html`, `style.css`, `config.js`, `app.js`, and `supabase-setup.sql`.
4. Commit the changes to the `main` branch.

## 4. Turn on GitHub Pages
1. In the repository, open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose branch **main** and folder **/(root)**, then Save.
4. Wait a minute or two. GitHub will show your website address on that Pages screen.

## 5. Set the correct website URL in Supabase
In Supabase, open **Authentication → URL Configuration**.
- Set **Site URL** to your GitHub Pages website address.
- Add that same address under **Redirect URLs** if needed.

Then open the website, create an account and sign in. Use the same account on other devices to see your saved settings.

## Notes
- Keep the GitHub repository free of personal information. The website source is public when the repository is public.
- Your sailing settings are stored in Supabase and protected by per-user Row Level Security.
- Save only boat setup details. Do not share your password or any secret/service-role keys.
- If email confirmation is enabled, check the inbox for the sign-up confirmation message.
