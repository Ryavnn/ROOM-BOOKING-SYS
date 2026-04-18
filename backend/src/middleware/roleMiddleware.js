/**
 * Role-Based Access Control (RBAC) Middleware
 * Checks if the authenticated user has the necessary role to access the route.
 * @param {string[]} allowedRoles - Array of allowed roles (e.g., ['admin'])
 */
const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    // Assumes authMiddleware has already run and attached req.user
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Missing user context'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Requires elevated privileges'
      });
    }

    next();
  };
};

export default roleMiddleware;
