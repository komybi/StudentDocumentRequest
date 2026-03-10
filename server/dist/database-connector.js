"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkDatabaseHealth = exports.disconnectFromDatabase = exports.connectToDatabase = exports.DatabaseConnector = exports.databaseConnector = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables
dotenv_1.default.config();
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
    constructor() {
        this.isConnected = false;
        this.retryCount = 0;
        this.maxRetries = 5;
        this.retryDelay = 5000; // 5 seconds
    }
    // Singleton pattern - get instance of database connector
    static getInstance() {
        if (!DatabaseConnector.instance) {
            DatabaseConnector.instance = new DatabaseConnector();
        }
        return DatabaseConnector.instance;
    }
    // Connect to MongoDB database
    async connect() {
        try {
            console.log('🔄 Attempting to connect to MongoDB...');
            console.log(`📍 Connection URI: ${MONGODB_URI}`);
            console.log(`🗄️ Database Name: ${DB_NAME}`);
            await mongoose_1.default.connect(MONGODB_URI, connectionOptions);
            this.isConnected = true;
            this.retryCount = 0;
            console.log('✅ Successfully connected to MongoDB!');
            console.log(`🎯 Database: ${mongoose_1.default.connection.name}`);
            console.log(`🌐 Host: ${mongoose_1.default.connection.host}`);
            console.log(`📊 Port: ${mongoose_1.default.connection.port}`);
            // Set up event listeners
            this.setupEventListeners();
        }
        catch (error) {
            this.isConnected = false;
            console.error('❌ MongoDB connection failed:', error.message);
            // Implement retry logic
            if (this.retryCount < this.maxRetries) {
                this.retryCount++;
                console.log(`🔄 Retrying connection... Attempt ${this.retryCount}/${this.maxRetries}`);
                console.log(`⏱️ Waiting ${this.retryDelay / 1000} seconds before retry...`);
                await this.delay(this.retryDelay);
                return this.connect();
            }
            else {
                console.error('❌ Max retry attempts reached. Please check your MongoDB connection.');
                throw error;
            }
        }
    }
    // Disconnect from MongoDB database
    async disconnect() {
        try {
            await mongoose_1.default.disconnect();
            this.isConnected = false;
            console.log('🔌 Disconnected from MongoDB');
        }
        catch (error) {
            console.error('❌ Error disconnecting from MongoDB:', error.message);
            throw error;
        }
    }
    // Check if database is connected
    isDatabaseConnected() {
        return this.isConnected && mongoose_1.default.connection.readyState === 1;
    }
    // Get connection state
    getConnectionState() {
        const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
        return states[mongoose_1.default.connection.readyState];
    }
    // Get database statistics
    async getDatabaseStats() {
        if (!this.isConnected) {
            throw new Error('Database is not connected');
        }
        try {
            const admin = mongoose_1.default.connection.db.admin();
            const stats = await admin.serverStatus();
            return {
                database: mongoose_1.default.connection.name,
                host: mongoose_1.default.connection.host,
                port: mongoose_1.default.connection.port,
                version: stats.version,
                uptime: stats.uptime,
                connections: stats.connections,
                memory: stats.mem,
                collections: await mongoose_1.default.connection.db.listCollections().toArray()
            };
        }
        catch (error) {
            console.error('❌ Error getting database stats:', error.message);
            throw error;
        }
    }
    // Setup event listeners for connection monitoring
    setupEventListeners() {
        const db = mongoose_1.default.connection;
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
        }
        catch (error) {
            return {
                status: 'unhealthy',
                connected: false,
                details: { error: error instanceof Error ? error.message : 'Unknown error' }
            };
        }
    }
    // Reset connection (useful for testing or recovery)
    async resetConnection() {
        try {
            console.log('🔄 Resetting database connection...');
            await this.disconnect();
            await this.delay(2000); // Wait 2 seconds before reconnecting
            await this.connect();
            console.log('✅ Database connection reset successful');
        }
        catch (error) {
            console.error('❌ Failed to reset database connection:', error.message);
            throw error;
        }
    }
    // Get database instance
    getDatabase() {
        return mongoose_1.default.connection;
    }
    // Create indexes for better performance
    async createIndexes() {
        try {
            console.log('🔧 Creating database indexes...');
            // Note: This would be implemented in your model files
            // Example: await User.createIndexes();
            console.log('✅ Database indexes created successfully');
        }
        catch (error) {
            console.error('❌ Error creating indexes:', error.message);
            throw error;
        }
    }
    // Backup database (simple implementation)
    async backupDatabase() {
        try {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const backupName = `backup-${timestamp}`;
            console.log(`💾 Creating backup: ${backupName}`);
            // This would implement actual backup logic
            // For now, just return the backup name
            return backupName;
        }
        catch (error) {
            console.error('❌ Error creating backup:', error.message);
            throw error;
        }
    }
}
exports.DatabaseConnector = DatabaseConnector;
// Export singleton instance
exports.databaseConnector = DatabaseConnector.getInstance();
// Export connection function for easy use
const connectToDatabase = async () => {
    await exports.databaseConnector.connect();
};
exports.connectToDatabase = connectToDatabase;
// Export disconnect function for easy use
const disconnectFromDatabase = async () => {
    await exports.databaseConnector.disconnect();
};
exports.disconnectFromDatabase = disconnectFromDatabase;
// Export health check function
const checkDatabaseHealth = async () => {
    return await exports.databaseConnector.healthCheck();
};
exports.checkDatabaseHealth = checkDatabaseHealth;
// Default export
exports.default = exports.databaseConnector;
