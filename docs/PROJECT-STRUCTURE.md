# Project Structure

This app is split into a few clear layers:

## App Shell

- `app/layout.jsx` handles the global HTML shell, fonts, and analytics.
- `app/page.jsx` redirects users into the right experience.
- `app/dashboard/page.jsx` renders the workspace home.
- `app/document/[id]/page.jsx` loads a single document editor.

## Auth

- `app/(auth)/login/page.jsx` and `app/(auth)/signup/page.jsx` render the auth screens.
- `components/auth/login-form.jsx` and `components/auth/signup-form.jsx` handle form state and requests.

## Dashboard

- `components/dashboard/create-document.jsx` opens the create form.
- `components/dashboard/document-list.jsx` fetches, filters, tags, and deletes documents.

## Editor

- `components/editor/text-editor.jsx` is the live collaborative editor.
- It owns:
  - realtime socket updates
  - autosave
  - chat
  - markdown preview
  - export

## Shared UI

- `components/user-menu.jsx` contains the profile dropdown.
- `components/ui/button.jsx` is a shared button primitive.

## Server and Data

- `app/api/**/route.ts` contains API handlers.
- `lib/db.ts` defines the MongoDB connection and schemas.
- `lib/auth.ts` configures NextAuth.
- `lib/socket.ts` creates the browser socket client.
- `socket-server.js` is the standalone Socket.IO server.

## Why Some Files Are Still `.ts`

The React pages/components are now `.jsx` for simpler reading.
The API routes and database/auth utilities stay in `.ts` because they are server-side logic and do not need JSX syntax.
