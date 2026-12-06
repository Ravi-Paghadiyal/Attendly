# Attendly — College Attendance Wrapper

A clean, mobile-first Next.js (App Router) + TypeScript + Tailwind CSS wrapper for the college attendance portal (`https://attendence-system-1910.vercel.app`) with a BFF cookie proxy, IST (`Asia/Kolkata`) timezone conversion, 10-day paginated attendance matrix, and 75% attendance simulator.

## Features

- **Zero-Config BFF Proxy (`/api/proxy/*`):** Proxies login, session cookies (`HttpOnly`, `SameSite=Lax`), auto-discovers student profile and enrolled subjects, and fetches attendance in parallel without exposing passwords or cross-domain cookies.
- **Demo Mode:** Instant preview with realistic mock data without live portal credentials.
- **Mobile-First 4-Box Layout:**
  1. **Student Header Card** with refresh & logout controls
  2. **Overall Attendance Summary** (Overall %, Total Lectures, Present, Absent)
  3. **Transposed Attendance Matrix** (subjects as sticky rows, 10-day paginated date columns with past/newer arrows, date-wise filter, empty-subject toggle, and tap/hover IST topic popovers)
  4. **75% Attendance Simulator** at the bottom for Overall or individual subjects

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploying to Vercel

No environment variables are required.

1. Push this repository to GitHub/GitLab/Bitbucket, or deploy directly using the Vercel CLI:
   ```bash
   npx vercel --prod
   ```
2. Framework preset: **Next.js** (Build Command: `npm run build`, Output Directory: `.next`, Node.js `20+`).
