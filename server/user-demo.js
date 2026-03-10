require('dotenv').config();
const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');

// Database configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student-docs';

// User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'registrar', 'revenue', 'admin'], required: true },
  studentId: String,
  department: String,
  createdAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
});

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

  // 3. GET USER BY ID - Fetch single user
  app.get('/api/users/:id', async (req, res) => {
    try {
      const { id } = req.params;
      
      console.log('🔄 Fetching user by ID:', id);
      
      const user = await User.findById(id);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      console.log('✅ User found:', user.email);
      
      res.json({
        success: true,
        message: 'User found',
        data: user
      });
    } catch (error) {
      console.error('❌ Error fetching user:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error fetching user',
        error: error.message
      });
    }
  });

  // 4. UPDATE USER - Update user data
  app.put('/api/users/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      console.log('🔄 Updating user:', id, updates);
      
      const user = await User.findByIdAndUpdate(
        id, 
        updates, 
        { new: true, runValidators: true }
      );
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      console.log('✅ User updated successfully:', user.email);
      
      res.json({
        success: true,
        message: 'User updated successfully',
        data: user
      });
    } catch (error) {
      console.error('❌ Error updating user:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error updating user',
        error: error.message
      });
    }
  });

  // 5. DELETE USER - Soft delete user
  app.delete('/api/users/:id', async (req, res) => {
    try {
      const { id } = req.params;
      
      console.log('🔄 Deleting user:', id);
      
      const user = await User.findByIdAndUpdate(
        id, 
        { isActive: false }, 
        { new: true }
      );
      
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      console.log('✅ User deleted successfully:', user.email);
      
      res.json({
        success: true,
        message: 'User deleted successfully',
        data: user
      });
    } catch (error) {
      console.error('❌ Error deleting user:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error deleting user',
        error: error.message
      });
    }
  });

  // 6. SEARCH USERS - Search users by email or name
  app.get('/api/users/search/:query', async (req, res) => {
    try {
      const { query } = req.params;
      
      console.log('🔄 Searching users with query:', query);
      
      const users = await User.find({
        isActive: true,
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { email: { $regex: query, $options: 'i' } },
          { studentId: { $regex: query, $options: 'i' } }
        ]
      });
      
      console.log(`✅ Found ${users.length} users matching "${query}"`);
      
      res.json({
        success: true,
        message: `Found ${users.length} users matching "${query}"`,
        data: users,
        count: users.length
      });
    } catch (error) {
      console.error('❌ Error searching users:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error searching users',
        error: error.message
      });
    }
  });

  // 7. GET USERS BY ROLE - Filter users by role
  app.get('/api/users/role/:role', async (req, res) => {
    try {
      const { role } = req.params;
      
      console.log('🔄 Fetching users by role:', role);
      
      const users = await User.find({ 
        isActive: true, 
        role: role 
      }).sort({ createdAt: -1 });
      
      console.log(`✅ Found ${users.length} users with role "${role}"`);
      
      res.json({
        success: true,
        message: `Found ${users.length} users with role "${role}"`,
        data: users,
        count: users.length
      });
    } catch (error) {
      console.error('❌ Error fetching users by role:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error fetching users by role',
        error: error.message
      });
    }
  });

  // 8. DATABASE STATISTICS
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
    console.log(`   GET  /api/users/:id - Get user by ID`);
    console.log(`   PUT  /api/users/:id - Update user`);
    console.log(`   DELETE /api/users/:id - Delete user`);
    console.log(`   GET  /api/users/search/:query - Search users`);
    console.log(`   GET  /api/users/role/:role - Get users by role`);
    console.log(`   GET  /api/stats - Database statistics`);
  });
}
