# Dynamic Form Builder

A full-stack web application for creating, publishing, and managing custom forms with dynamic field types, response tracking, and file uploads. This project was built to demonstrate practical product engineering across frontend experience, backend API design, relational data modeling, and end-to-end form workflows.

## Why This Project Stands Out

This application goes beyond a static CRUD demo. It supports a configurable form-building workflow where users can:

- create forms with drag-and-drop field ordering
- define multiple field types including text, textarea, number, email, date, telephone, dropdown, checkbox, radio, file upload, section, and table inputs
- configure validation rules such as required fields, numeric ranges, date limits, default values, and custom email patterns
- preview forms before publishing
- submit live responses, including file attachments
- review, inspect, and delete stored responses

## Tech Stack

- Frontend: React 19, React Router, Material UI
- Interaction layer: `@dnd-kit` for drag-and-drop form reordering
- Backend: Node.js, Express 5
- Database: PostgreSQL
- File handling: Multer
- API communication: Axios

## Architecture Overview

The project is split into two applications:

- `form-builder-frontend/`: React client for form creation, editing, previewing, and response review
- `form-builder-backend/`: Express API with PostgreSQL persistence and file upload handling

The backend is responsible for:

- storing form definitions and field metadata
- persisting form submissions and response data
- handling multipart file uploads
- serving uploaded files
- initializing the target PostgreSQL database and tables

## Key Features

### Dynamic Form Creation

Users can assemble forms interactively and reorder fields with drag and drop. Each field can carry its own metadata such as labels, placeholders, required rules, defaults, and validation settings.

### Advanced Field Support

The builder supports both standard inputs and more structured components such as:

- dropdowns, checkboxes, and radio groups with configurable options
- file upload fields with type restrictions
- section blocks for organizing long forms
- table fields with configurable columns, row labels, defaults, and mixed input types

### Validation and Data Quality

The application includes client-side and server-side validation for common form rules, including:

- required fields
- numeric minimum and maximum values
- date range constraints
- option validation for selection-based fields
- custom regex support for email fields

### Response Management

Submitted data is stored in PostgreSQL and can be reviewed through dedicated response views. This makes the project useful not only for form creation, but also for response administration.

## Local Setup

### Prerequisites

- Node.js and npm
- PostgreSQL running locally

### Installation

From the project root:

```bash
npm install
npm run install:all
```

### Environment Variables

Create the backend environment file:

```bash
cd form-builder-backend
copy .env.example .env
```

Update `form-builder-backend/.env` with your local PostgreSQL credentials. Supported backend variables:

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

Optional frontend variable:

```bash
REACT_APP_API_URL=http://localhost:5000
```

### Run the App

From the root folder:

```bash
npm start
```

This starts both applications together:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`

To run each side separately:

```bash
npm run frontend
npm run backend
```

## Project Structure

```text
form-builder-backend/
form-builder-frontend/
package.json
README.md
```

## Engineering Highlights

- Built a reusable form-definition model that supports multiple field types and flexible metadata.
- Implemented drag-and-drop field reordering in the form builder UI.
- Added multipart file upload support with server-side file type filtering and preview handling.
- Designed the response flow to store both form structure and submitted values in PostgreSQL.
- Created an end-to-end experience covering authoring, preview, submission, and response review.

## Notes

- PostgreSQL must be running before the backend starts.
- The backend creates the target database and required tables during startup.
- Uploaded files are served from `form-builder-backend/uploads`.
- If PostgreSQL authentication fails, update `PGPASSWORD` in `form-builder-backend/.env`.
