# dayleaf — timetable

A static timetable app with a responsive public landing page. It runs in a browser without authentication, a backend, installation, or API keys. No server or external services are required.

## Run it

Open `index.html` in a modern browser to view the landing page. Select **Open planner** to launch `app.html`. Tasks and theme preference are stored in that browser's local storage on this device.

## What works

- Day, week, and month views
- Add, edit, complete, and delete tasks
- Set a date, time, duration, category, and optional note
- Search tasks and filter the day by category
- Weekly completion summary and progress view
- Gentle streak and focus view
- Dark and light themes; responsive mobile layout
- Sample plans on first visit, with a clear/restore option in Settings
- Responsive landing page with a CSS-built planner preview

## Storage and scope

There is no account or authentication flow. Data stays in local storage and is not synced or sent to a server. Clearing browser data removes saved tasks. AI, calendar integrations, reminders, and cloud sync are not included.

## Design notes

See [DESIGN.md](DESIGN.md) for the visual system and [PLAN.md](PLAN.md) for the landing page decisions and scope.
