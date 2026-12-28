vercel_hydrolog — Daily Water Intake Tracker
=============================================

Project overview
----------------
A responsive Next.js application for tracking water consumption. The dashboard
lets a person log a glass, half glass, or two-glass bottle; adjust the daily
goal; review today's entries; and view weekly and monthly progress, including
a daily-goal streak.

A glass is treated as 250 ml. The default goal is seven glasses per day. The
goal can be changed in the dashboard.

Data storage
------------
Intake entries and the goal are saved in the browser's local storage. Data is
local to the current browser and device; it is not synchronized between users
or devices. Clearing browser storage removes the saved history.

Requirements
------------
- Node.js compatible with the Next.js version in package.json
- pnpm (the project specifies pnpm in package.json)

Run locally in development
--------------------------
1. Open a terminal in the project directory.
2. Install the dependencies:

   pnpm install

3. Start the development server:

   pnpm dev

4. Open http://localhost:3000 in a browser.

Run a production build locally
------------------------------
1. Install dependencies if needed:

   pnpm install

2. Build the app:

   pnpm build

3. Start the production server:

   pnpm start

4. Open http://localhost:3000 in a browser.

Project commands
----------------
- pnpm dev: run the Next.js development server
- pnpm build: create a production build
- pnpm start: serve the production build
