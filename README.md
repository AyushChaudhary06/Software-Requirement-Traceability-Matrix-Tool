# Software Requirement Traceability Matrix Tool

An advanced MERN stack project for managing software requirements, linking them to test cases, bugs, change requests, and releases, then generating a live requirement traceability matrix.

## Features

- JWT authentication with role-aware access control
- Signup onboarding with automatic first-project creation
- Forgot password flow with email OTP verification
- Project workspace with team members
- Project portfolio screen and active project switching
- Requirement management with versioning, status, priority, type, owner, and approval state
- Test case creation and management linked to requirements
- Bug reporting linked to requirements and failed tests
- Change request submission workflow
- Live traceability matrix with filters, coverage summaries, and risk status
- Risk scoring with drivers and recommended corrective actions
- Requirement impact analysis across tests, bugs, and change requests
- Audit trail for governance and project activity review
- Dashboard analytics for coverage, test status, bugs, and pending approvals
- CSV export for the RTM
- Seed data for quick demo

## Tech Stack

- React + Vite
- React Router
- Recharts
- Axios
- Node.js + Express
- MongoDB + Mongoose
- JWT + bcrypt

## Project Structure

```text
client/   React frontend
server/   Express API and MongoDB models
```

## Quick Start

1. Install dependencies:

```bash
npm run install:all
```

2. Create backend env file:

```bash
cp server/.env.example server/.env
```

3. Start MongoDB locally, then seed demo data:

```bash
npm run seed
```

4. Run both apps:

```bash
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:5001`

## Email OTP Setup

Forgot password works through `/api/auth/forgot-password`, `/api/auth/verify-reset-otp`, and `/api/auth/reset-password`.

Add SMTP values in `server/.env` to send OTP emails:

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM="TraceGrid <your_email@gmail.com>"
```

If SMTP is not configured during local development, the API prints the OTP in the terminal and also returns it as `devOtp`.

## Demo Login

- Email: `admin@rtm.local`
- Password: `Password123!`

You can also use the signup tab to create a new account. Signup creates a starter RTM project automatically so the new user can begin adding requirements immediately.

## Main Modules

- Auth
- Signup and onboarding
- Forgot password with OTP
- Project portfolio
- Dashboard
- Requirements
- Test Cases
- Bugs
- Change Requests
- Traceability Matrix
- Impact Analysis
- Audit Trail
