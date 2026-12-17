# 🏥 HAMS Hospital Nepal — Tender & Bidding Management System

A full-stack web application for managing hospital product procurement tenders and vendor bidding.

---

## 📋 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| UI Icons | Heroicons |

---

## 🗂 Project Structure

```
hams-tender-system/
├── client/              # React frontend (Vite)
│   └── src/
│       ├── components/  # Reusable UI components
│       ├── context/     # AuthContext
│       ├── layouts/     # AdminLayout, VendorLayout
│       ├── pages/       # All page components
│       ├── services/    # Axios API service
│       └── utils/       # Helpers, formatters
│
├── server/              # Express backend
│   ├── config/          # DB connection
│   ├── controllers/     # Business logic
│   ├── middleware/       # Auth, error handler
│   ├── models/          # Mongoose models
│   ├── routes/          # API routes
│   ├── seed/            # Database seed script
│   └── utils/           # Notifications, audit logger
│
├── .env                 # Environment variables (root)
└── README.md
```

---

## ⚙️ Environment Variables

Create `.env` at project root (already created for you):

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/hams_tender_db
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> ⚠️ **IMPORTANT**: Change `JWT_SECRET` and all credentials before production use.

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js v18+
- MongoDB running locally (or provide Atlas URI in `.env`)

### 1. Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Setup Database

Make sure MongoDB is running, then seed the database:

```bash
cd server
npm run seed
```

### 3. Run the Application

**Terminal 1 — Backend:**
```bash
cd server
npm run dev
```
Server starts at: `http://localhost:5000`

**Terminal 2 — Frontend:**
```bash
cd client
npm run dev
```
Frontend starts at: `http://localhost:5173`

For the Codex in-app browser, use the embedded preview command instead:

```bash
cd client
npm run dev:embedded
```

Open `http://localhost:5174`. This mode disables React Fast Refresh and the HMR
websocket for embedded-browser compatibility. Refresh the page after code changes.
Use `npm run dev` for Fast Refresh in a regular browser. Both commands use the same
backend at `http://localhost:5000`.

---

## Reset Accounts

Tender publication emails every active, approved vendor individually with the tender
details, Nepal-time bidding deadline, and vendor portal link. Drafts do not send email.
Publication and email jobs are committed together; failed delivery stays queued for retry
by the email worker. Existing deployments must be redeployed to enable this behavior.
OTP verification, registration decisions, and tender emails all use the backend's
configured sender, independently of the admin's login email. Legacy queued messages
also use the current sender when delivered.

Registration OTP messages include a responsive HAMS blue/red HTML template,
the real verification code and 10-minute expiry, plus a plain-text alternative.
The public hospital logo is served at `/email/hams-logo.jpg` by the frontend and
referenced over HTTPS. OTP emails contain no logo attachment, avoiding Gmail's
attachment chip. No new environment variable is required.

Each successful new bid also queues a private email to active admin accounts and
any comma-separated `ADMIN_NOTIFICATION_EMAIL` recipients. Addresses are normalized
and deduplicated. The email includes the company/vendor, tender reference, Nepal-time
submission timestamp, and admin tender link; pricing and documents require admin login.
Bid and email jobs commit in one transaction, and SMTP failures retry through the
existing email worker. Rejected/duplicate submissions and bid edits do not send this
new-bid announcement. No additional SMTP environment variables are required.

Zoho backend environment variables (never add these to the frontend or commit passwords):

```env
SMTP_HOST=smtp.zoho.com
SMTP_PORT=465
SMTP_USER=procurement@hamsgroup.com.np
SMTP_PASS=
MAIL_FROM="HAMS Hospital Procurement <procurement@hamsgroup.com.np>"
MAIL_REPLY_TO=procurement@hamsgroup.com.np
```

Set `SMTP_PASS` privately to the Zoho App Password. Port 465 uses SSL/TLS with
SMTP authentication. Use the datacenter-specific host shown in the Zoho account.
Keep `CLIENT_URL=https://tender.hamsgroup.com.np` for correct email links.

Before deploying to production, run from `server/` with the intended SMTP environment:

```bash
npm run email:verify
npm run email:verify -- --to ghimireishan664@gmail.com
```

The first command verifies the TLS connection and SMTP authentication without sending.
The second verifies authentication, then sends one clearly labelled delivery test
through the same sender used by OTP and tender emails. It does not access the database,
create a real OTP/tender, or drain queued emails. Confirm actual mailbox receipt,
sender address, and SPF/DKIM/DMARC results before production deployment; SMTP acceptance
alone does not prove inbox delivery. In Vercel, set these variables on the backend
project only. Local `.env` changes do not change Vercel's environment.

If the App Password is stored only in Vercel, test a backend Preview deployment
before promoting to Production. Set the SMTP variables above in the Preview scope
and `EMAIL_TEST_RECIPIENT` to one authorized test recipient. After authenticating
as an admin against the Preview backend, POST `/api/auth/admin/email-preflight`
with `{ "sendTest": false }` to verify TLS/SMTP authentication, then
`{ "sendTest": true }` to send the delivery test. This admin-only endpoint returns
404 outside Vercel Preview, never returns SMTP credentials, and sends only to the
server-configured recipient. Preview startup does not drain the email queue.
Use a dedicated test database for other Preview workflows.

`npm run seed` updates the admin credentials and replaces vendor accounts/profiles,
tenders, bids, awards, and related notifications in one transaction.
It keeps audit logs and email history, and leaves one approved test vendor with no tenders.
MongoDB must support transactions (replica set or Atlas).

Set `SEED_ADMIN_PASSWORD` and `SEED_VENDOR_PASSWORD` in the root `.env` before running.
Quote environment values containing `#`. Passwords are hashed and never printed.

- Admin: `hamsadmin@gmail.com`
- Approved vendor: `ghimireishan664@gmail.com`

The vendor business details are test placeholders; update them before real procurement.

---

## 🔄 User Workflows

### Admin Workflow
1. Login at `/login` → Admin / Finance tab
2. Go to **Tender Management** → Create Tender
3. Fill tender details → Publish Tender
4. Go to **Vendor Management** → Review company information and documents. Check the independent finance verification before approving pending vendors.
5. After bidding deadline → View Bids for a tender
6. Compare bids → Award to selected vendor

### Finance Workflow

The main admin manages the separate finance login under **Finance user**
(`/admin/finance-user`). Create the account with a name, email and password;
existing finance login details and account status can be updated there. An empty
password on an existing account keeps the current password. The portal manages
one finance account, separate from the existing main admin.

Finance signs in using the **Admin / Finance** tab and opens **Payment reviews**
(`/finance/payments`). The finance user can view payment proof (PDF or image),
check **I have verified payment against hospital records**, and save an optional
remark (up to 2,000 characters). An unchecked review can be saved as awaiting
verification. The main admin sees the saved finance status, reviewer, review time
and remark, and can refresh the record to see the latest review.

Only finance can update payment verification. Only the main admin can review
company documents and approve or decline registration. Registrations with payment
proof require both finance verification and the main admin's company review
confirmation before approval. Admin decisions preserve the independent finance
record. Finance cannot access company documents, tender/bid management or vendor
profile updates. Payment reviews lock after approval or rejection; suspended
registrations can be reviewed before reactivation. Previously approved accounts
remain approved; legacy admin payment checks are not labelled as finance checks.

### Vendor Workflow
1. Register at `/vendor/register`
2. Wait for admin approval (email: hamsadmin@gmail.com)
3. Login once approved
4. Browse **Open Tenders**
5. View tender details → Submit Bid
6. Monitor bid status in **My Bids**
7. Check notifications for updates

---

## 📡 API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/admin/login` | Admin login |
| POST | `/api/auth/vendor/login` | Vendor login |
| POST | `/api/auth/vendor/register` | Vendor registration |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/vendors` | List vendors (admin) |
| PATCH | `/api/vendors/:id/status` | Update vendor status (admin) |
| GET | `/api/tenders` | List tenders |
| POST | `/api/tenders` | Create tender (admin) |
| PATCH | `/api/tenders/:id/publish` | Publish tender (admin) |
| PATCH | `/api/tenders/:id/close` | Close tender (admin) |
| POST | `/api/tenders/:id/bids` | Submit bid (vendor) |
| GET | `/api/tenders/:id/bids` | View bids (admin: all, vendor: own) |
| POST | `/api/tenders/:id/award` | Award tender (admin) |
| GET | `/api/notifications` | User notifications |
| GET | `/api/tenders/stats` | Admin dashboard stats |

---

## 🔒 Security Features

- JWT authentication with HTTP-only cookies
- Role-based access control (Admin / Vendor)
- Password hashing with bcryptjs (salt rounds: 12)
- Vendors cannot see competitors' bids
- Backend deadline enforcement for bidding
- Unapproved vendors cannot bid
- Input validation on both frontend and backend
- MongoDB injection protection via Mongoose

---

## 📊 Database Models

- **User** — Authentication, roles
- **VendorProfile** — Company & business details
- **Tender** — All tender/procurement details
- **Bid** — Vendor bids per tender
- **Award** — Winning bid records
- **Notification** — In-app notifications
- **AuditLog** — Procurement audit trail

---

## 🏗 Business Rules Implemented

1. Only approved vendors can bid
2. Vendors cannot see competitor bids
3. Vendors cannot bid after deadline (backend-enforced)
4. Admin can manually close bidding early
5. Once closed, bids cannot be edited
6. Admin manually selects winner
7. Only one award per tender allowed
8. Cancelled tenders cannot receive bids
9. One bid per vendor per tender (editing allowed while open)
10. All timestamps stored in UTC

---

*Built for HAMS Hospital Nepal Procurement Department*

# Omni-Trident-AI
