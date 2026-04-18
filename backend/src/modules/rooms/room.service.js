import roomRepository from './room.repository.js';
import bookingRepository from '../bookings/booking.repository.js';
import logAuditEvent from '../../utils/logAuditEvent.js';

class RoomService {

  /**
   * Deserialize equipment from JSON string → array for API responses
   */
  _parseEquipment(room) {
    if (!room) return null;
    try {
      room.equipment = typeof room.equipment === 'string'
        ? JSON.parse(room.equipment)
        : room.equipment;
    } catch {
      // If parsing fails, wrap raw value in array to ensure consistent output
      room.equipment = room.equipment ? [room.equipment] : [];
    }
    return room;
  }

  /**
   * Serialize equipment from array → JSON string for DB storage
   */
  _serializeEquipment(equipment = []) {
    return JSON.stringify(Array.isArray(equipment) ? equipment : [equipment]);
  }

  /**
   * Implementation of FR-07: Automated Room Status Synchronization
   * Dynamically flips room status between 'available' and 'booked'
   * based on currently active approved reservations.
   */
  async syncRoomStatuses() {
    // 1. Get all rooms that are NOT in maintenance (we don't touch maintenance rooms)
    const allRooms = await roomRepository.findAll();
    const roomsToSync = allRooms.filter(r => r.status !== 'maintenance');

    // 2. Get all currently active approved bookings
    const activeBookings = await bookingRepository.findActiveBookings();
    const occupiedRoomIds = new Set(activeBookings.map(b => b.room_id));

    // 3. Update each room based on occupancy
    for (const room of roomsToSync) {
      const shouldBeBooked = occupiedRoomIds.has(room.id);
      const currentStatus  = room.status;

      if (shouldBeBooked && currentStatus === 'available') {
        await roomRepository.update(room.id, { status: 'booked' });
      } else if (!shouldBeBooked && currentStatus === 'booked') {
        await roomRepository.update(room.id, { status: 'available' });
      }
    }
  }

  async getAllRooms(filters) {
    // Ensure statuses are fresh before returning list
    await this.syncRoomStatuses();
    
    const rooms = await roomRepository.findAll(filters);
    // Parse equipment for each room before returning
    return rooms.map(r => this._parseEquipment(r));
  }

  async getRoomById(id) {
    // Ensure status is fresh for the specific room check
    await this.syncRoomStatuses();
    
    const room = await roomRepository.findById(id);
    if (!room) {
      const error = new Error('Room not found');
      error.statusCode = 404;
      throw error;
    }
    return this._parseEquipment(room);
  }

  /**
   * IMPORTANT DESIGN NOTE:
   * The /available endpoint is a placeholder for the Booking Module.
   * It currently returns all non-maintenance rooms.
   * Real logic will be: rooms with NO overlapping confirmed bookings in the requested time slot.
   */
  async getAvailableRooms(queryParams) {
    const filters = {
      status: 'available', // exclude maintenance rooms
      ...(queryParams.capacity && { capacity: queryParams.capacity }),
      ...(queryParams.type && { type: queryParams.type })
    };

    const rooms = await roomRepository.findAll(filters);
    return rooms.map(r => this._parseEquipment(r));
  }

  async createRoom(roomData, auditContext = {}) {
    // 1. Enforce unique room name
    const existing = await roomRepository.findByName(roomData.name);
    if (existing) {
      const error = new Error(`A room named "${roomData.name}" already exists`);
      error.statusCode = 409;
      throw error;
    }

    // 2. Serialize equipment array into JSON for DB storage
    const payload = {
      ...roomData,
      equipment: this._serializeEquipment(roomData.equipment)
    };

    // 3. Persist and return full room object
    const newId = await roomRepository.create(payload);
    const newRoom = await this.getRoomById(newId);

    logAuditEvent({
      action:     'room_created',
      entityType: 'room',
      entityId:   newId,
      metadata:   { name: roomData.name, capacity: roomData.capacity, type: roomData.type },
      userId:     auditContext.userId,
      ipAddress:  auditContext.ipAddress
    });

    return newRoom;
  }

  async updateRoom(id, updateData, auditContext = {}) {
    // 1. Verify the room exists
    const room = await roomRepository.findById(id);
    if (!room) {
      const error = new Error('Room not found');
      error.statusCode = 404;
      throw error;
    }

    // 2. If name is being changed, check uniqueness (but allow same name for same room)
    if (updateData.name && updateData.name !== room.name) {
      const nameConflict = await roomRepository.findByName(updateData.name);
      if (nameConflict) {
        const error = new Error(`A room named "${updateData.name}" already exists`);
        error.statusCode = 409;
        throw error;
      }
    }

    // 3. Serialize equipment if it's being updated
    const payload = { ...updateData };
    if (updateData.equipment !== undefined) {
      payload.equipment = this._serializeEquipment(updateData.equipment);
    }

    // 4. Persist changes and return fresh state
    await roomRepository.update(id, payload);
    const updatedRoom = await this.getRoomById(id);

    logAuditEvent({
      action:     'room_updated',
      entityType: 'room',
      entityId:   parseInt(id),
      metadata:   { changes: updateData },
      userId:     auditContext.userId,
      ipAddress:  auditContext.ipAddress
    });

    return updatedRoom;
  }

  async deleteRoom(id, auditContext = {}) {
    const room = await roomRepository.findById(id);
    if (!room) {
      const error = new Error('Room not found');
      error.statusCode = 404;
      throw error;
    }

    // Future hook: Before deleting, check for active/pending bookings (Booking Module)
    await roomRepository.delete(id);

    logAuditEvent({
      action:     'room_deleted',
      entityType: 'room',
      entityId:   parseInt(id),
      metadata:   { name: room.name, capacity: room.capacity },
      userId:     auditContext.userId,
      ipAddress:  auditContext.ipAddress
    });

    return true;
  }
}

export default new RoomService();
