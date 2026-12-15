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
For announcements from `hamsadmin@gmail.com`, set the backend's `SMTP_USER` to that
address, `SMTP_PASS` to its Google App Password, and `MAIL_FROM` to
`HAMS Hospital Procurement <hamsadmin@gmail.com>` (or authorize that sender with the
SMTP provider). The normal admin login password is not an SMTP App Password.
Keep `CLIENT_URL=https://tender.hamsgroup.com.np` for correct email links.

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
1. Login at `/login` → Admin tab
2. Go to **Tender Management** → Create Tender
3. Fill tender details → Publish Tender
4. Go to **Vendor Management** → Approve pending vendors
5. After bidding deadline → View Bids for a tender
6. Compare bids → Award to selected vendor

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
