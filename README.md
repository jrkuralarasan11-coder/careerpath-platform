# CareerPath starter

A bilingual (English/Tamil) career guidance and job platform starter using HTML, CSS, JavaScript, Node.js, Express and MySQL.

## Included in this first build

- Responsive bilingual landing page
- Student/job-seeker registration
- Login
- Password hashing with bcrypt
- JWT-based API authentication
- MySQL schema for profiles, skills, jobs, courses and application tracking
- Basic API health check

This is the foundation, not the complete production platform. Job listings, eligibility rules, skill-gap recommendations, admin tools, notifications, resume generation and Android app will be built in later stages.

## Requirements

- Node.js 20 or newer
- MySQL 8 or compatible
- VS Code (recommended)

## Setup on Windows

1. Extract the ZIP file.
2. Open the extracted `careerpath-starter` folder in VS Code.
3. Open a terminal in that folder and run:

   ```bash
   npm install
   ```

4. In MySQL Workbench, open and execute `database/schema.sql`.
5. Copy `.env.example` to a new file named `.env`.
6. Enter your MySQL password in `.env` and replace `JWT_SECRET` with a long random secret (at least 32 characters).
7. Start the website:

   ```bash
   npm start
   ```

8. Open `http://localhost:3000`.

## Test

- Visit `http://localhost:3000/api/health`. Expected: `{"status":"ok","database":"connected"}`
- Register a test account on the home page.
- Log out by closing the browser tab/session, or use the login tab to test login.

## Security notes before public launch

- Use HTTPS and a strong unique JWT secret.
- Add email verification, password reset, CSRF strategy if cookie sessions are adopted, and stronger account protections.
- Store tokens in secure, HttpOnly cookies for production rather than browser-accessible storage.
- Do not collect Aadhaar, bank details or unnecessary sensitive information.
- Job information must be verified against official employer/recruitment sources. Never promise automatic application submission; require user review and consent.
- Have a qualified developer review security, privacy, accessibility and legal requirements before launch.

## Main folders

- `public/` — website files
- `database/schema.sql` — MySQL database structure
- `server.js` — Express backend and authentication APIs
- `.env.example` — environment configuration template
