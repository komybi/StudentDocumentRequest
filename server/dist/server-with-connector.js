"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const database_connector_1 = require("./database-connector");
// Import your models
// import { User, DocumentRequest, IDReplacement, CostShare, Clearance, Notification } from './models';
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5001;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: '50mb' }));
// --- Database Connection ---
// Method 1: Using the connector directly
database_connector_1.databaseConnector.connect()
    .then(() => {
    console.log('🚀 Database connected successfully!');
    startServer();
})
    .catch((error) => {
    console.error('❌ Failed to connect to database:', error);
    process.exit(1);
});
// Method 2: Using the exported function (alternative)
// connectToDatabase()
//   .then(() => {
//     console.log('🚀 Database connected successfully!');
//     startServer();
//   })
//   .catch((error) => {
//     console.error('❌ Failed to connect to database:', error);
//     process.exit(1);
//   });
// Start server after database connection
function startServer() {
    // Health check endpoint
    app.get('/api/health', async (req, res) => {
        try {
            const health = await (0, database_connector_1.checkDatabaseHealth)();
            res.json({
                success: true,
                message: 'Server is running',
                database: health,
                timestamp: new Date().toISOString()
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: 'Health check failed',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    });
    // Database stats endpoint
    app.get('/api/database/stats', async (req, res) => {
        try {
            if (!database_connector_1.databaseConnector.isDatabaseConnected()) {
                return res.status(503).json({
                    success: false,
                    message: 'Database is not connected'
                });
            }
            const stats = await database_connector_1.databaseConnector.getDatabaseStats();
            res.json({
                success: true,
                data: stats
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to get database stats',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    });
    // Reset database connection endpoint (for admin use)
    app.post('/api/database/reset', async (req, res) => {
        try {
            await database_connector_1.databaseConnector.resetConnection();
            res.json({
                success: true,
                message: 'Database connection reset successfully'
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: 'Failed to reset database connection',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    });
    // Example auth endpoints
    app.post('/api/auth/login', async (req, res) => {
        try {
            const { email, password } = req.body;
            // Check database connection first
            if (!database_connector_1.databaseConnector.isDatabaseConnected()) {
                return res.status(503).json({
                    success: false,
                    message: 'Database is not connected'
                });
            }
            // Your login logic here
            // const user = await User.findOne({ email });
            // if (!user || user.password !== password) {
            //   return res.status(401).json({ success: false, message: 'Invalid credentials' });
            // }
            res.json({
                success: true,
                message: 'Login successful',
                // token: generateToken(user),
                // user: { id: user._id, email: user.email, role: user.role }
            });
        }
        catch (error) {
            console.error('Login error:', error);
            res.status(500).json({
                success: false,
                message: 'Server error',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    });
    // Example registration endpoint
    app.post('/api/auth/register', async (req, res) => {
        try {
            const { name, email, password, role } = req.body;
            // Check database connection first
            if (!database_connector_1.databaseConnector.isDatabaseConnected()) {
                return res.status(503).json({
                    success: false,
                    message: 'Database is not connected'
                });
            }
            // Your registration logic here
            // const existingUser = await User.findOne({ email });
            // if (existingUser) {
            //   return res.status(400).json({ success: false, message: 'User already exists' });
            // }
            // const newUser = new User({ name, email, password, role });
            // await newUser.save();
            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                // user: { id: newUser._id, email: newUser.email, role: newUser.role }
            });
        }
        catch (error) {
            console.error('Registration error:', error);
            res.status(500).json({
                success: false,
                message: 'Server error',
                error: error instanceof Error ? error.message : 'Unknown error'
            });
        }
    });
    // Start the Express server
    app.listen(PORT, () => {
        console.log(`🚀 Server is running on http://localhost:${PORT}`);
        console.log(`📊 Database Status: ${database_connector_1.databaseConnector.isDatabaseConnected() ? '✅ Connected' : '❌ Disconnected'}`);
        console.log(`🔗 Connection State: ${database_connector_1.databaseConnector.getConnectionState()}`);
        console.log(`\n📋 Available endpoints:`);
        console.log(`   GET  /api/health - Health check`);
        console.log(`   GET  /api/database/stats - Database statistics`);
        console.log(`   POST /api/database/reset - Reset database connection`);
        console.log(`   POST /api/auth/login - User login`);
        console.log(`   POST /api/auth/register - User registration`);
    });
}
// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🛑 Received SIGINT. Shutting down gracefully...');
    try {
        await (0, database_connector_1.disconnectFromDatabase)();
        console.log('✅ Database disconnected successfully');
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
    }
});
process.on('SIGTERM', async () => {
    console.log('\n🛑 Received SIGTERM. Shutting down gracefully...');
    try {
        await (0, database_connector_1.disconnectFromDatabase)();
        console.log('✅ Database disconnected successfully');
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
    }
});
exports.default = app;
