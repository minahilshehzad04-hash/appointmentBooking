# MediBook — User Manual

**MediBook** is a web-based medical appointment booking system built with a **Laravel** REST API backend and a **Next.js** frontend. It supports three user roles: **Patient**, **Doctor**, and **Admin**.


## 1. Getting Started (Running Locally)

1. **Backend (Laravel API)** — from `appointmentBook/`:
   - Configure `.env` (including `ADMIN_EMAIL` and `ADMIN_PASSWORD` for the seeded admin account).
   - Run migrations and seed the admin user:
     ```bash
     php artisan migrate --seed
     ```
   - Start the API server (`http://localhost:8000`):
     ```bash
     php artisan serve
     ```
2. **Frontend (Next.js App)** — from `appointmentBook/frontend/`:
   - Install dependencies and start the dev server (`http://localhost:3000`):
     ```bash
     npm install
     npm run dev
     ```

## 2. Registration & Login

- **Register (`/register`)**: Select your role (**Patient** or **Doctor**), then enter your Full Name, Email, Pakistani Phone Number (`03XXXXXXXXX`), and Password (minimum 8 characters + confirmation).
  - *Note:* **Admin** accounts cannot be registered publicly; they are created via the database seeder.
- **Sign In (`/login`)**: Enter your email and password. You are automatically directed to your role's workspace:
  - **Patient** → Patient Dashboard (`/patient/dashboard`)
  - **Approved Doctor** → Doctor Dashboard (`/doctor/dashboard`)
  - **Pending/Unapproved Doctor** → Doctor Profile (`/doctor/profile`) to complete credentials for admin review
  - **Admin** → Admin Dashboard (`/admin/dashboard`)


## 3. Role Guides

### A. Patient Guide
- **Dashboard (`/patient/dashboard`)**: Quick overview of your appointments and activity.
- **Find Doctors (`/patient/doctors`)**: Browse approved doctors, search by name or specialty, and filter by specialization. Click a doctor to view their details and open time slots.
- **Book an Appointment (`/patient/book-appointment`)**: Select an available future time slot on a doctor's profile, optionally enter a reason for your visit, and submit. New bookings start as **Pending**.
- **My Appointments (`/patient/appointments`)**: Track appointment statuses (`pending`, `accepted`, `rejected`, `cancelled`). You can **cancel** a `pending` appointment, which frees the time slot for others.
- **Notifications (`/patient/notifications`)**: Receive updates when requests are sent, accepted, or rejected; mark individual or all notifications as read.
- **Profile (`/patient/profile`)**: Update your name and phone number.

### B. Doctor Guide
- **Complete Profile (`/doctor/profile`)**: After registering, fill in your **Qualification**, **Specialization**, **License Number**, **Experience (years)**, **Consultation Fee**, and optional Clinic Address and Bio. An Admin must approve your profile before scheduling unlocks.
- **Manage Availability (`/doctor/availability`)**: *(Approved doctors only)* Create non-overlapping future time slots by choosing a date, start time, and end time. Only unbooked (`available`) slots can be deleted.
- **Manage Appointments (`/doctor/appointments`)**: *(Approved doctors only)* Review incoming `pending` requests and **Accept** or **Reject** them. Rejecting automatically releases the slot back to `available` and notifies the patient.
- **Notifications (`/doctor/notifications`)**: Stay updated on new bookings and status changes.

### C. Admin Guide
- **Dashboard (`/admin/dashboard`)**: View system totals (patients, total/pending/approved doctors, and appointment counts by status).
- **Doctors (`/admin/doctors`)**:
  - View all doctors or filter by approval status.
  - **Approve** or **Reject** pending doctors (doctors must complete their professional profile before approval).
  - Create new doctor accounts directly and add availability slots for approved doctors.
- **Patients (`/admin/patients`)**: View registered patients and create new patient accounts.
- **Appointments (`/admin/appointments`)**: View all appointments (filterable by status) and **Accept** or **Reject** `pending` appointments (notifies both patient and doctor).
- **Notifications (`/admin/notifications`)**: View and manage system notifications.


## 4. Appointment Status Summary

| Status | Meaning | Time Slot State |
| :--- | :--- | :--- |
| **Pending** | Booked by patient; awaiting doctor or admin action (patient may cancel) | `booked` |
| **Accepted** | Confirmed by doctor or admin | `booked` |
| **Rejected** | Declined by doctor or admin | `available` (released) |
| **Cancelled** | Cancelled by patient while pending | `available` (released) |
