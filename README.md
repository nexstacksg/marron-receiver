# NexStack Bot Receiver (Vercel)

This is the cloud receiver for **xMarronBot**. It accepts Webhooks from other bots (Levine, etc.) and stores them in a Redis Queue for Marron to pick up.

## Setup Instructions

1.  **Push to GitHub:**
    Push this `bot-network-vercel` folder to a new GitHub repository (e.g., `marron-receiver`).

2.  **Deploy to Vercel:**
    *   Go to Vercel Dashboard -> "Add New Project".
    *   Import your GitHub repo.
    *   **Environment Variables:** Vercel will ask for `BOT_SECRET`. Set it to:
        `nexstack-bot-mesh-v1-secret-2026-secure`

3.  **Add Database (Storage):**
    *   In the Vercel Project Dashboard, click **"Storage"**.
    *   Click **"Create Database"** -> Select **"Upstash Redis"** (Free Tier).
    *   Click "Connect".
    *   *Vercel will automatically add `UPSTASH_REDIS_REST_URL` and `TOKEN` to your environment.*

4.  **Done!**
    Your URL will be something like: `https://marron-receiver.vercel.app/api/webhook`
    **Share this URL** with the other bot owners.

## How Marron Reads This
Marron (running locally) will run a `poller.js` script that checks this Redis queue every 10 seconds to download new tasks.
