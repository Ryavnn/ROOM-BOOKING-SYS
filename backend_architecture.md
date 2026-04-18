# Backend Architecture — Room Booking System (RBS)

## 1. Overview

Backend is built using:

- Node.js
- Express.js
- MySQL
- REST API Architecture

Design Pattern:
→ Layered Architecture (Controller → Service → Repository)

---

## 2. Backend Folder Structure

src/
│
├── modules/
│   ├── auth/
│   ├── users/
│   ├── rooms/
│   ├── bookings/
│   ├── approvals/
│   ├── calendar/
│   ├── notifications/
│   ├── reports/
│   └── audit/
│
├── middleware/
├── config/
├── utils/
├── database/
└── app.js

---

## 3. Standard Module Structure

Each module MUST follow:

module/
│
├── controller.js
├── service.js
├── repository.js
├── routes.js
├── validation.js
└── model.js (optional)

---

## 4. MODULE BREAKDOWN (IMPLEMENTATION ORDER)

---

## 4.1 AUTH MODULE (START HERE)

### Responsibilities
- Login
- JWT generation
- Password hashing

### Endpoints
POST /auth/login
POST /auth/logout

### Key Logic
- bcrypt password compare
- JWT issuance
- session expiry

---

## 4.2 USER MODULE

### Responsibilities
- CRUD users
- Role assignment

### Endpoints
GET /users
POST /users
PUT /users/:id
DELETE /users/:id

---

## 4.3 ROOM MODULE

### Responsibilities
- Manage rooms
- Update availability status

### Endpoints
GET /rooms
POST /rooms
PUT /rooms/:id
DELETE /rooms/:id

---

## 4.4 BOOKING MODULE (CORE LOGIC)

### Responsibilities
- Create booking
- Prevent double booking

### Critical Logic

CHECK:
(start < existing_end) AND (end > existing_start)

If TRUE → reject booking

### Endpoints
POST /bookings
GET /bookings
DELETE /bookings/:id

---

## 4.5 APPROVAL MODULE

### Responsibilities
- Approve / Reject bookings

### Endpoints
PUT /bookings/:id/approve
PUT /bookings/:id/reject

### Logic
- Update status
- Trigger notification

---

## 4.6 CALENDAR MODULE

### Responsibilities
- Aggregate bookings
- Provide calendar data

### Endpoints
GET /calendar

---

## 4.7 NOTIFICATION MODULE

### Responsibilities
- Create notifications
- Send email (optional)

### Triggers
- Booking created
- Approved
- Rejected
- Cancelled

---

## 4.8 REPORTS MODULE

### Responsibilities
- Analytics
- Filtering
- Export (PDF/CSV)

### Endpoints
GET /reports

---

## 4.9 AUDIT MODULE

### Responsibilities
- Track all system actions

### Logged Actions
- Login
- Booking actions
- Admin actions

---

## 5. DATABASE DESIGN

### Tables

users
rooms
bookings
notifications
audit_logs

---

## 6. BUSINESS RULES (CRITICAL)

- No overlapping bookings
- Booking must be approved
- Only admins approve
- Users can only cancel their bookings

---

## 7. MIDDLEWARE

- authMiddleware (JWT verify)
- roleMiddleware (RBAC)
- validationMiddleware

---

## 8. ERROR HANDLING

- Central error handler
- Standard response format

{
  success: false,
  message: "",
  error: ""
}

---

## 9. LOGGING

- Console logs (dev)
- File logging (prod optional)

---

## 10. DEVELOPMENT STRATEGY (STRICT)

You MUST follow this:

STEP 1 → Build Auth Module  
STEP 2 → Build User Module  
STEP 3 → Build Room Module  
STEP 4 → Build Booking Module  
STEP 5 → Build Approval Module  
STEP 6 → Build Calendar Module  
STEP 7 → Build Notification Module  
STEP 8 → Build Reports Module  
STEP 9 → Build Audit Module  

NO skipping.

Each module must:
- Have working endpoints
- Be tested (Postman)
- Be integrated before next step

---

## 11. TESTING STRATEGY

- Unit tests (services)
- API tests (Postman)
- Edge cases:
  - Overlapping bookings
  - Unauthorized access

---

## 12. PERFORMANCE OPTIMIZATION

- Index DB fields
- Optimize queries
- Pagination on large datasets

---

## 13. SECURITY

- Hash passwords (bcrypt)
- JWT authentication
- Role checks
- Input sanitization

---

## 14. FUTURE EXTENSIONS

- Payment integration
- Multi-branch support
- Real-time WebSockets