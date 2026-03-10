// Load environment variables from parent directory
require('dotenv').config({ path: '../.env' });

const mongoose = require('mongoose');
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { sendEmail, emailTemplates } = require('./simpleEmailService');

// Debug: Check environment variables
console.log('🔍 Environment Variables:');
console.log(`📍 MongoDB URI: ${process.env.MONGODB_URI}`);
console.log(`🔐 JWT Secret: ${process.env.JWT_SECRET ? '✅ Set' : '❌ Missing'}`);
console.log(`📧 Email Config: ${process.env.EMAIL_USER ? '✅ Set' : '❌ Missing'}`);

// Database configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student-docs';
const JWT_SECRET = process.env.JWT_SECRET || 'komy4171';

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
}, { collection: 'app_users' });

const User = mongoose.model('User', userSchema);

// Request Schema
const requestSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  type: { type: String, enum: ['clearance', 'document', 'idReplacement', 'costShare'], required: true },
  studentName: { type: String, required: true },
  studentId: { type: String, required: true },
  email: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  department: { type: String, required: true },
  program: { type: String, required: true },
  dateSubmitted: { type: Date, default: Date.now },
  status: { type: String, required: true },
  documentType: String,
  purpose: String,
  deliveryMethod: String,
  postalAddress: Object,
  reason: String,
  description: String,
  amount: Number,
  paymentMethod: String,
  paymentReceipt: String,
  revenueStatus: String,
  officialReceipt: String,
  libraryStatus: String,
  dormitoryStatus: String,
  cafeteriaStatus: String,
  financeStatus: String,
  laboratoryStatus: String,
  learningResourcesStatus: String,
  notifications: [String],
  estimatedDeliveryDate: Date,
  registrarApproval: String
}, { collection: 'requests' });

const Request = mongoose.model('Request', requestSchema);

// Express app setup
const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Connect to database
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    console.log(`🎯 Database: ${mongoose.connection.name}`);
    startServer();
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

function startServer() {
  // === AUTHENTICATION ENDPOINTS ===

  // 1. LOGIN - Authenticate user
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      
      console.log('🔄 Login attempt:', { email });
      
      // Find user by email
      const user = await User.findOne({ email, isActive: true });
      
      if (!user) {
        console.log('❌ User not found:', email);
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }
      
      // Check password (plain text comparison as requested)
      if (user.password !== password) {
        console.log('❌ Password mismatch for:', email);
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials'
        });
      }
      
      // Generate JWT token
      const token = jwt.sign(
        { userId: user._id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      // Remove password from response
      const { password: _, ...userWithoutPassword } = user.toObject();
      
      console.log('✅ Login successful:', email, 'as', user.role);
      
      res.json({
        success: true,
        token,
        user: userWithoutPassword
      });
    } catch (error) {
      console.error('❌ Login error:', error.message);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  });

  // 2. REGISTER - Create new user
  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, password, role, studentId, department } = req.body;
      
      console.log('🔄 Registering user:', { email, role });
      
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
        department: department || (role === 'student' ? 'Computer Science' : 'Administration')
      });
      
      const savedUser = await newUser.save();
      
      // Generate token for auto-login
      const token = jwt.sign(
        { userId: savedUser._id, email: savedUser.email, role: savedUser.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );
      
      const { password: _, ...userWithoutPassword } = savedUser.toObject();
      
      console.log('✅ Registration successful:', email);
      
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        token,
        user: userWithoutPassword
      });
    } catch (error) {
      console.error('❌ Registration error:', error.message);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  });

  // === REQUEST MANAGEMENT ENDPOINTS ===

  // 3. GET ALL REQUESTS - Fetch all requests
  app.get('/api/requests', async (req, res) => {
    try {
      console.log('🔄 Fetching all requests...');
      
      const requests = await Request.find().sort({ dateSubmitted: -1 });
      
      // Group by type
      const groupedRequests = {
        clearance: requests.filter(r => r.type === 'clearance'),
        document: requests.filter(r => r.type === 'document'),
        idReplacement: requests.filter(r => r.type === 'idReplacement'),
        costShare: requests.filter(r => r.type === 'costShare')
      };
      
      console.log(`✅ Found ${requests.length} total requests`);
      
      res.json({
        success: true,
        data: groupedRequests
      });
    } catch (error) {
      console.error('❌ Error fetching requests:', error.message);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  });

  // 4. UPDATE REQUEST - Update request status
  app.put('/api/requests/:type/:id', async (req, res) => {
    try {
      const { type, id } = req.params;
      const updates = req.body;
      
      console.log('🔄 Updating request:', { type, id, updates });
      
      const request = await Request.findOneAndUpdate(
        { id, type },
        updates,
        { new: true }
      );
      
      if (!request) {
        return res.status(404).json({
          success: false,
          message: 'Request not found'
        });
      }
      
      console.log('✅ Request updated successfully:', id);
      
      res.json({
        success: true,
        message: 'Request updated successfully',
        data: request
      });
    } catch (error) {
      console.error('❌ Error updating request:', error.message);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  });

  // 5. SEND NOTIFICATION - Add notification to request
  app.post('/api/notifications/:type/:id', async (req, res) => {
    try {
      const { type, id } = req.params;
      const { message } = req.body;
      
      console.log('🔄 Sending notification:', { type, id, message });
      
      const request = await Request.findOneAndUpdate(
        { id, type },
        { $push: { notifications: message } },
        { new: true }
      );
      
      if (!request) {
        return res.status(404).json({
          success: false,
          message: 'Request not found'
        });
      }
      
      console.log('✅ Notification sent successfully:', id);
      
      res.json({
        success: true,
        message: 'Notification sent successfully',
        data: request
      });
    } catch (error) {
      console.error('❌ Error sending notification:', error.message);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  });

  // === USER MANAGEMENT ENDPOINTS ===

  // 6. GET ALL USERS - Fetch all users
  app.get('/api/users', async (req, res) => {
    try {
      console.log('🔄 Fetching all users...');
      
      const users = await User.find({ isActive: true }).sort({ createdAt: -1 });
      
      // Remove passwords from response
      const usersWithoutPasswords = users.map(user => {
        const { password, ...userWithoutPassword } = user.toObject();
        return userWithoutPassword;
      });
      
      console.log(`✅ Found ${users.length} users`);
      
      res.json({
        success: true,
        data: usersWithoutPasswords
      });
    } catch (error) {
      console.error('❌ Error fetching users:', error.message);
      res.status(500).json({
        success: false,
        message: 'Server error'
      });
    }
  });

  // 7. SEED DEMO DATA - Initialize system with sample data
  app.post('/api/seed', async (req, res) => {
    try {
      console.log('🔄 Seeding demo data...');
      
      // Clear existing data
      await User.deleteMany({});
      await Request.deleteMany({});
      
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
          name: 'Komy Bire',
          email: 'komybire471@gmail.com',
          password: 'password',
          role: 'admin',
          studentId: 'ADMIN001',
          department: 'IT Administration'
        }
      ];
      
      const createdUsers = await User.insertMany(demoUsers);
      
      // Create demo requests
      const demoRequests = [
        {
          id: 'CLR-001',
          type: 'clearance',
          studentName: 'John Student',
          studentId: 'STD001',
          email: 'student@example.com',
          phoneNumber: '+251911234567',
          department: 'Computer Science',
          program: 'BSc Computer Science',
          status: 'Submitted',
          libraryStatus: 'Cleared',
          dormitoryStatus: 'Pending',
          cafeteriaStatus: 'Cleared',
          financeStatus: 'Pending',
          laboratoryStatus: 'Cleared',
          learningResourcesStatus: 'Pending'
        },
        {
          id: 'DOC-001',
          type: 'document',
          studentName: 'John Student',
          studentId: 'STD001',
          email: 'student@example.com',
          phoneNumber: '+251911234567',
          department: 'Computer Science',
          program: 'BSc Computer Science',
          status: 'Verifying Payment',
          documentType: 'Transcript',
          purpose: 'Job Application',
          deliveryMethod: 'Email',
          paymentMethod: 'Telebirr',
          paymentReceipt: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
          revenueStatus: 'Pending'
        },
        {
          id: 'IDR-001',
          type: 'idReplacement',
          studentName: 'John Student',
          studentId: 'STD001',
          email: 'student@example.com',
          phoneNumber: '+251911234567',
          department: 'Computer Science',
          program: 'BSc Computer Science',
          status: 'Payment Required',
          reason: 'Lost ID Card',
          description: 'ID card lost during campus event',
          paymentMethod: 'Telebirr',
          revenueStatus: 'Pending'
        },
        {
          id: 'CST-001',
          type: 'costShare',
          studentName: 'John Student',
          studentId: 'STD001',
          email: 'student@example.com',
          phoneNumber: '+251911234567',
          department: 'Computer Science',
          program: 'BSc Computer Science',
          status: 'Verifying',
          amount: 5000,
          paymentMethod: 'Bank Deposit',
          paymentReceipt: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
          financeReview: 'Pending'
        }
      ];
      
      const createdRequests = await Request.insertMany(demoRequests);
      
      console.log(`✅ Created ${createdUsers.length} users and ${createdRequests.length} requests`);
      
      res.json({
        success: true,
        message: `Created ${createdUsers.length} users and ${createdRequests.length} requests`,
        users: createdUsers.length,
        requests: createdRequests.length
      });
    } catch (error) {
      console.error('❌ Error seeding data:', error.message);
      res.status(500).json({
        success: false,
        message: 'Error seeding data'
      });
    }
  });

  // 8. HEALTH CHECK
  app.get('/api/health', (req, res) => {
    res.json({
      success: true,
      message: 'Server is running',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      mongodb_uri: MONGODB_URI,
      jwt_secret: JWT_SECRET ? 'configured' : 'missing',
      timestamp: new Date().toISOString()
    });
  });

  // Email sending endpoint
  app.post('/api/send-email', async (req, res) => {
    try {
      const { to, subject, html, studentName, documentType, requestId, useTemplate, studentId, reason, paymentMethod, estimatedDeliveryDate, deliveryDate } = req.body;
      
      if (!to) {
        return res.status(400).json({ error: 'Recipient email is required' });
      }

      // Use email template if template parameters are provided
      let emailTemplate;
      if (useTemplate === 'idReplacementSubmitted' && studentName && studentId && reason && paymentMethod && estimatedDeliveryDate) {
        emailTemplate = emailTemplates.idReplacementSubmitted(studentName, studentId, reason, paymentMethod, estimatedDeliveryDate);
      } else if (useTemplate === 'idProcessingNotification' && studentName && requestId && deliveryDate) {
        emailTemplate = emailTemplates.idProcessingNotification(studentName, requestId, deliveryDate);
      } else if (studentName && documentType && requestId) {
        emailTemplate = emailTemplates.requestSubmitted(studentName, documentType, requestId);
      } else if (subject && html) {
        emailTemplate = { subject, html };
      } else {
        return res.status(400).json({ error: 'Either template parameters or subject+html are required' });
      }

      const result = await sendEmail(to, emailTemplate);
      
      if (result.success) {
        res.json({ 
          success: true, 
          messageId: result.messageId,
          message: 'Email sent successfully'
        });
      } else {
        res.status(500).json({ 
          error: 'Failed to send email',
          details: result.error
        });
      }
    } catch (error) {
      console.error('❌ Email endpoint error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Start server
  app.listen(PORT, () => {
    console.log(`🚀 Fixed Auth Server is running on http://localhost:${PORT}`);
    console.log(`📊 Database: MongoDB connected`);
    console.log(`🔐 JWT Secret: ${JWT_SECRET ? '✅ Configured' : '❌ Missing'}`);
    console.log(`\n📋 Available endpoints:`);
    console.log(`   POST /api/auth/login - User login`);
    console.log(`   POST /api/auth/register - User registration`);
    console.log(`   GET  /api/requests - Get all requests`);
    console.log(`   PUT  /api/requests/:type/:id - Update request`);
    console.log(`   POST /api/notifications/:type/:id - Send notification`);
    console.log(`   GET  /api/users - Get all users`);
    console.log(`   POST /api/seed - Seed demo data`);
    console.log(`   GET  /api/health - Health check`);
  });
}
