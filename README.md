# Agentic Daily YouTube Uploader

This repository contains a Next.js application located in `agentic-app` that automates daily uploads of videos from a Google Drive folder to YouTube. The agent can be invoked manually from the dashboard UI, via the provided API route, or on a schedule using Vercel Cron.

## Quick Start

```bash
cd agentic-app
npm install
npm run dev
```

Navigate to http://localhost:3000 to access the dashboard.

## Environment Variables

Copy `.env.example` to `.env.local` and provide values generated from a Google Cloud project with OAuth 2.0 credentials and consent configured for the required scopes.

| Variable | Description |
| --- | --- |
| `YOUTUBE_CLIENT_ID` | OAuth client ID with YouTube and Drive scopes |
| `YOUTUBE_CLIENT_SECRET` | OAuth client secret |
| `YOUTUBE_REFRESH_TOKEN` | Refresh token with `https://www.googleapis.com/auth/youtube.upload` and `https://www.googleapis.com/auth/drive` scopes |
| `GOOGLE_DRIVE_FOLDER_ID` | Folder that contains candidate videos |
| `YOUTUBE_DEFAULT_TITLE_PREFIX` | Optional title prefix for generated uploads |
| `YOUTUBE_DEFAULT_DESCRIPTION` | Optional description baseline |
| `YOUTUBE_DEFAULT_PRIVACY_STATUS` | `public`, `unlisted`, or `private` (default) |
| `YOUTUBE_CATEGORY_ID` | Optional YouTube video category |
| `YOUTUBE_PUBLISH_HOUR_UTC` | Hour (0-23) to schedule the publish time in UTC |

## Daily Automation Flow

1. The agent lists videos in the configured Google Drive folder and finds the first file that has not been marked as uploaded.
2. The file is streamed from Drive to YouTube using the YouTube Data API, with metadata generated from the configuration and filename.
3. After a successful upload, the agent writes `appProperties` on the Drive file to record the YouTube video ID and timestamp. This prevents re-uploads and serves as an audit trail.
4. The dashboard and status API read those properties to show upcoming videos and the last upload.

## Scheduling with Vercel Cron

Deploy the app to Vercel, then add a cron job in `vercel.json` similar to:

```json
{
  "crons": [
    {
      "path": "/api/agent/run",
      "schedule": "0 13 * * *"
    }
  ]
}
```

Adjust the schedule to trigger shortly after your desired publish hour.

## API Routes

- `GET /api/agent/status` – Returns current Drive queue statistics and last upload metadata.
- `POST /api/agent/run` – Runs the agent once. This is the target for cron.

## Development Scripts

Within `agentic-app`:

- `npm run dev` – Start the development server
- `npm run lint` – Lint the project
- `npm run build` – Create a production build

Ensure you have Node.js 18+ installed before running the scripts.
