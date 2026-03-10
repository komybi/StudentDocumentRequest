require('dotenv').config();
const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');

// Database configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student-docs';
const DB_NAME = process.env.DB_NAME || 'student-docs';

// Connection options
const connectionOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
};

// Database connector class
class DatabaseConnector {
  constructor() {
    this.isConnected = false;
    this.retryCount = 0;
    this.maxRetries = 5;
    this.retryDelay = 5000;
  }

  // Connect to MongoDB database
  async connect() {
    try {
      console.log('🔄 Attempting to connect to MongoDB...');
      console.log(`📍 Connection URI: ${MONGODB_URI}`);
      console.log(`🗄️ Database Name: ${DB_NAME}`);

      await mongoose.connect(MONGODB_URI, connectionOptions);
      
      this.isConnected = true;
      this.retryCount = 0;
      
      console.log('✅ Successfully connected to MongoDB!');
      console.log(`🎯 Database: ${mongoose.connection.name}`);
      console.log(`🌐 Host: ${mongoose.connection.host}`);
      console.log(`📊 Port: ${mongoose.connection.port}`);

      // Set up event listeners
      this.setupEventListeners();

      return true;
    } catch (error) {
      this.isConnected = false;
      console.error('❌ MongoDB connection failed:', error.message);
      
      // Implement retry logic
      if (this.retryCount < this.maxRetries) {
        this.retryCount++;
        console.log(`🔄 Retrying connection... Attempt ${this.retryCount}/${this.maxRetries}`);
        console.log(`⏱️ Waiting ${this.retryDelay / 1000} seconds before retry...`);
        
        await this.delay(this.retryDelay);
        return this.connect();
      } else {
        console.error('❌ Max retry attempts reached. Please check your MongoDB connection.');
        throw error;
      }
    }
  }

  // Disconnect from MongoDB database
  async disconnect() {
    try {
      await mongoose.disconnect();
      this.isConnected = false;
      console.log('🔌 Disconnected from MongoDB');
      return true;
    } catch (error) {
      console.error('❌ Error disconnecting from MongoDB:', error.message);
      throw error;
    }
  }

  // Check if database is connected
  isDatabaseConnected() {
    return this.isConnected && mongoose.connection.readyState === 1;
  }

  // Get connection state
  getConnectionState() {
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    return states[mongoose.connection.readyState];
  }

  // Get database statistics
  async getDatabaseStats() {
    if (!this.isConnected) {
      throw new Error('Database is not connected');
    }

    try {
      const admin = mongoose.connection.db.admin();
      const stats = await admin.serverStatus();
      
      return {
        database: mongoose.connection.name,
        host: mongoose.connection.host,
        port: mongoose.connection.port,
        version: stats.version,
        uptime: stats.uptime,
        connections: stats.connections,
        memory: stats.mem,
        collections: await mongoose.connection.db.listCollections().toArray()
      };
    } catch (error) {
      console.error('❌ Error getting database stats:', error.message);
      throw error;
    }
  }

  // Setup event listeners for connection monitoring
  setupEventListeners() {
    const db = mongoose.connection;

    db.on('connected', () => {
      console.log('🔗 MongoDB connected event fired');
    });

    db.on('error', (error) => {
      console.error('❌ MongoDB connection error:', error.message);
      this.isConnected = false;
    });

    db.on('disconnected', () => {
      console.log('🔌 MongoDB disconnected event fired');
      this.isConnected = false;
    });

    db.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected event fired');
      this.isConnected = true;
    });

    db.on('reconnectFailed', () => {
      console.error('❌ MongoDB reconnection failed');
      this.isConnected = false;
    });
  }

  // Helper function to delay execution
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Health check method
  async healthCheck() {
    try {
      if (!this.isConnected) {
        return { status: 'disconnected', connected: false };
      }

      const stats = await this.getDatabaseStats();
      return { 
        status: 'healthy', 
        connected: true, 
        details: stats 
      };
    } catch (error) {
      return { 
        status: 'unhealthy', 
        connected: false,
        details: { error: error.message || 'Unknown error' }
      };
    }
  }
}

// Create database connector instance
const databaseConnector = new DatabaseConnector();

// Express app setup
const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// --- Database Connection Demo ---
async function startServer() {
  try {
    console.log('🚀 Starting server with database connector...');
    
    // Connect to database
    await databaseConnector.connect();
    
    // Health check endpoint
    app.get('/api/health', async (req, res) => {
      try {
        const health = await databaseConnector.healthCheck();
        res.json({
          success: true,
          message: 'Server is running',
          database: health,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          message: 'Health check failed',
          error: error.message || 'Unknown error'
        });
      }
    });

    // Database stats endpoint
    app.get('/api/database/stats', async (req, res) => {
      try {
        if (!databaseConnector.isDatabaseConnected()) {
          return res.status(503).json({
            success: false,
            message: 'Database is not connected'
          });
        }

        const stats = await databaseConnector.getDatabaseStats();
        res.json({
          success: true,
          data: stats
        });
      } catch (error) {
        res.status(500).json({
          success: false,
          message: 'Failed to get database stats',
          error: error.message || 'Unknown error'
        });
      }
    });

    // Connection status endpoint
    app.get('/api/database/status', (req, res) => {
      res.json({
        success: true,
        connected: databaseConnector.isDatabaseConnected(),
        state: databaseConnector.getConnectionState(),
        timestamp: new Date().toISOString()
      });
    });

    // Start the Express server
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
      console.log(`📊 Database Status: ${databaseConnector.isDatabaseConnected() ? '✅ Connected' : '❌ Disconnected'}`);
      console.log(`🔗 Connection State: ${databaseConnector.getConnectionState()}`);
      console.log(`\n📋 Available endpoints:`);
      console.log(`   GET  /api/health - Health check`);
      console.log(`   GET  /api/database/stats - Database statistics`);
      console.log(`   GET  /api/database/status - Connection status`);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT. Shutting down gracefully...');
  
  try {
    await databaseConnector.disconnect();
    console.log('✅ Database disconnected successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

// Start the server
startServer();

module.exports = { DatabaseConnector, databaseConnector };
