# Class Monitoring

1. Run `database.sql` in the Supabase SQL Editor (put your own admin email in it first).
2. Import your teacher CSV files into `teachers` and `teacher_private`. Do not add them to GitHub.
3. Copy `.env.example` to `.env.local` and fill in your two Supabase values.
4. `npm install`, then `npm run dev`, and open http://localhost:3000
5. Push to a private GitHub repository, import it in Vercel, add the same two variables, deploy.

Screens are in `components/`, rules for totals and status are in `lib/stats.ts`, database access is in `lib/supabase.ts`.
The admin email domain rule is in `database.sql` (`is_viewer`).
