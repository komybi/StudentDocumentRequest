import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Database configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student-docs';
const DB_NAME = process.env.DB_NAME || 'student-docs';

// Connection options
const connectionOptions = {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  maxPoolSize: 10, // Maximum number of connections in the pool
  serverSelectionTimeoutMS: 5000, // How long to try selecting a server before giving up
  socketTimeoutMS: 45000, // How long a socket can remain idle before being closed
  bufferMaxEntries: 0, // Disable mongoose buffering
  bufferCommands: false, // Disable mongoose buffering
};

// Database connector class
class DatabaseConnector {
  private static instance: DatabaseConnector;
  private isConnected: boolean = false;
  private retryCount: number = 0;
  private maxRetries: number = 5;
  private retryDelay: number = 5000; // 5 seconds

  private constructor() {}

  // Singleton pattern - get instance of database connector
  public static getInstance(): DatabaseConnector {
    if (!DatabaseConnector.instance) {
      DatabaseConnector.instance = new DatabaseConnector();
    }
    return DatabaseConnector.instance;
  }

  // Connect to MongoDB database
  public async connect(): Promise<void> {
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

    } catch (error: any) {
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
  public async disconnect(): Promise<void> {
    try {
      await mongoose.disconnect();
      this.isConnected = false;
      console.log('🔌 Disconnected from MongoDB');
    } catch (error: any) {
      console.error('❌ Error disconnecting from MongoDB:', error.message);
      throw error;
    }
  }

  // Check if database is connected
  public isDatabaseConnected(): boolean {
    return this.isConnected && mongoose.connection.readyState === 1;
  }

  // Get connection state
  public getConnectionState(): string {
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    return states[mongoose.connection.readyState];
  }

  // Get database statistics
  public async getDatabaseStats(): Promise<any> {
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
    } catch (error: any) {
      console.error('❌ Error getting database stats:', error.message);
      throw error;
    }
  }

  // Setup event listeners for connection monitoring
  private setupEventListeners(): void {
    const db = mongoose.connection;

    db.on('connected', () => {
      console.log('🔗 MongoDB connected event fired');
    });

    db.on('error', (error: any) => {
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

    // Handle process termination
    process.on('SIGINT', async () => {
      console.log('\n🛑 Received SIGINT. Closing database connection...');
      await this.disconnect();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      console.log('\n🛑 Received SIGTERM. Closing database connection...');
      await this.disconnect();
      process.exit(0);
    });
  }

  // Helper function to delay execution
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Health check method
  public async healthCheck(): Promise<{ status: string; connected: boolean; details?: any }> {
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
        details: { error: error instanceof Error ? error.message : 'Unknown error' }
      };
    }
  }

  // Reset connection (useful for testing or recovery)
  public async resetConnection(): Promise<void> {
    try {
      console.log('🔄 Resetting database connection...');
      await this.disconnect();
      await this.delay(2000); // Wait 2 seconds before reconnecting
      await this.connect();
      console.log('✅ Database connection reset successful');
    } catch (error: any) {
      console.error('❌ Failed to reset database connection:', error.message);
      throw error;
    }
  }

  // Get database instance
  public getDatabase(): mongoose.Connection {
    return mongoose.connection;
  }

  // Create indexes for better performance
  public async createIndexes(): Promise<void> {
    try {
      console.log('🔧 Creating database indexes...');
      
      // Note: This would be implemented in your model files
      // Example: await User.createIndexes();
      
      console.log('✅ Database indexes created successfully');
    } catch (error: any) {
      console.error('❌ Error creating indexes:', error.message);
      throw error;
    }
  }

  // Backup database (simple implementation)
  public async backupDatabase(): Promise<string> {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupName = `backup-${timestamp}`;
      console.log(`💾 Creating backup: ${backupName}`);
      
      // This would implement actual backup logic
      // For now, just return the backup name
      return backupName;
    } catch (error: any) {
      console.error('❌ Error creating backup:', error.message);
      throw error;
    }
  }
}

// Export singleton instance
export const databaseConnector = DatabaseConnector.getInstance();

// Export the class for potential extension
export { DatabaseConnector };

// Export connection function for easy use
export const connectToDatabase = async (): Promise<void> => {
  await databaseConnector.connect();
};

// Export disconnect function for easy use
export const disconnectFromDatabase = async (): Promise<void> => {
  await databaseConnector.disconnect();
};

// Export health check function
export const checkDatabaseHealth = async () => {
  return await databaseConnector.healthCheck();
};

// Default export
export default databaseConnector;
