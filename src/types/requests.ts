export interface ClearanceRequest {
  id: string;
  studentId: string;
  studentName: string;
  department: string;
  program: string;
  graduationYear: string;
  phoneNumber: string;
  email: string;
  libraryStatus: 'Pending' | 'Cleared' | 'Not Cleared';
  dormitoryStatus: 'Pending' | 'Cleared' | 'Not Cleared';
  cafeteriaStatus: 'Pending' | 'Cleared' | 'Not Cleared';
  financeStatus: 'Pending' | 'Cleared' | 'Not Cleared';
  departmentStatus: 'Pending' | 'Cleared' | 'Not Cleared';
  laboratoryStatus: 'Pending' | 'Cleared' | 'Not Cleared';
  learningResourcesStatus: 'Pending' | 'Cleared' | 'Not Cleared';
  registrarApproval: 'Pending' | 'Approved' | 'Rejected';
  registrarSignature?: string;
  registrarDate?: string;
  status: 'Draft' | 'Submitted' | 'Processing' | 'Completed' | 'Rejected';
  dateSubmitted: string;
}

export interface DocumentRequest {
  id: string;
  studentId: string;
  studentName: string;
  department: string;
  program: string;
  graduationYear: string;
  email: string;
  phoneNumber: string;
  documentType: 'Transcript' | 'Temporary Certificate' | 'Diploma' | 'Recommendation Letter' | 'Enrollment Verification';
  purpose: string;
  deliveryMethod: 'Email' | 'Postal Service' | 'Office Pickup';
  postalAddress?: {
    country: string;
    city: string;
    street: string;
    postalCode: string;
  };
  declaration: boolean;
  status: 'Submitted' | 'Payment Required' | 'Verifying Payment' | 'Preparing' | 'Sent' | 'Completed' | 'Rejected';
  paymentReceipt?: string;
  officialReceipt?: string;
  trackingNumber?: string;
  documentFile?: string;
  dateSubmitted: string;
  revenueStatus?: 'Pending' | 'Approved' | 'Rejected';
  estimatedDeliveryDate?: string;
  notifications?: string[];
}

export interface IDReplacementRequest {
  id: string;
  studentId: string;
  studentName: string;
  department: string;
  program: string;
  yearOfStudy: string;
  phoneNumber: string;
  email: string;
  reason: 'Lost' | 'Damaged' | 'Stolen';
  description: string;
  supportingEvidence?: string; // photo or police report
  photoId?: string;
  paymentMethod: 'Telebirr' | 'Bank Payment';
  paymentReceipt?: string;
  officialReceipt?: string;
  status: 'Submitted' | 'Verifying Payment' | 'In Production' | 'Ready' | 'Completed' | 'Rejected';
  approvalStatus: 'Pending' | 'Approved' | 'Rejected';
  registrarSignature?: string;
  registrarDate?: string;
  dateSubmitted: string;
  revenueStatus?: 'Pending' | 'Approved' | 'Rejected';
  estimatedDeliveryDate?: string;
  notifications?: string[];
}

export interface CostShareRequest {
  id: string;
  studentId: string;
  studentName: string;
  department: string;
  program: string;
  graduationYear: string;
  phoneNumber: string;
  email: string;
  admissionYear: string;
  governmentSponsored: boolean;
  costShareStatus: 'Fully Paid' | 'Not Paid' | 'Payment In Progress';
  paymentReceipt?: string;
  bankConfirmation?: string;
  financeReview: 'Pending' | 'Verified' | 'Not Found';
  financeStaffName?: string;
  financeSignature?: string;
  financeDate?: string;
  status: 'Submitted' | 'Verifying' | 'Verified' | 'Rejected';
  dateSubmitted: string;
}

export type AllRequests = {
  clearance: ClearanceRequest[];
  document: DocumentRequest[];
  idReplacement: IDReplacementRequest[];
  costShare: CostShareRequest[];
};