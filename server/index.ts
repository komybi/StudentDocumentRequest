import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User, DocumentRequest, IDReplacement, CostShare, Clearance, Notification } from './models';
import transporter, { sendEmail, emailTemplates } from './emailService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student-docs';
const JWT_SECRET = process.env.JWT_SECRET || 'komy4171';

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// --- Database Connection ---
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// --- Auth Middleware ---
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: 'Forbidden' });
    req.user = user;
    next();
  });
};

// --- Helper Functions ---
const generateId = () => Math.random().toString(36).substr(2, 9).toUpperCase();

const createNotification = async (userId: string, title: string, message: string, type: string = 'info') => {
  try {
    const notification = new Notification({
      id: generateId(),
      userId,
      title,
      message,
      type
    });
    await notification.save();
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

// --- Authentication Routes ---

// Register user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { fullName, email, password, role = 'student', studentId } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Check if student ID already exists
    const existingStudentId = await User.findOne({ studentId });
    if (existingStudentId) {
      return res.status(400).json({ error: 'Student ID already exists' });
    }

    // Create new user (password stored in plain text)
    const user = new User({
      id: generateId(),
      studentId: studentId || generateId(), // Use provided ID or generate
      fullName,
      email,
      password, // Stored in plain text as requested
      role
    });

    await user.save();

    // Create welcome notification
    await createNotification(user.id, 'Welcome to komyUNIDocsHub!', 'Your account has been created successfully.');

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        studentId: user.studentId,
        fullName: user.fullName,
        email: user.email,
        role: user.role
      }
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register user', details: error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password (plain text comparison)
    const isMatch = password === user.password;
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id,
        studentId: user.studentId, // Add studentId to token
        email: user.email, 
        role: user.role,
        fullName: user.fullName
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        department: user.department,
        year: user.year
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed', details: error.message });
  }
});

// Get current user
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findOne({ id: req.user.id }).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (error: any) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user', details: error.message });
  }
});

// Debug endpoint to check authentication
app.get('/api/debug/auth', authenticateToken, async (req, res) => {
  try {
    res.json({ 
      message: 'Authentication working',
      user: (req as any).user,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// --- Document Request Routes ---

// Create document request
app.post('/api/requests/document', authenticateToken, async (req, res) => {
  try {
    const { documentType, purpose, deliveryMethod } = req.body;
    
    const request = new DocumentRequest({
      id: generateId(),
      studentId: (req as any).user.studentId, // Use studentId instead of id
      studentName: (req as any).user.fullName,
      documentType,
      purpose,
      deliveryMethod: deliveryMethod || 'Email' // Default to Email if not provided
    });

    await request.save();
    
    // Send notification to student
    await createNotification((req as any).user.studentId, 'Document Request Submitted', `Your ${documentType} request has been submitted and sent to the registrar.`);
    
    // Send email to student
    const user = await User.findOne({ studentId: (req as any).user.studentId });
    if (user && user.email) {
      await sendEmail(user.email, emailTemplates.requestSubmitted(user.fullName, documentType, request.id));
    }
    
    // Send notification to registrar staff
    const registrarStaff = await User.find({ role: 'registrar' });
    for (const staff of registrarStaff) {
      await createNotification(
        staff.id,
        'New Document Request',
        `Student: ${user?.fullName || 'Unknown'} (ID: ${user?.studentId || 'Unknown'})\nDocument: ${documentType}\nPurpose: ${purpose}\nPlease review and process this request.`
      );
      
      // Send email to registrar staff
      if (staff.email && user) {
        await sendEmail(staff.email, {
          subject: `New Document Request - ${documentType}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                <h1>Registrar Office</h1>
                <p>komyUNIDocsHub - New Document Request</p>
              </div>
              <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                <h2>New Document Request Received</h2>
                <p>A new document request requires your attention:</p>
                <div style="background-color: #e3f2fd; padding: 15px; border-radius: 5px; margin: 15px 0;">
                  <p><strong>Student Name:</strong> ${user.fullName}</p>
                  <p><strong>Student ID:</strong> ${user.studentId}</p>
                  <p><strong>Document Type:</strong> ${documentType}</p>
                  <p><strong>Purpose:</strong> ${purpose}</p>
                  <p><strong>Delivery Method:</strong> ${deliveryMethod}</p>
                </div>
                <p>Please review this request and generate an official letter with revenue code if approved.</p>
              </div>
              <div style="text-align: center; margin-top: 20px; color: #666;">
                <p>Best regards,<br>komyUNIDocsHub System</p>
              </div>
            </div>
          `
        });
      }
    }

    // Generate and send request letter to revenue office
    const revenueCode = `REV-${Date.now()}`;
    const revenueStaff = await User.find({ role: 'revenue' });
    
    for (const revenue of revenueStaff) {
      if (revenue.email && user) {
        await sendEmail(revenue.email, {
          subject: `Request Letter - Document Processing`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                <h1>Revenue Office</h1>
                <p>komyUNIDocsHub - Official Request Letter</p>
              </div>
              <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                <h2>Official Request Letter</h2>
                <p><strong>From:</strong> Registrar Office, komyUNIDocsHub</p>
                <p><strong>To:</strong> Revenue Office</p>
                <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
                <p><strong>Subject:</strong> Request for Document Processing</p>
                
                <div style="background-color: #d4edda; padding: 15px; border-radius: 5px; margin: 15px 0;">
                  <h3>Student Information:</h3>
                  <p><strong>Name:</strong> ${user.fullName}</p>
                  <p><strong>Student ID:</strong> ${user.studentId}</p>
                  <p><strong>Document Requested:</strong> ${documentType}</p>
                  <p><strong>Purpose:</strong> ${purpose}</p>
                  <p><strong>Request ID:</strong> ${request.id}</p>
                  <p><strong>Revenue Code:</strong> ${revenueCode}</p>
                </div>
                
                <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 15px 0;">
                  <h3>Request Details:</h3>
                  <p>This letter serves as an official request for the processing of the above-mentioned document. Please verify the student's payment status and proceed with the necessary arrangements for document preparation.</p>
                  <p>The student has been informed of the requirements and is awaiting your confirmation.</p>
                </div>
                
                <p>Please use the Revenue Code <strong>${revenueCode}</strong> for all correspondence regarding this request.</p>
                
                <div style="margin-top: 30px;">
                  <p>Sincerely,</p>
                  <p><strong>Registrar Office</strong><br>
                  komyUNIDocsHub<br>
                  Student Document Management System</p>
                </div>
              </div>
              <div style="text-align: center; margin-top: 20px; color: #666;">
                <p>Best regards,<br>komyUNIDocsHub System</p>
              </div>
            </div>
          `
        });
        
        // Create notification for revenue staff
        await createNotification(
          revenue.id,
          'Request Letter Received',
          `Document request: ${documentType} for student ${user.fullName}. Revenue Code: ${revenueCode}`
        );
      }
    }
    
    // Update request with revenue code
    request.revenueCode = revenueCode;
    request.sentToRevenue = true;
    request.sentToRevenueDate = new Date();
    await request.save();

    res.status(201).json({ message: 'Document request created successfully', request });
  } catch (error: any) {
    console.error('Document request error:', error);
    res.status(500).json({ error: 'Failed to create document request', details: error.message });
  }
});

// Get user's document requests
app.get('/api/requests/document', authenticateToken, async (req, res) => {
  try {
    const requests = await DocumentRequest.find({ studentId: req.user.id }).sort({ dateSubmitted: -1 });
    res.json({ requests });
  } catch (error: any) {
    console.error('Get document requests error:', error);
    res.status(500).json({ error: 'Failed to get document requests', details: error.message });
  }
});

// Get all requests (for staff)
app.get('/api/requests/all', authenticateToken, async (req, res) => {
  try {
    const { role } = req.user;
    
    let requests = [];
    if (role === 'registrar' || role === 'admin') {
      requests = await DocumentRequest.find().sort({ dateSubmitted: -1 });
    } else {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    res.json({ requests });
  } catch (error: any) {
    console.error('Get all requests error:', error);
    res.status(500).json({ error: 'Failed to get requests', details: error.message });
  }
});

// Update request status
app.put('/api/requests/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    
    const request = await DocumentRequest.findOne({ id });
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    request.status = status;
    if (notes) request.notes = notes;
    request.processedDate = new Date();
    
    await request.save();
    
    // Notify student
    await createNotification(
      request.studentId, 
      'Request Status Updated', 
      `Your document request status is now: ${status}`
    );

    res.json({ message: 'Request status updated successfully', request });
  } catch (error: any) {
    console.error('Update request error:', error);
    res.status(500).json({ error: 'Failed to update request', details: error.message });
  }
});

// Registrar approve request and send to revenue
app.put('/api/requests/:id/registrar-approve', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { deliveryDays, appointmentDate } = req.body;
    
    // Check if user is registrar or admin
    if (!['registrar', 'admin'].includes((req as any).user.role)) {
      return res.status(403).json({ error: 'Unauthorized role' });
    }
    
    const request = await DocumentRequest.findOne({ id });
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Get student information
    const student = await User.findOne({ studentId: request.studentId });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Generate revenue code
    const revenueCode = `REV-${Math.floor(Math.random() * 90000) + 10000}`;
    
    // Update request with registrar approval
    request.registrarApproved = true;
    request.registrarApprovalDate = new Date();
    request.appointmentDate = appointmentDate || new Date(Date.now() + (deliveryDays || 3) * 24 * 60 * 60 * 1000);
    request.deliveryDays = deliveryDays || 3;
    request.revenueCode = revenueCode;
    request.status = 'Payment Required';
    
    await request.save();
    
    // Generate official letter content
    const officialLetter = `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; border: 2px solid #333;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="margin: 0; color: #333;">OFFICIAL LETTER</h1>
          <p style="margin: 5px 0; color: #666;">komyUNIDocsHub - Document Request Verification</p>
        </div>
        
        <div style="margin-bottom: 30px;">
          <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          <p><strong>Reference Number:</strong> ${request.id}</p>
          <p><strong>Revenue Code:</strong> <span style="font-size: 18px; color: #d63031; font-weight: bold;">${revenueCode}</span></p>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h2>Student Information:</h2>
          <p><strong>Student Name:</strong> ${student.fullName}</p>
          <p><strong>Student ID:</strong> ${student.studentId}</p>
          <p><strong>Email:</strong> ${student.email}</p>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h2>Document Request Details:</h2>
          <p><strong>Document Type:</strong> ${request.documentType}</p>
          <p><strong>Purpose:</strong> ${request.purpose}</p>
          <p><strong>Delivery Method:</strong> ${request.deliveryMethod}</p>
          <p><strong>Expected Delivery:</strong> ${deliveryDays || 3} working days</p>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h2>Payment Information:</h2>
          <p>The student is required to pay the document processing fee using the revenue code above.</p>
          <p>Payment can be made at the Revenue office or through the online payment portal.</p>
        </div>
        
        <div style="margin-top: 40px; border-top: 2px solid #333; padding-top: 20px;">
          <p><strong>Registrar Office Approval:</strong></p>
          <p>This request has been reviewed and approved by the Registrar Office.</p>
          <p style="margin-top: 20px;">_________________________</p>
          <p>Registrar Signature</p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; color: #666; font-size: 12px;">
          <p>This is an official document from komyUNIDocsHub</p>
        </div>
      </div>
    `;
    
    // Send notification to student
    await createNotification(
      request.studentId, 
      'Request Approved - Official Letter Generated', 
      `Your ${request.documentType} request has been approved. Official letter generated with Revenue Code: ${revenueCode}. Please complete payment.`
    );
    
    // Send email to student with official letter
    if (student.email) {
      await sendEmail(student.email, {
        subject: `Official Letter - Revenue Code: ${revenueCode}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #00b894 0%, #00cec9 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
              <h1>komyUNIDocsHub</h1>
              <p>Official Document Request Approval</p>
            </div>
            <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
              <h2>Request Approved - Official Letter Generated</h2>
              <p>Dear <strong>${student.fullName}</strong>,</p>
              <p>Your document request has been approved by the Registrar Office. An official letter has been generated with your revenue code.</p>
              <div style="background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0;">
                <p><strong>Document Type:</strong> ${request.documentType}</p>
                <p><strong>Revenue Code:</strong> <span style="font-size: 18px; color: #2e7d32;">${revenueCode}</span></p>
                <p><strong>Expected Delivery:</strong> ${deliveryDays || 3} working days</p>
              </div>
              <p>Please use this revenue code when making your payment at the Revenue office.</p>
              <p>The official letter is attached to this email for your records.</p>
            </div>
            <div style="margin-top: 20px; padding: 20px; background-color: white; border: 1px solid #ddd; border-radius: 10px;">
              ${officialLetter}
            </div>
            <div style="text-align: center; margin-top: 20px; color: #666;">
              <p>Best regards,<br>komyUNIDocsHub Team</p>
            </div>
          </div>
        `
      });
    }
    
    // Send to revenue department (create notification for revenue staff)
    const revenueStaff = await User.find({ role: 'revenue' });
    for (const staff of revenueStaff) {
      await createNotification(
        staff.id,
        'New Payment Verification Required',
        `Student: ${student.fullName} (ID: ${student.studentId})\nDocument: ${request.documentType}\nRevenue Code: ${revenueCode}\nOfficial letter generated. Please verify payment.`
      );
      
      // Send email to revenue staff with official letter
      if (staff.email) {
        await sendEmail(staff.email, {
          subject: `Payment Verification - ${revenueCode}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                <h1>Revenue Department</h1>
                <p>komyUNIDocsHub - Payment Verification</p>
              </div>
              <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                <h2>New Payment Verification Required</h2>
                <p>An official letter has been generated for the following document request:</p>
                <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 15px 0;">
                  <p><strong>Student Name:</strong> ${student.fullName}</p>
                  <p><strong>Student ID:</strong> ${student.studentId}</p>
                  <p><strong>Document Type:</strong> ${request.documentType}</p>
                  <p><strong>Revenue Code:</strong> <span style="font-size: 18px; color: #d63031;">${revenueCode}</span></p>
                  <p><strong>Official Letter:</strong> Generated and sent to student</p>
                </div>
                <p>Please verify payment when the student presents this revenue code.</p>
              </div>
              <div style="margin-top: 20px; padding: 20px; background-color: white; border: 1px solid #ddd; border-radius: 10px;">
                ${officialLetter}
              </div>
              <div style="text-align: center; margin-top: 20px; color: #666;">
                <p>Best regards,<br>komyUNIDocsHub System</p>
              </div>
            </div>
          `
        });
      }
    }
    
    res.json({ 
      message: 'Request approved and official letter generated successfully', 
      request,
      revenueCode,
      officialLetter
    });
  } catch (error: any) {
    console.error('Registrar approval error:', error);
    res.status(500).json({ error: 'Failed to approve request', details: error.message });
  }
});

// Update delivery method and receipt
app.put('/api/requests/:id/delivery', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { deliveryMethod, postalAddress, receiptFile } = req.body;
    
    const request = await DocumentRequest.findOne({ id });
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    // Check if user owns this request
    if (request.studentId !== (req as any).user.studentId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    // Update request with delivery information
    request.deliveryMethod = deliveryMethod;
    request.postalAddress = postalAddress;
    request.receiptFile = receiptFile;
    request.status = 'Processing';
    
    await request.save();
    
    // Send notification to student
    await createNotification(
      (req as any).user.studentId,
      'Payment & Delivery Submitted',
      `Your delivery method and receipt have been submitted to registrar staff for processing.`
    );
    
    // Send notification to registrar staff
    const registrarStaff = await User.find({ role: 'registrar' });
    for (const staff of registrarStaff) {
      await createNotification(
        staff.id,
        'Payment & Delivery Received',
        `Student: ${(req as any).user.fullName}\nDocument: ${request.documentType}\nDelivery method: ${deliveryMethod}\nReceipt uploaded.\nPlease review and process.`
      );
      
      // Send email to registrar staff
      if (staff.email) {
        await sendEmail(staff.email, {
          subject: `Payment & Delivery Received - ${request.documentType}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                <h1>Registrar Office</h1>
                <p>komyUNIDocsHub - Payment & Delivery Processing</p>
              </div>
              <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                <h2>Payment & Delivery Information Received</h2>
                <p>A student has submitted payment and delivery information:</p>
                <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 15px 0;">
                  <p><strong>Student Name:</strong> ${(req as any).user.fullName}</p>
                  <p><strong>Student ID:</strong> ${(req as any).user.studentId}</p>
                  <p><strong>Document Type:</strong> ${request.documentType}</p>
                  <p><strong>Delivery Method:</strong> ${deliveryMethod}</p>
                  <p><strong>Receipt:</strong> Uploaded</p>
                </div>
                <p>Please review this information and process the request accordingly.</p>
              </div>
              <div style="text-align: center; margin-top: 20px; color: #666;">
                <p>Best regards,<br>komyUNIDocsHub System</p>
              </div>
            </div>
          `
        });
      }
    }
    
    res.json({ 
      message: 'Payment and delivery information submitted successfully', 
      request 
    });
  } catch (error: any) {
    console.error('Delivery update error:', error);
    res.status(500).json({ error: 'Failed to update delivery information', details: error.message });
  }
});

// Create ID replacement request
app.post('/api/id-replacement', authenticateToken, async (req, res) => {
  try {
    const { reason, description, paymentReceipt, paymentMethod } = req.body;
    
    const request = new IDReplacement({
      id: generateId(),
      studentId: (req as any).user.studentId,
      studentName: (req as any).user.fullName,
      reason,
      description,
      paymentReceipt,
      status: paymentReceipt ? 'Verifying Payment' : 'Payment Required',
      dateSubmitted: new Date()
    });
    
    await request.save();
    
    // Send notification to student
    await createNotification(
      (req as any).user.studentId,
      'ID Replacement Request Submitted',
      `Your ID replacement request has been submitted and is being processed.`
    );
    
    // Send email to student
    const user = await User.findOne({ studentId: (req as any).user.studentId });
    if (user && user.email) {
      await sendEmail(user.email, {
        subject: 'ID Replacement Request Received',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
              <h1>🆔 ID Replacement Request</h1>
              <p>komyUNIDocsHub - Student Services</p>
            </div>
            <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
              <h2>Request Received</h2>
              <p>Dear <strong>${user.fullName}</strong>,</p>
              <p>Your ID replacement request has been successfully submitted and is now being processed.</p>
              <div style="background-color: #d4edda; padding: 15px; border-radius: 5px; margin: 15px 0;">
                <p><strong>Request ID:</strong> ${request.id}</p>
                <p><strong>Student ID:</strong> ${user.studentId}</p>
                <p><strong>Replacement Reason:</strong> ${reason}</p>
                <p><strong>Description:</strong> ${description}</p>
                <p><strong>Status:</strong> ${request.status}</p>
                <p><strong>Date Submitted:</strong> ${new Date().toLocaleDateString()}</p>
              </div>
              ${!paymentReceipt ? `
                <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 15px 0;">
                  <h3>📋 Next Steps:</h3>
                  <p><strong>Payment Required:</strong> Please pay the 150 ETB replacement fee and upload your payment receipt.</p>
                  <p>You can upload the receipt through the portal or visit the Student Services office.</p>
                </div>
              ` : `
                <div style="background-color: #cce5ff; padding: 15px; border-radius: 5px; margin: 15px 0;">
                  <h3>📋 Payment Received:</h3>
                  <p>Your payment receipt has been received and is being verified.</p>
                  <p>You will be notified once verification is complete.</p>
                </div>
              `}
              <p><strong>Processing Time:</strong> 3-5 working days after payment verification.</p>
              <p><strong>Contact:</strong> Student Services Office for any inquiries.</p>
            </div>
            <div style="text-align: center; margin-top: 20px; color: #666;">
              <p>Best regards,<br>komyUNIDocsHub Team</p>
            </div>
          </div>
        `
      });
    }
    
    // Send notification to registrar staff
    const registrarStaff = await User.find({ role: 'registrar' });
    for (const staff of registrarStaff) {
      await createNotification(
        staff.id,
        'New ID Replacement Request',
        `Student: ${user?.fullName || 'Unknown'} (ID: ${user?.studentId || 'Unknown'})\nReason: ${reason}\nStatus: ${request.status}`
      );
      
      // Send email to registrar staff
      if (staff.email && user) {
        await sendEmail(staff.email, {
          subject: `New ID Replacement Request - ${reason}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                <h1>Registrar Office</h1>
                <p>komyUNIDocsHub - New ID Replacement Request</p>
              </div>
              <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                <h2>New ID Replacement Request</h2>
                <p>A student has submitted an ID replacement request:</p>
                <div style="background-color: #e3f2fd; padding: 15px; border-radius: 5px; margin: 15px 0;">
                  <p><strong>Student Name:</strong> ${user.fullName}</p>
                  <p><strong>Student ID:</strong> ${user.studentId}</p>
                  <p><strong>Request ID:</strong> ${request.id}</p>
                  <p><strong>Replacement Reason:</strong> ${reason}</p>
                  <p><strong>Description:</strong> ${description}</p>
                  <p><strong>Status:</strong> ${request.status}</p>
                  <p><strong>Payment Receipt:</strong> ${paymentReceipt ? 'Uploaded' : 'Pending'}</p>
                </div>
                <p>Please review this request and proceed with the processing.</p>
              </div>
              <div style="text-align: center; margin-top: 20px; color: #666;">
                <p>Best regards,<br>komyUNIDocsHub System</p>
              </div>
            </div>
          `
        });
      }
    }
    
    res.status(201).json({ 
      message: 'ID replacement request submitted successfully', 
      request 
    });
  } catch (error: any) {
    console.error('ID replacement request error:', error);
    res.status(500).json({ error: 'Failed to submit ID replacement request', details: error.message });
  }
});

// Update ID replacement status (for registrar/admin)
app.put('/api/id-replacement/:id/status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    // Check if user is registrar or admin
    if (!['registrar', 'admin'].includes((req as any).user.role)) {
      return res.status(403).json({ error: 'Unauthorized role' });
    }
    
    const request = await IDReplacement.findOne({ id });
    if (!request) {
      return res.status(404).json({ error: 'ID replacement request not found' });
    }
    
    const oldStatus = request.status;
    request.status = status;
    
    if (status === 'Ready') {
      request.processedDate = new Date();
      
      // Send email to student that ID is ready
      const student = await User.findOne({ studentId: request.studentId });
      if (student && student.email) {
        await sendEmail(student.email, {
          subject: 'Your ID Card is Ready for Pickup!',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                <h1>🎉 ID Card Ready!</h1>
                <p>komyUNIDocsHub - Student Services</p>
              </div>
              <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                <h2>Great News!</h2>
                <p>Dear <strong>${student.fullName}</strong>,</p>
                <p>Your replacement ID card is now ready for pickup!</p>
                <div style="background-color: #d4edda; padding: 15px; border-radius: 5px; margin: 15px 0;">
                  <p><strong>Student ID:</strong> ${request.studentId}</p>
                  <p><strong>Replacement Reason:</strong> ${request.reason}</p>
                  <p><strong>Status:</strong> Ready for Pickup</p>
                  <p><strong>Processing Date:</strong> ${new Date().toLocaleDateString()}</p>
                </div>
                <p>Please visit the Student Services office during working hours to collect your ID card.</p>
                <p><strong>Required documents for pickup:</strong></p>
                <ul style="margin-left: 20px;">
                  <li>Payment receipt</li>
                  <li>Valid identification</li>
                </ul>
              </div>
              <div style="text-align: center; margin-top: 20px; color: #666;">
                <p>Best regards,<br>komyUNIDocsHub Team</p>
              </div>
            </div>
          `
        });
        
        // Create notification
        await createNotification(
          request.studentId,
          'ID Card Ready for Pickup',
          'Your replacement ID card is ready! Please visit Student Services to collect it.'
        );
      }
    }
    
    await request.save();
    res.json({ message: 'Status updated successfully', request });
  } catch (error: any) {
    console.error('Status update error:', error);
    res.status(500).json({ error: 'Failed to update status', details: error.message });
  }
});

// Generate and send request letter to revenue office
app.put('/api/requests/:id/revenue-verify', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { approved, officialReceipt } = req.body;
    
    // Check if user is revenue or admin
    if (!['revenue', 'admin'].includes((req as any).user.role)) {
      return res.status(403).json({ error: 'Unauthorized role' });
    }
    
    const request = await DocumentRequest.findOne({ id });
    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    if (approved) {
      request.status = 'Preparing';
      request.officialReceipt = officialReceipt;
      request.sentToRevenue = true;
      request.sentToRevenueDate = new Date();
      
      // Notify student
      await createNotification(
        request.studentId, 
        'Payment Verified', 
        `Your payment has been verified. Your ${request.documentType} is now being prepared. Official Receipt: ${officialReceipt}`
      );
      
      // Send email to student
      const student = await User.findOne({ studentId: request.studentId });
      if (student && student.email) {
        await sendEmail(student.email, emailTemplates.paymentVerified(
          student.fullName,
          request.documentType,
          officialReceipt
        ));
      }
      
      // Notify registrar staff
      const registrarStaff = await User.find({ role: 'registrar' });
      for (const staff of registrarStaff) {
        await createNotification(
          staff.id,
          'Payment Verified - Ready for Preparation',
          `Student: ${request.studentName} (ID: ${request.studentId})\nDocument: ${request.documentType}\nStatus: Ready for preparation`
        );
      }
    } else {
      request.status = 'Payment Required';
      
      // Notify student
      await createNotification(
        request.studentId, 
        'Payment Verification Failed', 
        `Your payment could not be verified. Please contact the revenue office.`
      );
      
      // Send email to student about failed verification
      const student = await User.findOne({ studentId: request.studentId });
      if (student && student.email) {
        await sendEmail(student.email, {
          subject: 'Payment Verification Failed',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                <h1>komyUNIDocsHub</h1>
                <p>Student Document Management System</p>
              </div>
              <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                <h2>Payment Verification Failed</h2>
                <p>Dear <strong>${student.fullName}</strong>,</p>
                <p>We were unable to verify your payment for the following document:</p>
                <div style="background-color: #f8d7da; padding: 15px; border-radius: 5px; margin: 15px 0;">
                  <p><strong>Document Type:</strong> ${request.documentType}</p>
                  <p><strong>Status:</strong> Payment Verification Failed</p>
                </div>
                <p>Please contact the Revenue office for assistance with your payment.</p>
              </div>
              <div style="text-align: center; margin-top: 20px; color: #666;">
                <p>Best regards,<br>komyUNIDocsHub Team</p>
              </div>
            </div>
          `
        });
      }
    }
    
    await request.save();
    
    res.json({ 
      message: approved ? 'Payment verified successfully' : 'Payment verification failed',
      request 
    });
  } catch (error: any) {
    console.error('Revenue verification error:', error);
    res.status(500).json({ error: 'Failed to verify payment', details: error.message });
  }
});

// --- Notification Routes ---

// Get user notifications
app.get('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ notifications });
  } catch (error: any) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Failed to get notifications', details: error.message });
  }
});

// Mark notification as read
app.put('/api/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const notification = await Notification.findOne({ id });
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    notification.read = true;
    await notification.save();

    res.json({ message: 'Notification marked as read' });
  } catch (error: any) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ error: 'Failed to mark notification as read', details: error.message });
  }
});

// --- Dashboard Stats ---

// Get dashboard stats for user
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const { role, id: userId } = req.user;
    
    if (role === 'student') {
      const documentRequests = await DocumentRequest.find({ studentId: userId });
      const idRequests = await IDReplacement.find({ studentId: userId });
      const costShareRequests = await CostShare.find({ studentId: userId });
      
      const stats = {
        total: documentRequests.length + idRequests.length + costShareRequests.length,
        pending: documentRequests.filter(r => r.status === 'Submitted').length + 
                idRequests.filter(r => r.status === 'Submitted').length +
                costShareRequests.filter(r => r.status === 'Submitted').length,
        completed: documentRequests.filter(r => r.status === 'Completed').length + 
                  idRequests.filter(r => r.status === 'Ready').length +
                  costShareRequests.filter(r => r.status === 'Verified').length
      };
      
      res.json({ stats });
    } else {
      // Staff stats
      const totalRequests = await DocumentRequest.countDocuments();
      const pendingRequests = await DocumentRequest.countDocuments({ status: 'Submitted' });
      const completedRequests = await DocumentRequest.countDocuments({ status: 'Completed' });
      
      res.json({ 
        stats: {
          total: totalRequests,
          pending: pendingRequests,
          completed: completedRequests
        }
      });
    }
  } catch (error: any) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to get dashboard stats', details: error.message });
  }
});

// --- Health Check ---
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'komyUNIDocsHub API is running',
    timestamp: new Date().toISOString()
  });
});

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`🚀 komyUNIDocsHub server running on port ${PORT}`);
  console.log(`📊 MongoDB URI: ${MONGODB_URI}`);
  console.log(`🔐 JWT Secret configured`);
});

export default app;
