require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory user storage with plain text passwords
const users = [
  {
    _id: '1',
    name: 'John Student',
    email: 'student@example.com',
    password: 'password', // Plain text
    role: 'student',
    studentId: 'STD001',
    department: 'Computer Science'
  },
  {
    _id: '2',
    name: 'Jane Registrar',
    email: 'registrar@example.com',
    password: 'password', // Plain text
    role: 'registrar'
  },
  {
    _id: '3',
    name: 'Mike Revenue',
    email: 'revenue@example.com',
    password: 'password', // Plain text
    role: 'revenue'
  },
  {
    _id: '4',
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password', // Plain text
    role: 'admin'
  }
];

// In-memory request storage
const requests = {
  clearance: [
    {
      id: 'CLR-001',
      type: 'clearance',
      studentName: 'John Student',
      studentId: 'STD001',
      email: 'student@example.com',
      phoneNumber: '+251911234567',
      department: 'Computer Science',
      program: 'BSc Computer Science',
      dateSubmitted: new Date().toISOString(),
      status: 'Submitted',
      libraryStatus: 'Cleared',
      dormitoryStatus: 'Pending',
      cafeteriaStatus: 'Cleared',
      financeStatus: 'Pending',
      laboratoryStatus: 'Cleared',
      learningResourcesStatus: 'Pending'
    },
    {
      id: 'CLR-002',
      type: 'clearance',
      studentName: 'Alice Johnson',
      studentId: 'STD002',
      email: 'alice@example.com',
      phoneNumber: '+251912345678',
      department: 'Business Administration',
      program: 'BBA',
      dateSubmitted: new Date().toISOString(),
      status: 'Processing',
      libraryStatus: 'Cleared',
      dormitoryStatus: 'Cleared',
      cafeteriaStatus: 'Cleared',
      financeStatus: 'Cleared',
      laboratoryStatus: 'Cleared',
      learningResourcesStatus: 'Cleared'
    }
  ],
  document: [
    {
      id: 'DOC-001',
      type: 'document',
      studentName: 'Bob Smith',
      studentId: 'STD003',
      email: 'bob@example.com',
      phoneNumber: '+251913456789',
      department: 'Engineering',
      program: 'BSc Civil Engineering',
      dateSubmitted: new Date().toISOString(),
      status: 'Verifying Payment',
      documentType: 'Transcript',
      purpose: 'Job Application',
      deliveryMethod: 'Email',
      paymentMethod: 'Telebirr',
      paymentReceipt: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
      revenueStatus: 'Pending'
    },
    {
      id: 'DOC-002',
      type: 'document',
      studentName: 'Carol White',
      studentId: 'STD004',
      email: 'carol@example.com',
      phoneNumber: '+251914567890',
      department: 'Medicine',
      program: 'MBBS',
      dateSubmitted: new Date().toISOString(),
      status: 'Approved',
      documentType: 'Degree Certificate',
      purpose: 'Higher Education',
      deliveryMethod: 'Postal Service',
      postalAddress: {
        street: '123 University Ave',
        city: 'Addis Ababa',
        country: 'Ethiopia',
        postalCode: '1000'
      },
      paymentMethod: 'Bank Transfer',
      paymentReceipt: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
      revenueStatus: 'Approved',
      officialReceipt: 'REC-12345'
    }
  ],
  idReplacement: [
    {
      id: 'IDR-001',
      type: 'idReplacement',
      studentName: 'David Brown',
      studentId: 'STD005',
      email: 'david@example.com',
      phoneNumber: '+251915678901',
      department: 'Law',
      program: 'LLB',
      dateSubmitted: new Date().toISOString(),
      status: 'Payment Required',
      reason: 'Lost ID Card',
      description: 'ID card lost during campus event',
      paymentMethod: 'Telebirr',
      revenueStatus: 'Pending'
    },
    {
      id: 'IDR-002',
      type: 'idReplacement',
      studentName: 'Eva Davis',
      studentId: 'STD006',
      email: 'eva@example.com',
      phoneNumber: '+251916789012',
      department: 'Economics',
      program: 'BSc Economics',
      dateSubmitted: new Date().toISOString(),
      status: 'Processing',
      reason: 'Damaged ID',
      description: 'ID card damaged beyond recognition',
      paymentMethod: 'CBE Birr',
      paymentReceipt: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
      revenueStatus: 'Approved',
      officialReceipt: 'REC-23456',
      estimatedDeliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  costShare: [
    {
      id: 'CST-001',
      type: 'costShare',
      studentName: 'Frank Miller',
      studentId: 'STD007',
      email: 'frank@example.com',
      phoneNumber: '+251917890123',
      department: 'Architecture',
      program: 'B.Arch',
      dateSubmitted: new Date().toISOString(),
      status: 'Verifying',
      amount: 5000,
      paymentMethod: 'Bank Deposit',
      paymentReceipt: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
      financeReview: 'Pending',
      financeDate: null
    },
    {
      id: 'CST-002',
      type: 'costShare',
      studentName: 'Grace Wilson',
      studentId: 'STD008',
      email: 'grace@example.com',
      phoneNumber: '+251918901234',
      department: 'Pharmacy',
      program: 'BPharm',
      dateSubmitted: new Date().toISOString(),
      status: 'Verified',
      amount: 7500,
      paymentMethod: 'CBE Birr',
      paymentReceipt: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
      financeReview: 'Verified',
      financeDate: new Date().toISOString()
    }
  ]
};

// Notifications storage
const notifications = [];

// User Registration endpoint
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password, role, studentId, department } = req.body;
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'User with this email already exists' 
      });
    }
    
    // Create new user
    const newUser = {
      _id: (users.length + 1).toString(),
      name,
      email,
      password, // Plain text password
      role: role || 'student',
      studentId: studentId || '',
      department: department || ''
    };
    
    users.push(newUser);
    
    // Generate token
    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );
    
    const { password: _, ...userWithoutPassword } = newUser;
    
    console.log(`✅ User registered: ${email} as ${newUser.role}`);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Login endpoint (plain text password comparison)
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    // Plain text password comparison
    if (user.password !== password) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { userId: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );
    
    const { password: _, ...userWithoutPassword } = user;
    
    console.log(`✅ Login successful: ${email} as ${user.role}`);
    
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

// Get all users endpoint
app.get('/api/users', (req, res) => {
  try {
    const usersWithoutPasswords = users.map(({ password, ...user }) => user);
    res.json({
      success: true,
      data: usersWithoutPasswords
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Requests endpoints
app.get('/api/requests', (req, res) => {
  try {
    res.json({
      success: true,
      data: requests
    });
  } catch (error) {
    console.error('Get requests error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.put('/api/requests/:type/:id', (req, res) => {
  try {
    const { type, id } = req.params;
    const updates = req.body;
    
    const requestList = requests[type];
    if (!requestList) {
      return res.status(404).json({ success: false, message: 'Request type not found' });
    }
    
    const index = requestList.findIndex(r => r.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    
    requestList[index] = { ...requestList[index], ...updates };
    
    console.log(`✅ Request updated: ${id} (${type})`);
    
    res.json({
      success: true,
      message: 'Request updated successfully',
      data: requestList[index]
    });
  } catch (error) {
    console.error('Update request error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Notifications endpoints
app.post('/api/notifications/:type/:id', (req, res) => {
  try {
    const { type, id } = req.params;
    const { message } = req.body;
    
    const notification = {
      id: Date.now().toString(),
      requestId: id,
      type,
      message,
      timestamp: new Date().toISOString(),
      read: false
    };
    
    notifications.push(notification);
    
    // Also add to request notifications
    const requestList = requests[type];
    if (requestList) {
      const index = requestList.findIndex(r => r.id === id);
      if (index !== -1) {
        if (!requestList[index].notifications) {
          requestList[index].notifications = [];
        }
        requestList[index].notifications.push(message);
      }
    }
    
    console.log(`✅ Notification sent: ${id} (${type})`);
    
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
    database: 'in-memory (plain text passwords)',
    users: users.length,
    requests: Object.values(requests).flat().length,
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 Database: In-memory storage (plain text passwords)`);
  console.log(`🔐 JWT Secret: ${process.env.JWT_SECRET ? '✅ Configured' : '❌ Using fallback'}`);
  console.log(`📧 Email: ${process.env.EMAIL_USER ? '✅ Configured' : '❌ Not configured'}`);
  console.log(`\n📋 API endpoints available:`);
  console.log(`   POST /api/auth/register - Register new user`);
  console.log(`   POST /api/auth/login - Authentication`);
  console.log(`   GET  /api/users - Get all users`);
  console.log(`   GET  /api/requests - Get all requests`);
  console.log(`   PUT  /api/requests/:type/:id - Update request`);
  console.log(`   POST /api/notifications/:type/:id - Send notification`);
  console.log(`   GET  /api/health - Health check`);
  console.log(`\n👥 Existing users:`);
  users.forEach(user => console.log(`   ${user.email} / ${user.password} (${user.role})`));
});
