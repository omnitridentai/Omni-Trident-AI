# 🚀 HAMS Hospital Tender System — Setup & Run Guide

## ✅ Current Status

**The application is fully built and ready to run!**

- ✅ Backend server configured and tested
- ✅ Database seeded with demo data
- ✅ Frontend compiled successfully
- ✅ All API endpoints functional
- ✅ Authentication working
- ✅ **Form input focus issue FIXED** (see FORM_INPUT_FIX_SUMMARY.md)

---

## 🐛 Recent Bug Fixes

### Form Input Focus Issue (FIXED ✅)
**Problem:** All form inputs were losing focus after typing a single character.

**Solution:** Created `useForm` custom hook with stable event handlers using `useCallback`. Fixed in:
- Vendor Registration Form
- Admin Tender Creation Form  
- Vendor Bid Submission Form
- Vendor Profile Edit Form

**Details:** See `FORM_INPUT_FIX_SUMMARY.md` for technical explanation and implementation details.

---

## 🏃 Quick Start (Running Right Now)

### Backend Server
```bash
cd server
npm run dev
```
**Running at:** `http://localhost:5000/api`  
**Status:** ✅ Connected to MongoDB

### Frontend Client
```bash
cd client
npm run dev
```
**Running at:** `http://localhost:5173`  
**Status:** ✅ Vite dev server active

---

## 🔑 Demo Login Credentials

### Admin Account
```
URL:      http://localhost:5173/login
Email:    admin@hams.com.np
Password: Admin@123
```

### Approved Vendor Accounts
```
1. ABC Medical Suppliers
   Email:    abc.medical@gmail.com
   Password: Vendor@123
   Status:   APPROVED (can bid)

2. XYZ Medical Suppliers
   Email:    xyz.suppliers@gmail.com
   Password: Vendor@123
   Status:   APPROVED (can bid)

3. Health Nepal Enterprises
   Email:    health.nepal@gmail.com
   Password: Vendor@123
   Status:   APPROVED (can bid)
```

### Pending Vendor
```
Email:    nepalmed@gmail.com
Password: Vendor@123
Status:   PENDING (awaiting admin approval)
```

---

## 📊 Seeded Demo Data

### Tenders Created
1. **HAMS/2026/TP-001** — Supply of Surgical Gloves (OPEN)
2. **HAMS/2026/TP-002** — Procurement of Disposable Syringes (OPEN)
3. **HAMS/2026/TP-003** — Supply of IV Sets (OPEN)
4. **HAMS/2026/TP-004** — Supply of N95 Face Masks (CLOSED)
5. **HAMS/2026/TP-005** — Procurement of Surgical Gowns (DRAFT)

### Test Workflow
1. Login as **admin@hams.com.np**
2. View Dashboard → See statistics
3. Go to Tender Management → View all tenders
4. Go to Vendor Management → Approve pending vendor
5. Logout → Login as **abc.medical@gmail.com**
6. Browse Tenders → Open tender detail
7. Submit a bid with pricing
8. Logout → Login as **xyz.suppliers@gmail.com**
9. Submit another bid for same tender
10. Logout → Login as admin again
11. View tender bids → Compare prices
12. Award tender to winning vendor
13. Vendors receive notifications of result

---

## 🗂 Project Structure

```
hams-tender-system/
├── client/                    # React Frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── common/        # StatusBadge, Modal, LoadingSpinner, etc.
│   │   │   ├── admin/         # Admin-specific components
│   │   │   └── vendor/        # Vendor-specific components
│   │   ├── layouts/           # AdminLayout, VendorLayout
│   │   ├── pages/
│   │   │   ├── admin/         # Admin pages (Dashboard, TenderManagement, etc.)
│   │   │   ├── vendor/        # Vendor pages (Dashboard, VendorTenders, etc.)
│   │   │   └── auth/          # LoginPage, RegisterPage
│   │   ├── context/           # AuthContext (global state)
│   │   ├── services/          # API client (axios)
│   │   ├── utils/             # Helper functions (formatters, constants)
│   │   └── App.jsx            # Routes & Protected routes
│   ├── .env                   # Frontend environment variables
│   └── package.json
│
├── server/                    # Express Backend
│   ├── config/                # Database connection
│   ├── controllers/           # Business logic
│   │   ├── authController.js
│   │   ├── tenderController.js
│   │   ├── bidController.js
│   │   ├── vendorController.js
│   │   ├── awardController.js
│   │   └── notificationController.js
│   ├── models/                # Mongoose schemas
│   │   ├── User.js
│   │   ├── VendorProfile.js
│   │   ├── Tender.js
│   │   ├── Bid.js
│   │   ├── Award.js
│   │   ├── Notification.js
│   │   └── AuditLog.js
│   ├── routes/                # API routes
│   ├── middleware/            # Auth, error handling, validation
│   ├── utils/                 # Notification service, audit logger
│   ├── seed/                  # Database seeder
│   └── server.js              # Entry point
│
├── .env                       # Environment variables
├── README.md                  # Main documentation
└── package.json               # Root scripts
```

---

## 🔐 Security Features Implemented

- ✅ JWT authentication (7-day expiry)
- ✅ HTTP-only cookies
- ✅ Password hashing (bcrypt, 12 salt rounds)
- ✅ Role-based access control (Admin / Vendor)
- ✅ Backend route protection
- ✅ Vendors cannot see competitor bids
- ✅ Deadline enforcement on backend
- ✅ Unapproved vendors blocked from bidding
- ✅ Input validation (frontend + backend)
- ✅ Audit trail for all critical actions

---

## 🎯 Key Features Implemented

### Admin Features
- ✅ Dashboard with real-time statistics
- ✅ Create and publish tenders
- ✅ Manage tender lifecycle (draft → publish → close → award)
- ✅ Approve/reject/suspend vendors
- ✅ View and compare all bids for a tender
- ✅ Award tender to winning vendor
- ✅ View award history
- ✅ In-app notifications
- ✅ Audit log tracking

### Vendor Features
- ✅ Company registration with approval workflow
- ✅ Browse available tenders
- ✅ Real-time countdown timer for bidding deadline
- ✅ Submit competitive bids
- ✅ Edit bids while tender is open
- ✅ View own bid history
- ✅ Win/loss notifications
- ✅ Profile management
- ✅ In-app notifications

### Business Rules Enforced
- ✅ Only approved vendors can bid
- ✅ Vendors cannot see competitors' bids
- ✅ No bidding after deadline (backend enforced)
- ✅ Admin manually closes bidding or auto-close on deadline
- ✅ No bid editing after tender closes
- ✅ Admin manually selects winner
- ✅ One award per tender
- ✅ Cancelled tenders don't accept bids
- ✅ One bid per vendor per tender

---

## 🛠 Re-seeding Database

If you need to reset the database:

```bash
cd server
npm run seed
```

This will:
1. Clear all existing data
2. Create fresh admin account
3. Create 4 vendor accounts (3 approved, 1 pending)
4. Create 5 sample tenders

---

## 🌐 API Endpoints Summary

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/admin/login` | Public | Admin login |
| POST | `/api/auth/vendor/login` | Public | Vendor login |
| POST | `/api/auth/vendor/register` | Public | Vendor registration |
| GET | `/api/auth/me` | Protected | Get current user |
| GET | `/api/vendors` | Admin | List all vendors |
| PATCH | `/api/vendors/:id/status` | Admin | Approve/reject vendor |
| GET | `/api/tenders` | Protected | List tenders |
| POST | `/api/tenders` | Admin | Create tender |
| PATCH | `/api/tenders/:id/publish` | Admin | Publish tender |
| PATCH | `/api/tenders/:id/close` | Admin | Close tender |
| POST | `/api/tenders/:id/bids` | Vendor | Submit bid |
| GET | `/api/tenders/:id/bids` | Protected | View bids |
| POST | `/api/tenders/:id/award` | Admin | Award tender |
| GET | `/api/awards` | Admin | List all awards |
| GET | `/api/notifications` | Protected | User notifications |
| GET | `/api/tenders/stats` | Admin | Dashboard statistics |

---

## 📱 Pages Implemented

### Public
- `/login` — Login page (tabs for Admin/Vendor)
- `/vendor/register` — Multi-step vendor registration

### Admin Routes
- `/admin/dashboard` — Statistics & quick actions
- `/admin/tenders` — List all tenders (with filters)
- `/admin/tenders/create` — Create new tender
- `/admin/tenders/:id` — Tender detail & bid comparison
- `/admin/vendors` — List all vendors (with filters)
- `/admin/vendors/:id` — Vendor profile detail
- `/admin/awards` — Award history
- `/admin/notifications` — Notifications

### Vendor Routes
- `/vendor/dashboard` — Statistics & open tenders
- `/vendor/tenders` — Browse available tenders
- `/vendor/tenders/:id` — Tender detail & bid submission
- `/vendor/bids` — My bid history
- `/vendor/profile` — Edit company profile
- `/vendor/notifications` — Notifications

---

## ⚠️ Important Notes

### Before Production
1. **Change all default passwords immediately**
2. **Update JWT_SECRET in `.env`**
3. **Use a production MongoDB instance (not localhost)**
4. **Set NODE_ENV=production**
5. **Enable HTTPS**
6. **Implement file upload for vendor documents**
7. **Add email notifications (currently in-app only)**
8. **Implement proper logging and monitoring**

### Known Limitations
- Document upload is placeholder (URLs stored, no actual file handling)
- Email/SMS notifications not implemented (in-app only)
- No admin user management interface
- No forgot password functionality
- Single admin account (no admin registration)

---

## 🎨 UI/UX Details

- Clean, professional hospital procurement design
- Tailwind CSS for styling
- Heroicons for consistent iconography
- Responsive layout (desktop, tablet, mobile)
- Live countdown timers for bidding deadlines
- Real-time notifications dropdown
- Status badges with color coding
- Confirmation dialogs for destructive actions
- Loading states and empty states
- Toast notifications for user feedback

---

## 🧪 Testing the Application

1. **Admin Login Test**
   - Go to http://localhost:5173/login
   - Click "Admin Login" tab
   - Login with admin credentials
   - Verify dashboard loads with statistics

2. **Vendor Registration Test**
   - Click "Register your company"
   - Complete 3-step registration form
   - Verify "pending approval" message

3. **Tender Creation Test**
   - Login as admin
   - Go to "Tenders" → "Create Tender"
   - Fill tender form
   - Click "Publish Tender"
   - Verify tender appears in list

4. **Bid Submission Test**
   - Login as approved vendor
   - Browse tenders
   - Open an OPEN tender
   - Click "Submit Bid"
   - Fill bid form with pricing
   - Submit and verify success

5. **Bid Comparison Test**
   - Login as admin
   - Open tender with bids
   - Click "Bids" tab
   - Verify all bids shown in comparison table
   - Click "Award" on a bid
   - Confirm award

6. **Notification Test**
   - Check bell icon for unread notifications
   - Verify notifications appear after actions

---

## 📧 Support

For issues or questions:
- Check the main README.md
- Review the code documentation
- Check MongoDB connection if database errors occur

---

**Status: ✅ FULLY FUNCTIONAL — Ready for development & testing**

Both servers are currently running and ready to use at:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000/api

