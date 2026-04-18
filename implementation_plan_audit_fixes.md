# Implementation Plan — RBS Compliance Fixes

This plan addresses the functional gaps identified in the project audit to bring the Room Booking System (RBS) into 100% compliance with PRD v1.0.

## User Review Required

> [!IMPORTANT]
> **FR-21 (Exports)**: We will implement **CSV Export** first as it is the most reliable for cross-platform data handling. PDF export requires additional server-side libraries (like Puppeteer or PDFKit) which might increase bundle size; confirm if PDF is strictly required for this phase.
> [!NOTE]
> **FR-07 (Room Status)**: Instead of a heavy background job, we will implement a "Smart Status" getter in the `RoomService` that dynamically updates the `status` column when rooms are queried, ensuring real-time accuracy without overhead.

## Proposed Changes

### 📊 Reports & Exports (FR-21)

#### [MODIFY] [backend/src/modules/reports/report.controller.js](file:///c:/Users/ryani/Desktop/AI_DEV_WORKSPACE/Projects/ROOM-BOOKING-SYS/backend/src/modules/reports/report.controller.js)
- Add `exportCSV` endpoint that aggregates booking data and streams it as a CSV file.

#### [MODIFY] [frontend/src/pages/admin/Reports.jsx](file:///c:/Users/ryani/Desktop/AI_DEV_WORKSPACE/Projects/ROOM-BOOKING-SYS/frontend/src/pages/admin/Reports.jsx)
- Connect the "Export Data" button to a functional download handler using the new backend endpoint.

---

### 🚪 Room Reality Sync (FR-07)

#### [MODIFY] [backend/src/modules/rooms/room.service.js](file:///c:/Users/ryani/Desktop/AI_DEV_WORKSPACE/Projects/ROOM-BOOKING-SYS/backend/src/modules/rooms/room.service.js)
- Implement `syncRoomStatuses()` helper that checks for active approved bookings and flips room status to `booked` if a session is currently in progress.
- Call this sync during `getAllRooms` and `getRoomById`.

---

### 🕵️ Audit Forensic Standardization

#### [MODIFY] [backend/src/modules/rooms/room.controller.js](file:///c:/Users/ryani/Desktop/AI_DEV_WORKSPACE/Projects/ROOM-BOOKING-SYS/backend/src/modules/rooms/room.controller.js)
- Pass `req.ip` and `req.user.user_id` to `roomService` methods to ensure full traceability.

#### [MODIFY] [backend/src/modules/bookings/booking.controller.js](file:///c:/Users/ryani/Desktop/AI_DEV_WORKSPACE/Projects/ROOM-BOOKING-SYS/backend/src/modules/bookings/booking.controller.js)
- Standardize audit logging context for mapping actor identities.

---

## Verification Plan

### Automated Tests
- `curl -X GET /api/reports/export -o test.csv` to verify CSV integrity.
- Create a booking starting *now*, then call `/api/rooms` to verify the status has auto-flipped to `booked`.

### Manual Verification
- Visual check of the Audit Logs page to see IP addresses appearing for Room and Booking changes.
- Click "Export Data" in the Reports dashboard and verify the file contains correct reservation summaries.
