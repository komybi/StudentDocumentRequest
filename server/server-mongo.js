require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/student-docs', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => console.error('❌ MongoDB connection error:', err));

// Schemas
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'registrar', 'revenue', 'admin'], required: true },
  studentId: String,
  department: String,
  createdAt: { type: Date, default: Date.now }
});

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
  // Document specific fields
  documentType: String,
  purpose: String,
  deliveryMethod: String,
  postalAddress: {
    street: String,
    city: String,
    country: String,
    postalCode: String
  },
  // ID Replacement specific fields
  reason: String,
  description: String,
  // Cost Share specific fields
  amount: Number,
  financeReview: String,
  financeDate: Date,
  // Payment fields
  paymentMethod: String,
  paymentReceipt: String,
  revenueStatus: String,
  officialReceipt: String,
  // Clearance specific fields
  libraryStatus: String,
  dormitoryStatus: String,
  cafeteriaStatus: String,
  financeStatus: String,
  laboratoryStatus: String,
  learningResourcesStatus: String,
  // Additional fields
  notifications: [String],
  estimatedDeliveryDate: Date,
  registrarApproval: String
});

const notificationSchema = new mongoose.Schema({
  requestId: { type: String, required: true },
  type: { type: String, required: true },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  read: { type: Boolean, default: false }
});

// Models
const User = mongoose.model('User', userSchema);
const Request = mongoose.model('Request', requestSchema);
const Notification = mongoose.model('Notification', notificationSchema);

// Helper function to initialize sample data
async function initializeSampleData() {
  try {
    // Check if users exist
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      // Create sample users
      const hashedPassword = await bcrypt.hash('password', 10);
      
      await User.create([
        {
          name: 'John Student',
          email: 'student@example.com',
          password: hashedPassword,
          role: 'student',
          studentId: 'STD001',
          department: 'Computer Science'
        },
        {
          name: 'Jane Registrar',
          email: 'registrar@example.com',
          password: hashedPassword,
          role: 'registrar'
        },
        {
          name: 'Mike Revenue',
          email: 'revenue@example.com',
          password: hashedPassword,
          role: 'revenue'
        },
        {
          name: 'Admin User',
          email: 'admin@example.com',
          password: hashedPassword,
          role: 'admin'
        }
      ]);
      
      console.log('✅ Sample users created');
    }

    // Check if requests exist
    const requestCount = await Request.countDocuments();
    if (requestCount === 0) {
      // Create sample requests
      await Request.create([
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
          studentName: 'Bob Smith',
          studentId: 'STD003',
          email: 'bob@example.com',
          phoneNumber: '+251913456789',
          department: 'Engineering',
          program: 'BSc Civil Engineering',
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
          studentName: 'David Brown',
          studentId: 'STD005',
          email: 'david@example.com',
          phoneNumber: '+251915678901',
          department: 'Law',
          program: 'LLB',
          status: 'Payment Required',
          reason: 'Lost ID Card',
          description: 'ID card lost during campus event',
          paymentMethod: 'Telebirr',
          revenueStatus: 'Pending'
        },
        {
          id: 'CST-001',
          type: 'costShare',
          studentName: 'Frank Miller',
          studentId: 'STD007',
          email: 'frank@example.com',
          phoneNumber: '+251917890123',
          department: 'Architecture',
          program: 'B.Arch',
          status: 'Verifying',
          amount: 5000,
          paymentMethod: 'Bank Deposit',
          paymentReceipt: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
          financeReview: 'Pending'
        }
      ]);
      
      console.log('✅ Sample requests created');
    }
  } catch (error) {
    console.error('❌ Error initializing sample data:', error);
  }
}

// Auth endpoints
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );
    
    const { password: _, ...userWithoutPassword } = user.toObject();
    
    res.json({
      success: true,
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Requests endpoints
app.get('/api/requests', async (req, res) => {
  try {
    const requests = await Request.find().sort({ dateSubmitted: -1 });
    
    // Group by type
    const groupedRequests = {
      clearance: requests.filter(r => r.type === 'clearance'),
      document: requests.filter(r => r.type === 'document'),
      idReplacement: requests.filter(r => r.type === 'idReplacement'),
      costShare: requests.filter(r => r.type === 'costShare')
    };
    
    res.json({
      success: true,
      data: groupedRequests
    });
  } catch (error) {
    console.error('Get requests error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.put('/api/requests/:type/:id', async (req, res) => {
  try {
    const { type, id } = req.params;
    const updates = req.body;
    
    const request = await Request.findOneAndUpdate(
      { id, type },
      updates,
      { new: true }
    );
    
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    
    res.json({
      success: true,
      message: 'Request updated successfully',
      data: request
    });
  } catch (error) {
    console.error('Update request error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Notifications endpoints
app.post('/api/notifications/:type/:id', async (req, res) => {
  try {
    const { type, id } = req.params;
    const { message } = req.body;
    
    const notification = new Notification({
      requestId: id,
      type,
      message
    });
    
    await notification.save();
    
    // Also add to request notifications
    await Request.findOneAndUpdate(
      { id, type },
      { $push: { notifications: message } }
    );
    
    res.json({
      success: true,
      message: 'Notification sent successfully',
      data: notification
    });
  } catch (error) {
    console.error('Send notification error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Initialize sample data and start server
initializeSampleData().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📊 MongoDB connected: ${mongoose.connection.readyState === 1 ? '✅' : '❌'}`);
    console.log(`🔐 JWT Secret configured: ${process.env.JWT_SECRET ? '✅' : '❌'}`);
    console.log(`📧 Email configured: ${process.env.EMAIL_USER ? '✅' : '❌'}`);
    console.log(`\n📋 API endpoints available:`);
    console.log(`   POST /api/auth/login - Authentication`);
    console.log(`   GET  /api/requests - Get all requests`);
    console.log(`   PUT  /api/requests/:type/:id - Update request`);
    console.log(`   POST /api/notifications/:type/:id - Send notification`);
    console.log(`   GET  /api/health - Health check`);
  });
});
