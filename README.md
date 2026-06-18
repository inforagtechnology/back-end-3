# Enquiry / Admission / Registration Backend

Express + MongoDB backend with JWT auth, role-based access (user / HR / admin / super-admin),
and email verification via Gmail SMTP.

## What was fixed from the original codebase

1. **Signup no longer fails (or creates a stuck account) if the verification email fails to send.**
   Previously, if `sendMail` threw, the catch block returned a 500 — but the user document had
   already been saved. That left an unverifiable, undeletable-by-the-user account blocking any
   future signup attempt with that email (`"User already exists"`), which is what looked like
   "can't register."
2. Added `POST /auth/resend-verification` so a user stuck unverified (from before this fix, or
   from any future mail hiccup) can request the email again instead of being stuck.
3. Switched `nodemailer` from the `service: "gmail"` shorthand to explicit
   `host: "smtp.gmail.com", port: 465, secure: true` — more reliable across cloud hosts — and
   added `transporter.verify()` on boot, so a bad `EMAIL_USER`/`EMAIL_PASS` shows up immediately
   in your Render logs at startup instead of only failing silently on the first real signup.
4. Wrote `config/db.js`, `controller/admissionController.js`, `controller/adminController.js`,
   and `controller/dashboardController.js` — these were `require()`'d by your routers but were
   not included in what you uploaded, so the server would have crashed on boot without them.
5. Added a `/health` endpoint, useful as a Render health-check / uptime-monitor target.

## Project structure

```
backend/
├── server.js
├── package.json
├── .env.example
├── config/
│   ├── db.js
│   └── nodemailer.js
├── routes/
│   ├── authRouter.js
│   ├── adminRoute.js
│   ├── admissionRouter.js
│   ├── enquiryRouter.js
│   ├── registrationRouter.js
│   └── dashboardRoute.js
├── controller/
│   ├── authcontroller.js
│   ├── adminController.js
│   ├── admissionController.js
│   ├── enquiryController.js
│   ├── registrationController.js
│   └── dashboardController.js
├── Models/
│   ├── User.js
│   ├── admissionModule.js
│   ├── enquiryModule.js
│   └── registrationModule.js
└── middlewares/
    └── authMiddleware.js
```

## Setup

```bash
npm install
cp .env.example .env
# fill in .env with real values, see below
npm run dev    # nodemon, for local development
npm start       # plain node, what Render will run
```

## Environment variables (set these in Render's dashboard, not just locally)

| Variable | Notes |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string. Local `mongodb://localhost` will NOT work on Render. |
| `JWT_SECRET` | Any long random string. |
| `PORT` | Render sets this automatically; the fallback of 5000 is only for local dev. |
| `CLIENT_URL` | Your frontend's deployed URL. Used in CORS and in password-reset email links. |
| `BACKEND_URL` | **Your Render backend URL** (e.g. `https://yourapp.onrender.com`). Used to build the email verification link — if this is wrong or still `localhost`, verification links sent in production will point users back to their own machine and 404. |
| `EMAIL_USER` | Full Gmail address. |
| `EMAIL_PASS` | A **Google App Password** (16 characters, no spaces), not your normal Gmail login password. Generate at https://myaccount.google.com/apppasswords — requires 2-Step Verification enabled on the Google account first. |

## Getting a Gmail App Password

1. Enable 2-Step Verification on the Gmail account if not already on.
2. Go to https://myaccount.google.com/apppasswords
3. Create an app password (name it anything, e.g. "render-backend").
4. Copy the 16-character password into `EMAIL_PASS` — no spaces.

## Deploying to Render

1. Push this to a GitHub repo (`.env` is gitignored — never commit it).
2. New → Web Service → connect the repo.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add every variable from the table above under the **Environment** tab.
6. Deploy, then immediately check **Logs**. On boot you should see:
   - `MongoDB connected: ...`
   - `Nodemailer SMTP connection verified successfully`

   If either of those doesn't print, or prints an error instead, that error message tells you
   exactly what's misconfigured (bad Mongo URI, bad SMTP credentials, etc.) before any user ever
   hits a real endpoint.

## If a previous broken signup attempt left a stuck account

Accounts created before this fix may exist as unverified with no way to resend their email.
Either:
- Call the new `POST /auth/resend-verification` with `{ "email": "..." }`, or
- Delete the stuck record directly in MongoDB Atlas (or via `mongosh`):
  ```js
  db.users.deleteMany({ isVerified: false, email: "the-stuck-email@example.com" })
  ```
  so the email can be used to sign up fresh.

## API overview

- `POST /auth/signup` — create account, sends verification email
- `POST /auth/resend-verification` — re-send verification email
- `GET /auth/verify/:token` — verify email from link
- `POST /auth/login`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /admin/create` — create admin/HR account (super-admin only)
- `POST /admission/admission_create`, `GET /admission/all`, etc.
- `POST /enquiry/Create_enquiry`, `GET /enquiry/all`, etc.
- `POST /registration/register`, `GET /registration/getall_registrations`, etc.
- `GET /dashboard/mydata`, `GET /dashboard/all`, `PUT /dashboard/:module/:id`, etc.
- `GET /health` — uptime/health check
