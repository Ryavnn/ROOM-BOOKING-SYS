import app from './app.js';
import config from './config/index.js';

/**
 * Bootstrap Server
 */
const startServer = async () => {
  try {
    const PORT = config.port;

    app.listen(PORT, () => {
      console.log(`🚀 RBS Backend Server running in ${config.env} mode on port ${PORT}`);
      console.log(`🔗 Health Check: http://localhost:${PORT}/api/v1/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
