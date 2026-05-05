# Form Builder

A full-stack dynamic form builder with a React frontend and an Express/PostgreSQL backend.

## Quick start

From the root folder:

```bash
npm install
npm run install:all
npm start
```

`npm start` now runs the whole project in one command:

- frontend: `http://localhost:3000`
- backend: `http://localhost:5000`

## Project structure

```text
form-builder-backend/
form-builder-frontend/
package.json
README.md
```

## Environment variables

The backend supports these optional environment variables:

```bash
PGHOST=localhost
PGPORT=5432
PGUSER=postgres
PGPASSWORD=postgres
PGDATABASE=postgres
FORM_BUILDER_DB=form_builder_2
PORT=5000
FRONTEND_ORIGIN=http://localhost:3000
```

The easiest local setup is to copy the example file:

```bash
cd form-builder-backend
copy .env.example .env
```

Then open `form-builder-backend/.env` and set `PGPASSWORD` to your real PostgreSQL password.

The frontend supports:

```bash
REACT_APP_API_URL=http://localhost:5000
```

## Commands

Run both apps:

```bash
npm start
```

Run only one side:

```bash
npm run backend
npm run frontend
```

## Features

- build dynamic forms with drag-and-drop field ordering
- support text, textarea, number, email, date, telephone, select, checkbox, radio, file, table, and section fields
- collect and review responses
- upload and preview files
- create, edit, and delete forms and responses

## Notes

- PostgreSQL must be running before the backend starts.
- The backend auto-creates the target database and missing tables.
- Uploaded files are served from `form-builder-backend/uploads`.
- If you get `password authentication failed for user "postgres"`, update `form-builder-backend/.env` with the correct `PGPASSWORD`.
