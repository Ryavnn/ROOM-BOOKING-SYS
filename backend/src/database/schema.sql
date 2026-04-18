-- ============================================================
-- Room Booking System — Database Schema
-- Run this against your MySQL database before starting the server
-- ============================================================

CREATE DATABASE IF NOT EXISTS room_booking_db;
USE room_booking_db;

-- ─────────────────────────────
-- USERS TABLE
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100)  NOT NULL,
  email      VARCHAR(150)  NOT NULL UNIQUE,
  password   VARCHAR(255)  NOT NULL,
  role       ENUM('admin', 'staff', 'user') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─────────────────────────────
-- ROOMS TABLE
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS rooms (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(150)  NOT NULL UNIQUE,
  capacity   INT           NOT NULL CHECK (capacity > 0),
  type       VARCHAR(100)  NOT NULL,
  -- Equipment stored as JSON for flexibility (e.g. ["projector", "whiteboard"])
  equipment  JSON,
  -- Status reflects GENERAL condition only, NOT real-time booking availability
  -- "booked" status is system-controlled exclusively by the Booking Module
  status     ENUM('available', 'booked', 'maintenance') NOT NULL DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─────────────────────────────
-- SEED: Admin User
-- Password: Admin@1234 (bcrypt hash — change in production)
-- ─────────────────────────────
INSERT IGNORE INTO users (name, email, password, role)
VALUES (
  'System Admin',
  'admin@rbs.com',
  '$2b$10$LJED9CC24pfk8Ny5hhOLd.34z7GiBUhz.QTbqOMVjxaof302aOFFe', -- password: Admin@1234
  'admin'
);

-- ─────────────────────────────
-- BOOKINGS TABLE
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  room_id        INT NOT NULL,
  start_datetime DATETIME NOT NULL,
  end_datetime   DATETIME NOT NULL,
  purpose        VARCHAR(500),
  attendees      INT NOT NULL CHECK (attendees > 0),
  -- Lifecycle: pending → approved | rejected; any → cancelled
  -- 'booked' is NOT a status here — room.status is separate and system-controlled
  status         ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
  -- Admin notes are added during the approval/rejection flow (Approval Module)
  admin_notes    TEXT,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,

  -- Enforce: start must come before end at DB level
  CONSTRAINT chk_booking_times CHECK (start_datetime < end_datetime)
);

-- Index for fast overlap query lookups
CREATE INDEX idx_bookings_room_time
  ON bookings (room_id, status, start_datetime, end_datetime);

-- ─────────────────────────────
-- NOTIFICATIONS TABLE
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  -- booking_id is nullable (some notifications may not relate to a specific booking)
  booking_id  INT,
  type        ENUM(
    'booking_created',
    'booking_approved',
    'booking_rejected',
    'booking_cancelled'
  ) NOT NULL,
  message     TEXT NOT NULL,
  read_status BOOLEAN NOT NULL DEFAULT FALSE,
  -- sent_at auto-set on insert; acts as the notification timestamp
  sent_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL
);

-- Index for fast per-user notification lookups
CREATE INDEX idx_notifications_user
  ON notifications (user_id, read_status, sent_at);

-- ─────────────────────────────
-- AUDIT LOGS TABLE
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  -- user_id is nullable: some events (e.g. public registration) may not have a user yet
  user_id     INT,
  action      VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),    -- 'booking' | 'room' | 'user'
  entity_id   INT,
  -- Stored as JSON string; parsed back to object by the repository layer
  metadata    TEXT,
  ip_address  VARCHAR(45),    -- supports both IPv4 and IPv6
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Indexes for all filter columns used by GET /audit-logs
CREATE INDEX idx_audit_user      ON audit_logs (user_id);
CREATE INDEX idx_audit_action    ON audit_logs (action);
CREATE INDEX idx_audit_entity    ON audit_logs (entity_type, entity_id);
CREATE INDEX idx_audit_created   ON audit_logs (created_at);
