import roomService from './room.service.js';
import {
  createRoomSchema,
  updateRoomSchema,
  availabilityQuerySchema
} from './room.validation.js';

class RoomController {

  /**
   * GET /api/v1/rooms
   * Optional query filters: capacity, type, status
   */
  async getAllRooms(req, res, next) {
    try {
      const filters = {
        capacity: req.query.capacity,
        type: req.query.type,
        status: req.query.status
      };

      const rooms = await roomService.getAllRooms(filters);
      res.status(200).json({
        success: true,
        message: 'Rooms fetched successfully',
        data: { rooms, count: rooms.length }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/rooms/available
   * Placeholder — real availability logic lives in Booking Module
   */
  async getAvailableRooms(req, res, next) {
    try {
      // Validate query params
      const { error, value } = availabilityQuerySchema.validate(req.query);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message
        });
      }

      const rooms = await roomService.getAvailableRooms(value);
      res.status(200).json({
        success: true,
        message: 'Available rooms fetched successfully (placeholder — full logic in Booking Module)',
        data: {
          rooms,
          count: rooms.length,
          filters: value
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/rooms/:id
   */
  async getRoom(req, res, next) {
    try {
      const room = await roomService.getRoomById(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Room fetched successfully',
        data: { room }
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }

  /**
   * POST /api/v1/rooms  (Admin Only)
   */
  async createRoom(req, res, next) {
    try {
      const { error, value } = createRoomSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message
        });
      }

      const room = await roomService.createRoom(value, {
        userId: req.user.user_id,
        ipAddress: req.ip
      });
      res.status(201).json({
        success: true,
        message: 'Room created successfully',
        data: { room }
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }

  /**
   * PUT /api/v1/rooms/:id  (Admin Only)
   */
  async updateRoom(req, res, next) {
    try {
      const { error, value } = updateRoomSchema.validate(req.body);
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.details[0].message
        });
      }

      const room = await roomService.updateRoom(req.params.id, value, {
        userId: req.user.user_id,
        ipAddress: req.ip
      });
      res.status(200).json({
        success: true,
        message: 'Room updated successfully',
        data: { room }
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }

  /**
   * DELETE /api/v1/rooms/:id  (Admin Only)
   */
  async deleteRoom(req, res, next) {
    try {
      await roomService.deleteRoom(req.params.id, {
        userId: req.user.user_id,
        ipAddress: req.ip
      });
      res.status(200).json({
        success: true,
        message: 'Room deleted successfully',
        data: null
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({ success: false, message: error.message });
      }
      next(error);
    }
  }
}

export default new RoomController();
