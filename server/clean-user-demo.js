require('dotenv').config();
const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');

// Database configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student-docs';

// Clean User Schema (no duplicate key issues)
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'registrar', 'revenue', 'admin'], required: true },
  studentId: String,
  department: String,
  createdAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
}, { collection: 'app_users' }); // Use different collection name

const User = mongoose.model('User', userSchema);

// Express app setup
const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to database
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    startServer();
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

function startServer() {
  // === USER CRUD OPERATIONS ===

  // 1. CREATE USER - Store user data
  app.post('/api/users', async (req, res) => {
    try {
      const { name, email, password, role, studentId, department } = req.body;
      
      console.log('🔄 Creating user:', { name, email, role });
      
      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists'
        });
      }
      
      // Create new user
      const newUser = new User({
        name,
        email,
        password, // Plain text as requested
        role,
        studentId,
        department
      });
      
      const savedUser = await newUser.save();
      
      console.log('✅ User created successfully:', savedUser.email);
      
      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: savedUser
      });
    } catch (error) {
      console.error('❌ Error creating user:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error creating user',
        error: error.message
      });
    }
  });

  // 2. GET ALL USERS - Fetch user data
  app.get('/api/users', async (req, res) => {
    try {
      console.log('🔄 Fetching all users...');
      
      const users = await User.find({ isActive: true }).sort({ createdAt: -1 });
      
      console.log(`✅ Found ${users.length} users`);
      
      res.json({
        success: true,
        message: `Found ${users.length} users`,
        data: users,
        count: users.length
      });
    } catch (error) {
      console.error('❌ Error fetching users:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error fetching users',
        error: error.message
      });
    }
  });

  // 3. CREATE MULTIPLE USERS - Demo data
  app.post('/api/users/seed', async (req, res) => {
    try {
      console.log('🔄 Seeding demo users...');
      
      // Clear existing users
      await User.deleteMany({});
      
      // Create demo users
      const demoUsers = [
        {
          name: 'John Student',
          email: 'student@example.com',
          password: 'password',
          role: 'student',
          studentId: 'STD001',
          department: 'Computer Science'
        },
        {
          name: 'Jane Registrar',
          email: 'registrar@example.com',
          password: 'password',
          role: 'registrar',
          studentId: '',
          department: 'Administration'
        },
        {
          name: 'Mike Revenue',
          email: 'revenue@example.com',
          password: 'password',
          role: 'revenue',
          studentId: '',
          department: 'Finance'
        },
        {
          name: 'Sarah Admin',
          email: 'admin@example.com',
          password: 'password',
          role: 'admin',
          studentId: '',
          department: 'IT'
        }
      ];
      
      const createdUsers = await User.insertMany(demoUsers);
      
      console.log(`✅ Created ${createdUsers.length} demo users`);
      
      res.status(201).json({
        success: true,
        message: `Created ${createdUsers.length} demo users`,
        data: createdUsers
      });
    } catch (error) {
      console.error('❌ Error seeding users:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error seeding users',
        error: error.message
      });
    }
  });

  // 4. DATABASE STATISTICS
  app.get('/api/stats', async (req, res) => {
    try {
      const totalUsers = await User.countDocuments();
      const activeUsers = await User.countDocuments({ isActive: true });
      const usersByRole = await User.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]);
      
      const stats = {
        totalUsers,
        activeUsers,
        inactiveUsers: totalUsers - activeUsers,
        usersByRole: usersByRole.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {})
      };
      
      console.log('📊 Database statistics:', stats);
      
      res.json({
        success: true,
        message: 'Database statistics retrieved',
        data: stats
      });
    } catch (error) {
      console.error('❌ Error getting statistics:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error getting statistics',
        error: error.message
      });
    }
  });

  // Start server
  app.listen(PORT, () => {
    console.log(`🚀 User CRUD Server is running on http://localhost:${PORT}`);
    console.log(`📊 Database: MongoDB connected`);
    console.log(`\n📋 Available endpoints:`);
    console.log(`   POST /api/users - Create user`);
    console.log(`   GET  /api/users - Get all users`);
    console.log(`   POST /api/users/seed - Seed demo users`);
    console.log(`   GET  /api/stats - Database statistics`);
  });
}
