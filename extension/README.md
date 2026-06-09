# Chrome Extension

This folder is a Manifest V3 Chrome Extension that tracks focused website time and syncs completed sessions to the backend API.

## Files

- `manifest.json` declares MV3 permissions, service worker, popup UI, and content script.
- `background.js` tracks active tabs, browser focus, idle state, tab updates, and sync alarms.
- `content/activity.js` reports page visibility changes to the service worker.
- `services/classifier.js` categorizes websites with reusable productive, unproductive, and neutral mappings.
- `services/storage.js` wraps Chrome Storage API calls and keeps pending sessions plus daily summaries.
- `services/api.js` handles login and `/api/tracking/save` sync.
- `popup/` contains the login, sync, status, and quick dashboard UI.

## Development

1. Start the backend on `http://localhost:5000`.
2. Load this `extension` folder as an unpacked extension in `chrome://extensions`.
3. Open the popup, keep the API URL as `http://localhost:5000/api`, and log in.
4. Browse websites in a focused Chrome window. The extension pauses while Chrome is inactive or idle.
