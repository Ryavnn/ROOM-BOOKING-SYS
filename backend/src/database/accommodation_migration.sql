-- ============================================================
-- Accommodation Module — Migration Script
-- Run against room_booking_db AFTER the base schema.sql
-- ============================================================

USE room_booking_db;

-- ─────────────────────────────
-- Step 1: Add 'guest' role to existing users table
-- ─────────────────────────────
ALTER TABLE users
  MODIFY COLUMN role ENUM('admin', 'staff', 'user', 'guest') NOT NULL DEFAULT 'user';

-- ─────────────────────────────
-- ACCOMMODATION ROOMS TABLE
-- Separate from the meeting rooms. These are hotel-style overnight rooms.
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS accommodation_rooms (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  room_number     VARCHAR(20)   NOT NULL UNIQUE,
  room_type       ENUM('single', 'double', 'suite', 'deluxe', 'family') NOT NULL DEFAULT 'single',
  floor           INT           NOT NULL DEFAULT 1,
  price_per_night DECIMAL(10,2) NOT NULL CHECK (price_per_night >= 0),
  capacity        INT           NOT NULL DEFAULT 1 CHECK (capacity > 0),
  description     TEXT,
  -- Amenities stored as JSON (e.g. ["WiFi","AC","TV","Mini-bar"])
  features        JSON,
  -- 'available' | 'occupied' | 'maintenance'
  status          ENUM('available', 'occupied', 'maintenance') NOT NULL DEFAULT 'available',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─────────────────────────────
-- AMENITIES CATALOG TABLE
-- Things guests can book (gym session, spa, pool, laundry, etc.)
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS accommodation_amenities (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(150)  NOT NULL UNIQUE,
  description TEXT,
  price       DECIMAL(10,2) NOT NULL DEFAULT 0.00 CHECK (price >= 0),
  unit        VARCHAR(50)   NOT NULL DEFAULT 'per session',  -- e.g. "per session", "per hour"
  is_active   BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─────────────────────────────
-- STAYS TABLE
-- Admin-created check-in record. Links a guest user to a room + dates.
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS stays (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  guest_id          INT           NOT NULL,
  room_id           INT           NOT NULL,
  -- Admin who performed the check-in
  checked_in_by     INT           NOT NULL,
  check_in_date     DATE          NOT NULL,
  check_out_date    DATE          NOT NULL,
  -- Actual departure (set at checkout); nullable until then
  actual_checkout   DATETIME,
  nights            INT           NOT NULL CHECK (nights > 0),
  room_rate         DECIMAL(10,2) NOT NULL,  -- snapshot of price at time of check-in
  -- 'active' | 'checked_out' | 'cancelled'
  status            ENUM('active', 'checked_out', 'cancelled') NOT NULL DEFAULT 'active',
  notes             TEXT,
  created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (guest_id)      REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (room_id)       REFERENCES accommodation_rooms(id) ON DELETE RESTRICT,
  FOREIGN KEY (checked_in_by) REFERENCES users(id) ON DELETE RESTRICT,

  CONSTRAINT chk_stay_dates CHECK (check_out_date > check_in_date)
);

-- Index for fast per-guest and per-room lookups
CREATE INDEX idx_stays_guest  ON stays (guest_id, status);
CREATE INDEX idx_stays_room   ON stays (room_id, status);

-- ─────────────────────────────
-- STAY BILLS TABLE
-- Auto-generated at check-in. Updated as amenities are booked.
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS stay_bills (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  stay_id          INT           NOT NULL UNIQUE,  -- one bill per stay
  guest_id         INT           NOT NULL,
  room_charges     DECIMAL(10,2) NOT NULL DEFAULT 0.00,  -- nights × rate
  amenity_charges  DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total_amount     DECIMAL(10,2) GENERATED ALWAYS AS (room_charges + amenity_charges) STORED,
  -- 'open' while stay is active; 'settled' after checkout
  status           ENUM('open', 'settled', 'waived') NOT NULL DEFAULT 'open',
  settled_at       DATETIME,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (stay_id)  REFERENCES stays(id) ON DELETE CASCADE,
  FOREIGN KEY (guest_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- ─────────────────────────────
-- AMENITY BOOKINGS TABLE
-- Guest self-serve. Each booking adds to the stay's amenity_charges.
-- ─────────────────────────────
CREATE TABLE IF NOT EXISTS amenity_bookings (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  stay_id      INT           NOT NULL,
  guest_id     INT           NOT NULL,
  amenity_id   INT           NOT NULL,
  quantity     INT           NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price   DECIMAL(10,2) NOT NULL,  -- snapshot of amenity price
  total_price  DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  booked_for   DATETIME,                -- scheduled date/time for the amenity
  notes        TEXT,
  status       ENUM('pending', 'confirmed', 'cancelled') NOT NULL DEFAULT 'pending',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (stay_id)    REFERENCES stays(id) ON DELETE CASCADE,
  FOREIGN KEY (guest_id)   REFERENCES users(id) ON DELETE RESTRICT,
  FOREIGN KEY (amenity_id) REFERENCES accommodation_amenities(id) ON DELETE RESTRICT
);

-- ─────────────────────────────
-- SEED: Default amenities catalog
-- ─────────────────────────────
INSERT IGNORE INTO accommodation_amenities (name, description, price, unit) VALUES
  ('Swimming Pool',   'Access to the outdoor swimming pool',         500.00, 'per session'),
  ('Gym Session',     'Full access to the fitness center',           350.00, 'per session'),
  ('Spa Treatment',   'Relaxing full-body spa treatment',           1500.00, 'per session'),
  ('Laundry Service', 'Full wash, dry and fold service',            300.00, 'per kg'),
  ('Airport Shuttle', 'Pickup or drop-off at the airport',         2000.00, 'per trip'),
  ('Room Service',    'In-room dining from the restaurant menu',     200.00, 'per order'),
  ('Conference Room', 'Access to fully-equipped conference room',   1000.00, 'per hour');
