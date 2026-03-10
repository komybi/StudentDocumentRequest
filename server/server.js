const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Mock data
const mockRequests = {
  clearance: [
    {
      id: 'CLR-001',
      studentName: 'John Student',
      studentId: 'STD001',
      email: 'student@example.com',
      phoneNumber: '+251911234567',
      department: 'Computer Science',
      program: 'BSc Computer Science',
      dateSubmitted: '2024-03-08T10:30:00Z',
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
      studentName: 'Alice Johnson',
      studentId: 'STD002',
      email: 'alice@example.com',
      phoneNumber: '+251912345678',
      department: 'Business Administration',
      program: 'BBA',
      dateSubmitted: '2024-03-07T14:20:00Z',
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
      studentName: 'Bob Smith',
      studentId: 'STD003',
      email: 'bob@example.com',
      phoneNumber: '+251913456789',
      department: 'Engineering',
      program: 'BSc Civil Engineering',
      dateSubmitted: '2024-03-08T09:15:00Z',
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
      studentName: 'Carol White',
      studentId: 'STD004',
      email: 'carol@example.com',
      phoneNumber: '+251914567890',
      department: 'Medicine',
      program: 'MBBS',
      dateSubmitted: '2024-03-06T16:45:00Z',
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
      studentName: 'David Brown',
      studentId: 'STD005',
      email: 'david@example.com',
      phoneNumber: '+251915678901',
      department: 'Law',
      program: 'LLB',
      dateSubmitted: '2024-03-08T11:00:00Z',
      status: 'Payment Required',
      reason: 'Lost ID Card',
      description: 'ID card lost during campus event',
      paymentMethod: 'Telebirr',
      paymentReceipt: null,
      revenueStatus: 'Pending'
    },
    {
      id: 'IDR-002',
      studentName: 'Eva Davis',
      studentId: 'STD006',
      email: 'eva@example.com',
      phoneNumber: '+251916789012',
      department: 'Economics',
      program: 'BSc Economics',
      dateSubmitted: '2024-03-05T13:30:00Z',
      status: 'Processing',
      reason: 'Damaged ID',
      description: 'ID card damaged beyond recognition',
      paymentMethod: 'CBE Birr',
      paymentReceipt: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
      revenueStatus: 'Approved',
      officialReceipt: 'REC-23456',
      estimatedDeliveryDate: '2024-03-15T00:00:00Z'
    }
  ],
  costShare: [
    {
      id: 'CST-001',
      studentName: 'Frank Miller',
      studentId: 'STD007',
      email: 'frank@example.com',
      phoneNumber: '+251917890123',
      department: 'Architecture',
      program: 'B.Arch',
      dateSubmitted: '2024-03-08T08:45:00Z',
      status: 'Verifying',
      amount: 5000,
      paymentMethod: 'Bank Deposit',
      paymentReceipt: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
      financeReview: 'Pending',
      financeDate: null
    },
    {
      id: 'CST-002',
      studentName: 'Grace Wilson',
      studentId: 'STD008',
      email: 'grace@example.com',
      phoneNumber: '+251918901234',
      department: 'Pharmacy',
      program: 'BPharm',
      dateSubmitted: '2024-03-04T10:20:00Z',
      status: 'Verified',
      amount: 7500,
      paymentMethod: 'CBE Birr',
      paymentReceipt: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
      financeReview: 'Verified',
      financeDate: '2024-03-06T14:30:00Z'
    }
  ]
};

const mockUsers = [
  {
    id: '1',
    name: 'John Student',
    email: 'student@example.com',
    password: 'password',
    role: 'student',
    studentId: 'STD001',
    department: 'Computer Science'
  },
  {
    id: '2',
    name: 'Jane Registrar',
    email: 'registrar@example.com',
    password: 'password',
    role: 'registrar'
  },
  {
    id: '3',
    name: 'Mike Revenue',
    email: 'revenue@example.com',
    password: 'password',
    role: 'revenue'
  },
  {
    id: '4',
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password',
    role: 'admin'
  }
];

// Store notifications
const notifications = {};

// Auth endpoints
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = mockUsers.find(u => u.email === email && u.password === password);
  
  if (user) {
    const token = `jwt-token-${Date.now()}-${user.id}`;
    const { password: _, ...userWithoutPassword } = user;
    
    res.json({
      success: true,
      token,
      user: userWithoutPassword
    });
  } else {
    res.status(401).json({
      success: false,
      message: 'Invalid credentials'
    });
  }
});

// Requests endpoints
app.get('/api/requests', (req, res) => {
  res.json({
    success: true,
    data: mockRequests
  });
});

app.put('/api/requests/:type/:id', (req, res) => {
  const { type, id } = req.params;
  const updates = req.body;
  
  if (mockRequests[type]) {
    const requestIndex = mockRequests[type].findIndex(req => req.id === id);
    
    if (requestIndex !== -1) {
      mockRequests[type][requestIndex] = {
        ...mockRequests[type][requestIndex],
        ...updates
      };
      
      res.json({
        success: true,
        message: 'Request updated successfully',
        data: mockRequests[type][requestIndex]
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Request not found'
      });
    }
  } else {
    res.status(400).json({
      success: false,
      message: 'Invalid request type'
    });
  }
});

// Notifications endpoints
app.post('/api/notifications/:type/:id', (req, res) => {
  const { type, id } = req.params;
  const { message } = req.body;
  
  if (!notifications[type]) {
    notifications[type] = [];
  }
  
  const notification = {
    id: uuidv4(),
    requestId: id,
    message,
    timestamp: new Date().toISOString(),
    read: false
  };
  
  notifications[type].push(notification);
  
  res.json({
    success: true,
    message: 'Notification sent successfully',
    data: notification
  });
});

app.get('/api/notifications/:type/:id', (req, res) => {
  const { type, id } = req.params;
  
  const requestNotifications = notifications[type]?.filter(n => n.requestId === id) || [];
  
  res.json({
    success: true,
    data: requestNotifications
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints available:`);
  console.log(`   POST /api/auth/login - Authentication`);
  console.log(`   GET  /api/requests - Get all requests`);
  console.log(`   PUT  /api/requests/:type/:id - Update request`);
  console.log(`   POST /api/notifications/:type/:id - Send notification`);
  console.log(`   GET  /api/notifications/:type/:id - Get notifications`);
  console.log(`   GET  /api/health - Health check`);
});
