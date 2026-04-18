import calendarService from './calendar.service.js';

class CalendarController {

  /**
   * GET /api/v1/calendar
   * Required: ?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
   * Optional: &room_id=1&status=approved
   */
  async getCalendarEvents(req, res, next) {
    try {
      const { start_date, end_date, room_id, status } = req.query;

      // Enforce required params at controller level (quick fail)
      if (!start_date || !end_date) {
        return res.status(400).json({
          success: false,
          message: 'start_date and end_date are required query parameters'
        });
      }

      const events = await calendarService.getCalendarEvents(
        { start_date, end_date, room_id, status },
        req.user
      );

      res.status(200).json({
        success: true,
        message: 'Calendar events fetched successfully',
        data: {
          events,
          count: events.length,
          range: { start_date, end_date }
        }
      });
    } catch (error) {
      if (error.statusCode) {
        return res.status(error.statusCode).json({
          success: false,
          message: error.message
        });
      }
      next(error);
    }
  }

  /**
   * GET /api/v1/calendar/rooms
   * Returns all rooms for frontend room-filter dropdowns
   */
  async getRooms(req, res, next) {
    try {
      const rooms = await calendarService.getRoomsForFilter();

      res.status(200).json({
        success: true,
        message: 'Rooms fetched successfully',
        data: { rooms }
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new CalendarController();
