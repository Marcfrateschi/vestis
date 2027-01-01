# The Lewk

AI-powered wardrobe and personal styling for iPhone and the web.

The GitHub repository and npm package are still named `vestis`. The user-facing app name is **The Lewk**.

## Features
- Smart wardrobe management with AI photo analysis
- AI personal stylist
- Virtual try-on (Fashn.ai, proxied through the backend)
- Trip packing planner with weather and optional Google Calendar

## Stack
- React 18 + Vite
- Capacitor 8 iOS shell (`com.marcfrateschi.thelewk`)
- Supabase (auth, database, storage)
- Vercel serverless functions in `api/` for Anthropic, Fashn.ai, weather, Google Calendar, and account deletion

## Local web development

```bash
cp .env.example .env
# fill in the VITE_ values and server secrets
npm install
npm run dev
```

The Vite dev server also serves the `api/` functions. Without real keys, AI calls fail with a readable error.

For a UI preview with sample data and no backends:

```bash
VITE_DEMO_MODE=true npm run dev
```

Never ship `VITE_DEMO_MODE` in an App Store build.

## iOS

```bash
npm install
npm run ios:sync
npx cap open ios
```

Display name: **The Lewk**  
Bundle id: `com.marcfrateschi.thelewk`

The production iOS app calls:

- Supabase directly with the public anon key (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`)
- Your hosted API at `VITE_API_BASE_URL` (the Vercel deployment that serves `/api/*`)

Anthropic, Fashn.ai, OpenWeather, Google client secret, and the Supabase service role key stay on the server.

## Database

Run `supabase/schema.sql` in the Supabase SQL editor for a new project. For an existing project, run `supabase/upgrade-app-review.sql`. Confirm the `wardrobe-photos` and `outfit-selfies` storage buckets are private.

The 1.1 usage-limit table lives in `supabase/migrations/20270101_lewk_1_1.sql`. Do not apply it to production while 1.0 build 2 is in review.

## Environment variables

Public (embedded in the client at build time):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_BASE_URL` — required for the iOS app, e.g. `https://your-app.vercel.app`
- `VITE_GOOGLE_CLIENT_ID` — optional, for Calendar connect
- `VITE_PRIVACY_POLICY_URL`
- `VITE_SUPPORT_URL`

Server-only (Vercel):
- `ANTHROPIC_API_KEY`
- `ANTHROPIC_MODEL` — optional, defaults to `claude-sonnet-5-5`
- `FASHN_API_KEY`
- `OPENWEATHER_API_KEY`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` — account deletion and daily usage limits
- `REQUIRE_AUTH` — set to `true` only after 1.1 is live; default off so 1.0 clients keep working
- `CLAUDE_DAILY_LIMIT` — default 50
- `TRYON_DAILY_LIMIT` — default 10
- `ALLOWED_ORIGINS` — optional extra CORS origins, comma-separated

## 1.1 go-live order
1. Wait until App Store review approves 1.0 build 2.
2. Apply `supabase/migrations/20270101_lewk_1_1.sql` in the Supabase SQL editor.
3. Deploy the 1.1 server with `REQUIRE_AUTH` still off.
4. Ship iOS 1.1 build 3.
5. After most users are on 1.1, set `REQUIRE_AUTH=true` and redeploy the server.

See the pull request description for the App Store launch checklist.
