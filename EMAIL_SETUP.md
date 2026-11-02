# Vendor registration email setup

Registration now uses four steps: verified email/account, company details and documents, products, then NPR 5,000 payment with a JPG/PNG screenshot (up to 500 KB). The account remains pending until an administrator reviews the payment and documents.

## Gmail

1. Choose the hospital's sender Gmail account and enable Google 2-Step Verification.
2. Create an App Password: https://myaccount.google.com/apppasswords . If this is unavailable, check your Google account or Workspace administrator's restrictions.
3. Add the SMTP entries from `.env.example` to the root `.env`. Set `SMTP_USER` and `MAIL_FROM` to your sender address, and `SMTP_PASS` to the App Password. Keep these credentials out of Git and chat.
4. Optionally set `ADMIN_NOTIFICATION_EMAIL` to a procurement review inbox. Otherwise all active admin accounts receive registration emails at their stored addresses.
5. Restart the backend after changing `.env`.

Gmail SMTP does not require buying a separate email API plan, but Gmail sending limits apply. See [Google's sending limits](https://support.google.com/mail/answer/22839) and [App Password instructions](https://support.google.com/accounts/answer/185833). Consider a transactional email provider if registration volume exceeds those limits.

## Flow and review

- A six-digit email code expires after 10 minutes, allows five guesses, and can be resent after 60 seconds. Requests are limited by email and IP. OTP values are never returned by the API or logged. Email verification is valid for two hours and can be used for one registration only.
- Registration requires the verified-email proof, company documents, product categories, a payment method, and a payment screenshot. MongoDB Atlas (or a local replica set) is required for the atomic registration transaction. No seed/reset is needed.
- eSewa uses the supplied eSewa image; ConnectIPS uses the supplied Nabil CorporatePay image as requested; banking uses the supplied SBI/Fonepay image. These are QR displays, not payment gateway integrations. Confirm supported payment apps with the hospital.
- Vendor receives submission confirmation. Active admin accounts and the optional review inbox receive a link to the vendor detail page.
- Admin opens Vendor Management → vendor detail, reviews the protected payment screenshot and company documents, confirms payment against hospital records, then approves or declines with a reason.
- Approval email tells the vendor to log in with their original registration password. Decline email includes the reason. Passwords are never emailed.
- Existing vendor logins continue to work. Older registrations without payment records remain reviewable. Existing rejection behavior deletes company certificates and audit reports; payment evidence is retained for review history.

## Delivery and retries

Submission and decision emails are stored in MongoDB in the same transaction as the registration/status change. The backend attempts delivery immediately and retries failures every few minutes with backoff. `emailjobs` records have `sentAt`, `attempts` and `nextAttemptAt` for delivery checks. SMTP acceptance does not guarantee inbox placement; check spam too.

OTP sending fails clearly if SMTP is missing or unavailable. It never silently verifies the email. Automatic retries require the Node backend to remain running; on serverless hosting, run a scheduled worker that calls `flushEmailQueue` or use a persistent worker service.

## Validation

Run backend tests with `node --test server/utils/*.test.js server/controllers/*.test.js` and build the frontend with `npm run build --prefix client`. Tests use mocked mail/database operations and do not send email, alter existing vendors, or make payments. Complete a real inbox test with your own email after configuring Gmail.
