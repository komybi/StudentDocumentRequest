import mongoose from 'mongoose';

// User Schema
const userSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  studentId: { type: String, required: true, unique: true }, // Only store ID
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'registrar', 'revenue', 'admin'], default: 'student' },
  createdAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
});

// Document Request Schema
const documentRequestSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  studentId: { type: String, required: true, ref: 'User' },
  studentName: { type: String, required: true },
  documentType: { 
    type: String, 
    enum: ['Transcript', 'Temporary Certificate', 'Diploma', 'Recommendation Letter', 'Enrollment Verification'],
    required: true 
  },
  purpose: { type: String, required: true },
  deliveryMethod: { 
    type: String, 
    enum: ['Email', 'Postal Service', 'Office Pickup'],
    required: true 
  },
  costShareRequired: { type: Boolean, default: false },
  costShareReceipt: { type: String }, // Payment receipt upload
  status: { 
    type: String, 
    enum: ['Submitted', 'Payment Required', 'Verifying Payment', 'Preparing', 'Sent', 'Completed'],
    default: 'Submitted' 
  },
  paymentReceipt: { type: String },
  officialReceipt: { type: String },
  dateSubmitted: { type: Date, default: Date.now },
  processedDate: { type: Date },
  appointmentDate: { type: Date },
  deliveryDays: { type: Number },
  revenueCode: { type: String },
  registrarApproved: { type: Boolean, default: false },
  registrarApprovalDate: { type: Date },
  sentToRevenue: { type: Boolean, default: false },
  sentToRevenueDate: { type: Date },
  notes: { type: String }
});

// ID Replacement Request Schema
const idReplacementSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  studentId: { type: String, required: true, ref: 'User' },
  studentName: { type: String, required: true },
  reason: { 
    type: String, 
    enum: ['Lost', 'Damaged', 'Stolen'],
    required: true 
  },
  description: { type: String, required: true },
  paymentReceipt: { type: String },
  status: { 
    type: String, 
    enum: ['Submitted', 'Verifying Payment', 'In Production', 'Ready'],
    default: 'Submitted' 
  },
  dateSubmitted: { type: Date, default: Date.now },
  processedDate: { type: Date },
  notes: { type: String }
});

// Cost Share Request Schema
const costShareSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  studentId: { type: String, required: true, ref: 'User' },
  studentName: { type: String, required: true },
  admissionYear: { type: String, required: true },
  graduationYear: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['Submitted', 'Verifying', 'Verified'],
    default: 'Submitted' 
  },
  costShareStatus: { 
    type: String, 
    enum: ['Fully Paid', 'Not Paid', 'Payment In Progress'],
    default: 'Not Paid' 
  },
  verificationStatus: { 
    type: String, 
    enum: ['Pending', 'Verified', 'Not Found'],
    default: 'Pending' 
  },
  financeReview: { type: String },
  financeDate: { type: Date },
  dateSubmitted: { type: Date, default: Date.now },
  notes: { type: String }
});

// Clearance Request Schema
const clearanceSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  studentId: { type: String, required: true, ref: 'User' },
  studentName: { type: String, required: true },
  libraryStatus: { 
    type: String, 
    enum: ['Pending', 'Cleared', 'Not Cleared'],
    default: 'Pending' 
  },
  dormitoryStatus: { 
    type: String, 
    enum: ['Pending', 'Cleared', 'Not Cleared'],
    default: 'Pending' 
  },
  cafeteriaStatus: { 
    type: String, 
    enum: ['Pending', 'Cleared', 'Not Cleared'],
    default: 'Pending' 
  },
  financeStatus: { 
    type: String, 
    enum: ['Pending', 'Cleared', 'Not Cleared'],
    default: 'Pending' 
  },
  departmentStatus: { 
    type: String, 
    enum: ['Pending', 'Cleared', 'Not Cleared'],
    default: 'Pending' 
  },
  laboratoryStatus: { 
    type: String, 
    enum: ['Pending', 'Cleared', 'Not Cleared'],
    default: 'Pending' 
  },
  learningResourcesStatus: { 
    type: String, 
    enum: ['Pending', 'Cleared', 'Not Cleared'],
    default: 'Pending' 
  },
  registrarApproval: { 
    type: String, 
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending' 
  },
  status: { 
    type: String, 
    enum: ['Submitted', 'Processing', 'Completed'],
    default: 'Submitted' 
  },
  dateSubmitted: { type: Date, default: Date.now },
  completedDate: { type: Date },
  notes: { type: String }
});

// Notification Schema
const notificationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true, ref: 'User' },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['info', 'success', 'warning', 'error'],
    default: 'info' 
  },
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  relatedRequestId: { type: String }
});

export const User = mongoose.model('User', userSchema);
export const DocumentRequest = mongoose.model('DocumentRequest', documentRequestSchema);
export const IDReplacement = mongoose.model('IDReplacement', idReplacementSchema);
export const CostShare = mongoose.model('CostShare', costShareSchema);
export const Clearance = mongoose.model('Clearance', clearanceSchema);
export const Notification = mongoose.model('Notification', notificationSchema);