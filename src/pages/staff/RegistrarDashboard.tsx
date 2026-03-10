import React, { useState } from 'react';
import { useRequests } from '../../context/RequestContext';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';
import { 
  Users, 
  FileCheck, 
  Clock, 
  AlertCircle, 
  ChevronRight, 
  Search, 
  Filter, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  Send, 
  ExternalLink,
  Mail,
  Truck,
  Building,
  Calendar,
  DollarSign,
  FileText,
  Image as ImageIcon,
  X,
  ZoomIn,
  Loader2,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { verify, detectTransactionId } from './cbe-verifier';

const RegistrarDashboard: React.FC = () => {
  const { requests, updateRequestStatus, addNotification } = useRequests();
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | 'Pending' | 'Approved' | 'Rejected' | 'Verifying Payment' | 'Payment Required' | 'Verifying' | 'Draft' | 'Submitted' | 'Processing' | 'Preparing' | 'Sent' | 'In Production' | 'Ready' | 'Verified' | 'Completed'>('all');
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [showPaymentChecker, setShowPaymentChecker] = useState(false);

  // CBE verification states
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [detectedTransactionId, setDetectedTransactionId] = useState('');
  const [manualTransactionId, setManualTransactionId] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);

  // Flatten all requests for a unified view
  const allRequests = [
    ...requests.clearance.map(r => ({ ...r, type: 'Clearance' })),
    ...requests.document.map(r => ({ ...r, type: 'Document' })),
    ...requests.idReplacement.map(r => ({ ...r, type: 'ID Replacement' })),
    ...requests.costShare.map(r => ({ ...r, type: 'Cost Share' }))
  ].sort((a, b) => new Date(b.dateSubmitted).getTime() - new Date(a.dateSubmitted).getTime());

  const filteredRequests = allRequests.filter(req => {
    const matchesFilter = filter === 'all' || 
                          (req.status as string) === filter || 
                          (req as any).registrarApproval === filter;
    const matchesSearch = req.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          req.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          req.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const stats = {
    total: allRequests.length,
    pending: allRequests.filter(r => r.status === 'Submitted' || r.status === 'Processing').length,
    completed: allRequests.filter(r => r.status === 'Completed' || (r as any).registrarApproval === 'Approved').length,
  };

  const handleSendEmail = async () => {
    try {
      let emailContent;
      
      // Different email content based on request type
      if (selectedRequest.type === 'ID Replacement') {
        emailContent = {
          subject: `ID Replacement Request Update - ${selectedRequest.id}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                <h1>komyUNIDocsHub</h1>
                <p>Student Document Management System</p>
              </div>
              <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                <h2>Your ID Replacement Request Update</h2>
                <p>Dear <strong>${selectedRequest.studentName}</strong>,</p>
                <p>Your ID replacement request has been reviewed by the Registrar office:</p>
                <div style="background-color: #ede9fe; padding: 15px; border-radius: 5px; margin: 15px 0;">
                  <p><strong>Request ID:</strong> ${selectedRequest.id}</p>
                  <p><strong>Reason:</strong> ${selectedRequest.reason}</p>
                  <p><strong>Description:</strong> ${selectedRequest.description}</p>
                  <p><strong>Payment Method:</strong> ${selectedRequest.paymentMethod}</p>
                  <p><strong>Status:</strong> <span style="color: #7c3aed; font-weight: bold;">Under Review</span></p>
                </div>
                <p>Your ID replacement request is currently being processed. You will receive further notifications about the processing timeline and delivery details.</p>
                <p><strong>Next Steps:</strong></p>
                <ul style="color: #666; margin-left: 20px;">
                  <li>Payment verification will be completed</li>
                  <li>ID card will be processed and prepared</li>
                  <li>You will be notified when ready for collection or delivery</li>
                </ul>
              </div>
              <div style="text-align: center; margin-top: 20px; color: #666;">
                <p>Best regards,<br>komyUNIDocsHub Team</p>
              </div>
            </div>
          `
        };
      } else {
        // Default email for other request types
        emailContent = {
          subject: `Document Request Update - ${selectedRequest.id}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                <h1>komyUNIDocsHub</h1>
                <p>Student Document Management System</p>
              </div>
              <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                <h2>Your Document Request Update</h2>
                <p>Dear <strong>${selectedRequest.studentName}</strong>,</p>
                <p>Your document request has been reviewed by the Registrar office:</p>
                <div style="background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0;">
                  <p><strong>Request ID:</strong> ${selectedRequest.id}</p>
                  <p><strong>Document Type:</strong> ${selectedRequest.documentType}</p>
                  <p><strong>Purpose:</strong> ${selectedRequest.purpose}</p>
                  <p><strong>Delivery Method:</strong> ${selectedRequest.deliveryMethod}</p>
                  <p><strong>Status:</strong> <span style="color: #059669; font-weight: bold;">Under Review</span></p>
                </div>
                <p>Your request is currently being processed. You will receive further notifications about payment requirements and delivery details.</p>
                <p><strong>Next Steps:</strong></p>
                <ul style="color: #666; margin-left: 20px;">
                  <li>You will receive a revenue code for payment processing</li>
                  <li>After payment verification, your document will be prepared</li>
                  <li>You will be notified when your document is ready for collection or delivery</li>
                </ul>
              </div>
              <div style="text-align: center; margin-top: 20px; color: #666;">
                <p>Best regards,<br>komyUNIDocsHub Team</p>
              </div>
            </div>
          `
        };
      }

      const emailResponse = await fetch('http://localhost:5001/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({
          to: selectedRequest.email,
          subject: emailContent.subject,
          html: emailContent.html
        })
      });

      if (emailResponse.ok) {
        console.log('✅ Email sent successfully to student');
        toast.success('Email sent to student successfully!');
      } else {
        console.error('❌ Failed to send email to student');
        toast.error('Failed to send email to student');
      }
    } catch (emailError) {
      console.error('❌ Email sending error:', emailError);
      toast.error('Failed to send email to student');
    }
    
    // Also add notification to the system
    const key = selectedRequest.type === 'Clearance' ? 'clearance' : 
                selectedRequest.type === 'Document' ? 'document' : 
                selectedRequest.type === 'ID Replacement' ? 'idReplacement' : 'costShare';
    const message = `Dear ${selectedRequest.studentName}, your request ${selectedRequest.id} has been received and is being processed. You will receive your ID/document within 3 days.`;
    addNotification(key as any, selectedRequest.id, message);
  };

  const handleTransactionChecker = () => {
    setShowPaymentChecker(true);
  };

  const handleVerifyPayment = (approved: boolean) => {
    const key = selectedRequest.type === 'Clearance' ? 'clearance' : 
                selectedRequest.type === 'Document' ? 'document' : 
                selectedRequest.type === 'ID Replacement' ? 'idReplacement' : 'costShare';
    
    const updates: any = {
      revenueStatus: approved ? 'Approved' : 'Rejected',
      officialReceipt: approved ? `REC-${Math.floor(Math.random() * 90000) + 10000}` : undefined
    };

    if (selectedRequest.type === 'Cost Share') {
      updates.status = approved ? 'Verified' : 'Rejected';
      updates.financeReview = approved ? 'Verified' : 'Not Found';
      updates.financeDate = new Date().toISOString();
    } else {
      updates.status = approved ? 'Approved' : 'Rejected';
    }

    updateRequestStatus(key as any, selectedRequest.id, updates);
    
    const message = approved 
      ? `MR ${selectedRequest.studentName}, your payment for request ${selectedRequest.id} has been verified and approved. Your request is now being processed.`
      : `MR ${selectedRequest.studentName}, your payment for request ${selectedRequest.id} could not be verified. Please contact the finance office.`;
    
    addNotification(key as any, selectedRequest.id, message);
    toast.success(approved ? 'Payment verified successfully' : 'Payment rejected');
    setShowPaymentChecker(false);
    setSelectedRequest(null);
    // Reset verification states
    resetVerificationStates();
  };

  const handleAction = (type: string, id: string, status: string) => {
    const key = type === 'Clearance' ? 'clearance' : 
                type === 'Document' ? 'document' : 
                type === 'ID Replacement' ? 'idReplacement' : 'costShare';
    
    const updates: any = { status };
    if (status === 'Approved') updates.registrarApproval = 'Approved';
    if (status === 'Rejected') updates.registrarApproval = 'Rejected';

    updateRequestStatus(key as any, id, updates);
    toast.success(`Request ${id} marked as ${status}`);
    setSelectedRequest(null);
  };

  const handleNotifyDelivery = async () => {
    if (!deliveryDate) return toast.error('Please select a delivery date');
    
    const key = selectedRequest.type === 'ID Replacement' ? 'idReplacement' : 
                selectedRequest.type === 'Document' ? 'document' : 'costShare';
    
    updateRequestStatus(key as any, selectedRequest.id, { 
      estimatedDeliveryDate: deliveryDate,
      status: 'Processing'
    });
    
    // Send email notification to student
    try {
      const emailResponse = await fetch('http://localhost:5001/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          to: selectedRequest.email,
          studentName: selectedRequest.studentName,
          requestId: selectedRequest.id,
          deliveryDate: deliveryDate,
          useTemplate: 'idProcessingNotification'
        })
      });

      if (emailResponse.ok) {
        console.log('✅ Delivery notification email sent successfully');
        toast.success('Student notified via email about delivery date!');
      } else {
        console.error('❌ Failed to send delivery notification email');
        toast.success('Delivery date set! (Email notification failed)');
      }
    } catch (emailError) {
      console.error('❌ Email sending error:', emailError);
      toast.success('Delivery date set! (Email notification failed)');
    }
    
    // Also add notification to the system
    const message = `Your ${selectedRequest.type} is being processed and will be delivered on ${new Date(deliveryDate).toLocaleDateString()}. It should arrive within one week.`;
    addNotification(key as any, selectedRequest.id, message);
    
    setShowDeliveryModal(false);
    setSelectedRequest(null);
  };

  const openReceiptFullScreen = (receipt: string) => {
    setReceiptImage(receipt);
    setShowReceiptModal(true);
  };

  const handleForwardToRevenue = async () => {
    if (!selectedRequest) return;

    // Generate and display the formal letter
    const letterHtml = generateFormalLetter(selectedRequest);

    const win = window.open('', '_blank');
    if (win) {
      win.document.write(letterHtml);
      win.document.close();
      win.focus();
    } else {
      toast.error('Pop-up blocked. Please allow pop-ups to view the letter.');
    }

    // Send email notification to Revenue office
    try {
      const emailResponse = await fetch('http://localhost:5001/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({
          to: 'revenue@komyunidocshub.com', // Revenue office email
          subject: `Formal Request Forward - ${selectedRequest.documentType} - ${selectedRequest.id}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
              <div style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                <h1>komyUNIDocsHub</h1>
                <p>Revenue Office</p>
              </div>
              <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                <h2>Formal Request Forwarded</h2>
                <p>Dear Revenue Office,</p>
                <p>The Registrar office has forwarded the following document request for your processing:</p>
                <div style="background-color: #ede9fe; padding: 15px; border-radius: 5px; margin: 15px 0;">
                  <p><strong>Student Name:</strong> ${selectedRequest.studentName}</p>
                  <p><strong>Student ID:</strong> ${selectedRequest.studentId}</p>
                  <p><strong>Document Type:</strong> ${selectedRequest.documentType}</p>
                  <p><strong>Request ID:</strong> ${selectedRequest.id}</p>
                  <p><strong>Purpose:</strong> ${selectedRequest.purpose}</p>
                  <p><strong>Delivery Method:</strong> ${selectedRequest.deliveryMethod}</p>
                  <p><strong>Department:</strong> ${selectedRequest.department}</p>
                  <p><strong>Program:</strong> ${selectedRequest.program}</p>
                </div>
                <p><strong>Required Action:</strong></p>
                <ol style="color: #666; margin-left: 20px;">
                  <li>Generate a revenue code for this request</li>
                  <li>Send the revenue code to the student</li>
                  <li>Process payment verification when student presents the code</li>
                  <li>Update the system with payment status</li>
                </ol>
                <p>A formal request letter has been generated with complete student and request details for your records.</p>
                <p><strong>Important:</strong> Please process this request promptly as the student is waiting for payment instructions.</p>
              </div>
              <div style="text-align: center; margin-top: 20px; color: #666;">
                <p>Best regards,<br>komyUNIDocsHub Registrar Office</p>
              </div>
            </div>
          `
        })
      });

      if (emailResponse.ok) {
        console.log('✅ Email sent successfully to Revenue office');
        toast.success('Request forwarded to Revenue office! Email notification sent.');
      } else {
        console.error('❌ Failed to send email to Revenue office');
        toast.success('Request forwarded to Revenue office! (Email notification failed)');
      }
    } catch (emailError) {
      console.error('❌ Email sending error:', emailError);
      toast.success('Request forwarded to Revenue office! (Email notification failed)');
    }

    // Update request status
    const key = selectedRequest.type === 'Document' ? 'document' : '';
    if (key) {
      updateRequestStatus(key, selectedRequest.id, {
        forwardedToRevenue: true,
        revenueForwardedDate: new Date().toISOString(),
      });
    }

    toast.success('Request forwarded to Revenue Office. Formal letter generated.');
  };

  const generateFormalLetter = (request: any) => {
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Formal Request Letter - ${request.id}</title>
        <style>
          body { font-family: 'Times New Roman', serif; margin: 2rem; line-height: 1.6; }
          .header { text-align: center; margin-bottom: 2rem; }
          .header h1 { margin: 0; font-size: 1.8rem; }
          .header p { margin: 0; font-size: 1rem; color: #333; }
          .date { text-align: right; margin-bottom: 2rem; }
          .subject { font-weight: bold; margin-bottom: 1rem; }
          .content { margin-bottom: 2rem; }
          .signature { margin-top: 3rem; }
          table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
          th, td { border: 1px solid #000; padding: 0.5rem; text-align: left; }
          th { background: #f0f0f0; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>University Registrar</h1>
          <p>Office of the Registrar</p>
          <p>Student Services Building</p>
        </div>
        <div class="date">
          <p>${today}</p>
        </div>
        <div class="subject">
          <p>RE: Formal Request for Document – ${request.documentType || 'Document'}</p>
        </div>
        <div class="content">
          <p>To the Revenue Office,</p>
          <p>This is to formally forward the following student request for your necessary action and record‑keeping.</p>
          <h3>Student Information</h3>
          <table>
            <tr><th>Name</th><td>${request.studentName}</td></tr>
            <tr><th>Student ID</th><td>${request.studentId}</td></tr>
            <tr><th>Program</th><td>${request.program || 'N/A'}</td></tr>
            <tr><th>Department</th><td>${request.department || 'N/A'}</td></tr>
            <tr><th>Email</th><td>${request.email}</td></tr>
            <tr><th>Phone</th><td>${request.phoneNumber}</td></tr>
          </table>
          <h3>Request Details</h3>
          <table>
            <tr><th>Request ID</th><td>${request.id}</td></tr>
            <tr><th>Document Type</th><td>${request.documentType || 'N/A'}</td></tr>
            <tr><th>Purpose</th><td>${request.purpose || 'N/A'}</td></tr>
            <tr><th>Delivery Method</th><td>${request.deliveryMethod || 'N/A'}</td></tr>
            ${request.postalAddress ? `
            <tr><th>Postal Address</th><td>${request.postalAddress.street}, ${request.postalAddress.city}, ${request.postalAddress.country} (${request.postalAddress.postalCode})</td></tr>
            ` : ''}
            <tr><th>Date Submitted</th><td>${new Date(request.dateSubmitted).toLocaleDateString()}</td></tr>
            <tr><th>Current Status</th><td>${request.status}</td></tr>
          </table>
          <p>The request has been reviewed and approved by the Registrar’s Office. Please process the necessary documentation and coordinate with the student for collection or delivery.</p>
          <p>Should you require any further information, please contact the Registrar’s Office.</p>
        </div>
        <div class="signature">
          <p>Sincerely,</p>
          <p><strong>Registrar’s Office</strong></p>
          <p>University Registrar</p>
        </div>
      </body>
      </html>
    `;
  };

  // Reset CBE verification states
  const resetVerificationStates = () => {
    setVerificationLoading(false);
    setDetectedTransactionId('');
    setManualTransactionId('');
    setAccountNumber('');
    setVerificationResult(null);
    setVerificationError(null);
  };

  // Auto-verify with CBE
  const handleAutoVerify = async () => {
    if (!selectedRequest?.paymentReceipt) {
      toast.error('No payment receipt available');
      return;
    }

    setVerificationLoading(true);
    setVerificationResult(null);
    setVerificationError(null);

    try {
      // 1. Detect transaction ID from receipt image
      const detection = await detectTransactionId(selectedRequest.paymentReceipt, {
        googleVisionAPIKey: process.env.REACT_APP_GOOGLE_VISION_API_KEY || '', // ensure this is set
      });

      if (!detection) {
        setVerificationError('Could not detect transaction ID from the receipt. Please enter it manually.');
        setVerificationLoading(false);
        return;
      }

      setDetectedTransactionId(detection.value);
      setManualTransactionId(detection.value);

      // 2. Verify the transaction with CBE
      const verification = await verify({
        transactionId: detection.value,
        accountNumberOfSenderOrReceiver: accountNumber || selectedRequest?.studentId || '', // fallback
        cbeVerificationUrl: process.env.REACT_APP_CBE_VERIFICATION_URL || 'https://cbe-verification.example.com',
      });

      if (verification.isRight) {
        setVerificationResult(verification.value);
        toast.success('Transaction verified successfully');
        
        // Send email notification to student
        try {
          let emailContent;
          
          // Different email content based on request type
          if (selectedRequest.type === 'ID Replacement') {
            emailContent = {
              subject: `ID Replacement Payment Verified - ${selectedRequest.id}`,
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                  <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                    <h1>komyUNIDocsHub</h1>
                    <p>Student Document Management System</p>
                  </div>
                  <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                    <h2>ID Replacement Payment Verified Successfully!</h2>
                    <p>Dear <strong>${selectedRequest.studentName}</strong>,</p>
                    <p>Great news! Your ID replacement payment has been successfully verified:</p>
                    <div style="background-color: #ede9fe; padding: 15px; border-radius: 5px; margin: 15px 0;">
                      <p><strong>Request ID:</strong> ${selectedRequest.id}</p>
                      <p><strong>Reason:</strong> ${selectedRequest.reason}</p>
                      <p><strong>Description:</strong> ${selectedRequest.description}</p>
                      <p><strong>Transaction ID:</strong> ${verification.value.transactionId}</p>
                      <p><strong>Amount:</strong> ${verification.value.amount} ${verification.value.currency}</p>
                      <p><strong>Payment Method:</strong> ${selectedRequest.paymentMethod}</p>
                      <p><strong>Status:</strong> <span style="color: #7c3aed; font-weight: bold;">Payment Verified</span></p>
                    </div>
                    <p>Your ID replacement request is now being processed. The payment verification is complete and your ID card will be prepared for collection or delivery.</p>
                    <p><strong>Next Steps:</strong></p>
                    <ul style="color: #666; margin-left: 20px;">
                      <li>Your ID card will be processed and prepared</li>
                      <li>You will receive a delivery notification with estimated date</li>
                      <li>You will be notified when ready for collection or delivery</li>
                      <li>Please keep your payment receipt for collection</li>
                    </ul>
                    <div style="background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #10b981;">
                      <p style="margin: 0; font-weight: bold; color: #059669;">
                        Mr/Mrs ${selectedRequest.studentName}, your ID replacement payment has been verified and your request is now being processed. Your new ID card will be ready soon!
                      </p>
                    </div>
                  </div>
                  <div style="text-align: center; margin-top: 20px; color: #666;">
                    <p>Best regards,<br>komyUNIDocsHub Team</p>
                  </div>
                </div>
              `
            };
          } else {
            // Default email for other request types
            emailContent = {
              subject: `Payment Verification Successful - ${selectedRequest.id}`,
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                  <div style="background: linear-gradient(135deg, #00b894 0%, #00cec9 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
                    <h1>komyUNIDocsHub</h1>
                    <p>Student Document Management System</p>
                  </div>
                  <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
                    <h2>Payment Verification Successful</h2>
                    <p>Dear <strong>${selectedRequest.studentName}</strong>,</p>
                    <p>Great news! Your payment has been successfully verified:</p>
                    <div style="background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0;">
                      <p><strong>Request ID:</strong> ${selectedRequest.id}</p>
                      <p><strong>Transaction ID:</strong> ${verification.value.transactionId}</p>
                      <p><strong>Amount:</strong> ${verification.value.amount} ${verification.value.currency}</p>
                      <p><strong>Status:</strong> Verified</p>
                    </div>
                    <p>Your request is now being processed and you will receive updates on its progress.</p>
                  </div>
                  <div style="text-align: center; margin-top: 20px; color: #666;">
                    <p>Best regards,<br>komyUNIDocsHub Team</p>
                  </div>
                </div>
              `
            };
          }

          const emailResponse = await fetch('http://localhost:5001/api/send-email', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}` 
            },
            body: JSON.stringify({
              to: selectedRequest.email,
              subject: emailContent.subject,
              html: emailContent.html
            })
          });

          if (emailResponse.ok) {
            console.log('✅ Email sent successfully to student');
          } else {
            console.error('❌ Failed to send email to student');
          }
        } catch (emailError) {
          console.error('❌ Email sending error:', emailError);
        }
      } else {
        setVerificationError(`Verification failed: ${(verification.value as any).type} - ${(verification.value as any).message || ''}`);
      }
    } catch (error: any) {
      setVerificationError(`Unexpected error: ${error.message}`);
    } finally {
      setVerificationLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-4 md:p-8">
      <header className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Registrar Administration</h1>
            <p className="text-gray-500">Manage student requests and university clearances</p>
          </div>
          <div className="flex gap-4">
             <StatCard label="Pending" value={stats.pending} icon={<Clock className="text-orange-500" />} />
             <StatCard label="Completed" value={stats.completed} icon={<CheckCircle2 className="text-green-500" />} />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          {/* Controls */}
          <div className="p-4 border-b flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search by name, ID or request code..." 
                className="w-full pl-10 pr-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select 
                className="border-none bg-transparent font-medium text-sm outline-none"
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
              >
                <option value="all">All Status</option>
                <option value="Submitted">New Requests</option>
                <option value="Verifying Payment">Verifying Payment</option>
                <option value="Payment Required">Payment Required</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Request ID</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Student</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-mono text-sm font-medium text-blue-600">{req.id}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-gray-900">{req.studentName}</span>
                        <span className="text-xs text-gray-500">{req.studentId}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(req.type)}`}>
                        {req.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(req.dateSubmitted).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => setSelectedRequest(req)}
                        className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredRequests.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      No requests found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedRequest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRequest(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b flex items-center justify-between bg-gray-50">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedRequest.type} Request</h2>
                  <p className="text-sm text-gray-500">ID: {selectedRequest.id}</p>
                </div>
                <button onClick={() => setSelectedRequest(null)} className="p-2 hover:bg-gray-200 rounded-full">
                  <XCircle className="w-6 h-6 text-gray-400" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                {/* Information Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <InfoItem label="Full Name" value={selectedRequest.studentName} />
                  <InfoItem label="Student ID" value={selectedRequest.studentId} />
                  <InfoItem label="Department" value={selectedRequest.department} />
                  <InfoItem label="Program" value={selectedRequest.program} />
                  <InfoItem label="Phone" value={selectedRequest.phoneNumber} />
                  <InfoItem label="Email" value={selectedRequest.email} />
                </div>

                {/* Receipt View */}
                {selectedRequest.paymentReceipt && (
                  <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                    <h3 className="text-sm font-bold text-emerald-800 mb-3 flex items-center gap-2">
                      <DollarSign size={16} /> Student Payment Receipt
                    </h3>
                    <div className="flex items-center gap-4">
                       <div 
                         className="w-32 h-32 bg-white rounded-lg border flex items-center justify-center overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                         onClick={() => openReceiptFullScreen(selectedRequest.paymentReceipt)}
                       >
                         {selectedRequest.paymentReceipt.startsWith('data:image') ? (
                           <img src={selectedRequest.paymentReceipt} className="w-full h-full object-cover" alt="Receipt" />
                         ) : (
                           <FileText className="text-emerald-500" size={40} />
                         )}
                       </div>
                       <div className="space-y-2">
                          <p className="text-xs font-semibold text-emerald-700">Payment Method: {selectedRequest.paymentMethod || 'Telebirr'}</p>
                          <p className="text-xs text-emerald-600">Status: {selectedRequest.revenueStatus === 'Approved' ? 'Verified by Revenue' : 'Pending Verification'}</p>
                          <button 
                            onClick={() => openReceiptFullScreen(selectedRequest.paymentReceipt)}
                            className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
                          >
                             <ExternalLink size={12} /> View Full Size
                          </button>
                       </div>
                    </div>
                  </div>
                )}

                {/* Specific Fields */}
                {selectedRequest.type === 'Clearance' && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900 border-b pb-2">Department Clearance Status</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <ClearanceItem label="Library" status={selectedRequest.libraryStatus} />
                      <ClearanceItem label="Dormitory" status={selectedRequest.dormitoryStatus} />
                      <ClearanceItem label="Cafeteria" status={selectedRequest.cafeteriaStatus} />
                      <ClearanceItem label="Finance" status={selectedRequest.financeStatus} />
                      <ClearanceItem label="Laboratory" status={selectedRequest.laboratoryStatus} />
                      <ClearanceItem label="Resources" status={selectedRequest.learningResourcesStatus} />
                    </div>
                  </div>
                )}

                {selectedRequest.type === 'Document' && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900 border-b pb-2">Request Particulars</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <InfoItem label="Document Type" value={selectedRequest.documentType} />
                      <InfoItem label="Purpose" value={selectedRequest.purpose} />
                      <InfoItem label="Delivery" value={selectedRequest.deliveryMethod} />
                      {selectedRequest.postalAddress && (
                        <div className="col-span-2 p-4 bg-blue-50 rounded-lg">
                          <p className="text-sm font-semibold text-blue-900 mb-1">Postal Address</p>
                          <p className="text-sm text-blue-800">
                            {selectedRequest.postalAddress.street}, {selectedRequest.postalAddress.city}, {selectedRequest.postalAddress.country} ({selectedRequest.postalAddress.postalCode})
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {selectedRequest.type === 'ID Replacement' && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900 border-b pb-2">Replacement Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <InfoItem label="Reason" value={selectedRequest.reason} />
                      <InfoItem label="Description" value={selectedRequest.description} />
                    </div>
                  </div>
                )}

                {/* Action Footer */}
                <div className="pt-6 border-t mt-auto">
                  <div className="flex flex-wrap gap-4 justify-between items-center">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleSendEmail()}
                        className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Mail className="w-4 h-4" /> Send Email
                      </button>
                      <button 
                        onClick={() => handleTransactionChecker()}
                        className="flex items-center gap-2 px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        <Send className="w-4 h-4" /> Transaction Checker
                      </button>
                      {selectedRequest.type === 'Document' && (
                        <button 
                          onClick={handleForwardToRevenue}
                          className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                          <Building className="w-4 h-4" /> Forward to Revenue
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleAction(selectedRequest.type, selectedRequest.id, 'Approved')}
                        className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" /> Approve
                      </button>
                      <button 
                         onClick={() => handleAction(selectedRequest.type, selectedRequest.id, 'Rejected')}
                        className="flex items-center gap-2 px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                    </div>
                    <div className="flex gap-2">
                       {selectedRequest.type === 'ID Replacement' && selectedRequest.paymentReceipt && (
                         <button 
                           onClick={() => setShowDeliveryModal(true)}
                           className="flex items-center gap-2 px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                         >
                           <Truck className="w-4 h-4" /> Set Delivery Date
                         </button>
                       )}
                       
                       {selectedRequest.type === 'Document' && selectedRequest.deliveryMethod === 'Email' && selectedRequest.status === 'Approved' && (
                          <button 
                            onClick={() => handleAction(selectedRequest.type, selectedRequest.id, 'Sent')}
                            className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                          >
                            <Mail className="w-4 h-4" /> Send via Email
                          </button>
                       )}

                       {selectedRequest.deliveryMethod === 'Postal Service' && selectedRequest.status === 'Approved' && (
                          <button 
                            onClick={() => setShowDeliveryModal(true)}
                            className="flex items-center gap-2 px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                          >
                            <Truck className="w-4 h-4" /> Set Delivery Date
                          </button>
                       )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delivery Modal */}
      <AnimatePresence>
        {showDeliveryModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40">
             <motion.div 
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6"
             >
               <h3 className="text-lg font-bold text-gray-900 mb-4">Set Expected Delivery Date</h3>
               <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gray-400 uppercase">Delivery Date</label>
                    <input 
                      type="date" 
                      className="w-full p-2 border rounded-lg mt-1"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                    />
                  </div>
                  <p className="text-sm text-gray-600 italic">
                    Student will be notified that their ID/document will be delivered around this date (within one week).
                  </p>
                  <div className="flex gap-2 pt-2">
                    <button 
                      onClick={() => setShowDeliveryModal(false)}
                      className="flex-1 px-4 py-2 border rounded-lg text-sm font-bold"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleNotifyDelivery}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold"
                    >
                      Notify Student
                    </button>
                  </div>
               </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Full Screen Receipt Modal */}
      <AnimatePresence>
        {showReceiptModal && receiptImage && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80" onClick={() => setShowReceiptModal(false)}>
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative max-w-4xl max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setShowReceiptModal(false)}
                className="absolute top-2 right-2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 z-10"
              >
                <X className="w-6 h-6" />
              </button>
              {receiptImage.startsWith('data:image') ? (
                <img src={receiptImage} alt="Receipt" className="max-w-full max-h-[90vh] object-contain rounded-lg" />
              ) : (
                <div className="bg-white p-8 rounded-lg flex flex-col items-center">
                  <FileText className="w-16 h-16 text-gray-400 mb-4" />
                  <p className="text-gray-600">Receipt file (PDF) - <a href={receiptImage} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Open in new tab</a></p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Payment Checker Modal */}
      <AnimatePresence>
        {showPaymentChecker && selectedRequest && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setShowPaymentChecker(false);
                resetVerificationStates();
              }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-3xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-6 border-b bg-gray-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Payment Verification</h2>
                    <p className="text-sm text-gray-500">Review and verify the student's payment receipt</p>
                  </div>
                  <button onClick={() => {
                    setShowPaymentChecker(false);
                    resetVerificationStates();
                  }} className="p-2 hover:bg-gray-200 rounded-full">
                    <XCircle className="w-6 h-6 text-gray-400" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Receipt and Info Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase">Student Name</p>
                      <p className="font-bold text-gray-900">{selectedRequest.studentName}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase">Request ID</p>
                      <p className="font-mono text-sm text-blue-600">{selectedRequest.id}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase">Request Type</p>
                      <p className="font-bold text-gray-900">{selectedRequest.type}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase">Amount</p>
                      <p className="font-bold text-green-600">
                        {selectedRequest.type === 'ID Replacement' ? '150 ETB' : '200 ETB'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                    <p className="text-xs font-bold text-gray-400 uppercase mb-3 text-center">Payment Receipt</p>
                    <div className="w-full h-40 bg-white rounded-lg border flex items-center justify-center overflow-hidden">
                      {selectedRequest.paymentReceipt?.startsWith('data:image') ? (
                        <img src={selectedRequest.paymentReceipt} className="w-full h-full object-contain" alt="Receipt" />
                      ) : (
                        <div className="text-center">
                          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                          <p className="text-xs text-gray-500">No receipt uploaded</p>
                        </div>
                      )}
                    </div>
                    {selectedRequest.paymentMethod && (
                      <p className="text-xs text-gray-600 mt-2 text-center">
                        Payment Method: {selectedRequest.paymentMethod}
                      </p>
                    )}
                  </div>
                </div>

                {/* CBE Verification Section */}
                <div className="border-t pt-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <RefreshCw className="w-5 h-5 text-blue-500" />
                    CBE Auto-Verification
                  </h3>

                  <div className="space-y-4">
                    {/* Account Number Input */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Account Number (Sender/Receiver)
                      </label>
                      <input
                        type="text"
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        placeholder="e.g. 1000123456789"
                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>

                    {/* Auto-detect Button */}
                    <button
                      onClick={handleAutoVerify}
                      disabled={verificationLoading || !selectedRequest.paymentReceipt}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {verificationLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-4 h-4" />
                          Auto-verify with CBE
                        </>
                      )}
                    </button>

                    {/* Detected / Manual Transaction ID */}
                    {(detectedTransactionId || manualTransactionId) && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Transaction ID
                        </label>
                        <input
                          type="text"
                          value={manualTransactionId}
                          onChange={(e) => setManualTransactionId(e.target.value)}
                          className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="Transaction ID"
                        />
                        {detectedTransactionId && (
                          <p className="text-xs text-green-600 mt-1">
                            Detected from receipt. Edit if incorrect.
                          </p>
                        )}
                      </div>
                    )}

                    {/* Verification Result */}
                    {verificationResult && (
                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg space-y-2">
                        <p className="text-sm font-semibold text-green-800 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          Verification Successful
                        </p>
                        <div className="text-xs text-green-700 space-y-1">
                          {verificationResult.fullText && <p><span className="font-medium">Full Text:</span> {verificationResult.fullText}</p>}
                          {verificationResult.amount && <p><span className="font-medium">Amount:</span> {verificationResult.amount} ETB</p>}
                          {verificationResult.payer && <p><span className="font-medium">Payer:</span> {verificationResult.payer}</p>}
                          {verificationResult.receiver && <p><span className="font-medium">Receiver:</span> {verificationResult.receiver}</p>}
                          {verificationResult.reference && <p><span className="font-medium">Reference:</span> {verificationResult.reference}</p>}
                          {verificationResult.date && <p><span className="font-medium">Date:</span> {new Date(verificationResult.date).toLocaleString()}</p>}
                        </div>
                      </div>
                    )}

                    {/* Verification Error */}
                    {verificationError && (
                      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-700 flex items-center gap-1">
                          <XCircle className="w-4 h-4" />
                          {verificationError}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Manual Verification Note */}
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                    <p className="text-sm text-amber-800">
                      If auto-verification fails, you can manually verify the receipt and then approve or reject below.
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => handleVerifyPayment(true)}
                    className="flex-1 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    disabled={verificationLoading}
                  >
                    <CheckCircle2 className="w-5 h-5" /> Approve Payment
                  </button>
                  <button 
                    onClick={() => handleVerifyPayment(false)}
                    className="flex-1 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    disabled={verificationLoading}
                  >
                    <XCircle className="w-5 h-5" /> Reject Payment
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Helper Components
const StatCard = ({ label, value, icon }: { label: string, value: number, icon: React.ReactNode }) => (
  <div className="bg-white p-4 rounded-xl border shadow-sm flex items-center gap-4 min-w-[140px]">
    <div className="p-3 bg-gray-50 rounded-lg">{icon}</div>
    <div>
      <p className="text-xs font-medium text-gray-500 uppercase">{label}</p>
      <p className="text-xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

const InfoItem = ({ label, value }: { label: string, value: any }) => (
  <div className="flex flex-col gap-1">
    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{label}</span>
    <span className="text-sm font-medium text-gray-900">{value || 'N/A'}</span>
  </div>
);

const ClearanceItem = ({ label, status }: { label: string, status: string }) => (
  <div className="flex items-center justify-between p-3 border rounded-lg bg-gray-50/50">
    <span className="text-sm font-medium text-gray-700">{label}</span>
    <span className={`text-xs font-bold ${status === 'Cleared' ? 'text-green-600' : 'text-orange-600'}`}>
      {status}
    </span>
  </div>
);

const StatusBadge = ({ status }: { status: string }) => {
  const colors: any = {
    'Submitted': 'bg-blue-100 text-blue-700',
    'Processing': 'bg-orange-100 text-orange-700',
    'Completed': 'bg-green-100 text-green-700',
    'Approved': 'bg-green-100 text-green-700',
    'Rejected': 'bg-red-100 text-red-700',
    'Verifying Payment': 'bg-purple-100 text-purple-700',
    'Payment Required': 'bg-amber-100 text-amber-700',
    'Sent': 'bg-teal-100 text-teal-700',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${colors[status] || 'bg-gray-100 text-gray-700'}`}>
      {status}
    </span>
  );
};

const getTypeColor = (type: string) => {
  switch (type) {
    case 'Clearance': return 'bg-blue-50 text-blue-700 border border-blue-100';
    case 'Document': return 'bg-green-50 text-green-700 border border-green-100';
    case 'ID Replacement': return 'bg-purple-50 text-purple-700 border border-purple-100';
    case 'Cost Share': return 'bg-orange-50 text-orange-700 border border-orange-100';
    default: return 'bg-gray-50 text-gray-700 border border-gray-100';
  }
};

export default RegistrarDashboard;