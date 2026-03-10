const nodemailer = require('nodemailer');
require('dotenv').config();

// Create email transporter with Gmail App Password
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Verify email configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Email configuration error:', error);
  } else {
    console.log('✅ Email server is ready to send messages');
  }
});

// Email templates
const emailTemplates = {
  requestSubmitted: (studentName, documentType, requestId) => ({
    subject: `Document Request Submitted - ${requestId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
          <h1>komyUNIDocsHub</h1>
          <p>Student Document Management System</p>
        </div>
        <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
          <h2>Request Submitted Successfully</h2>
          <p>Dear <strong>${studentName}</strong>,</p>
          <p>Your document request has been submitted successfully:</p>
          <div style="background-color: #e3f2fd; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Request ID:</strong> ${requestId}</p>
            <p><strong>Document Type:</strong> ${documentType}</p>
            <p><strong>Status:</strong> Under Review</p>
          </div>
          <p>You will receive notifications as your request progresses through the approval process.</p>
        </div>
        <div style="text-align: center; margin-top: 20px; color: #666;">
          <p>Best regards,<br>komyUNIDocsHub Team</p>
        </div>
      </div>
    `
  }),

  paymentVerified: (studentName, requestId, transactionId, amount, currency) => ({
    subject: `Payment Verification Successful - ${requestId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #00b894 0%, #00cec9 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
          <h1>komyUNIDocsHub</h1>
          <p>Student Document Management System</p>
        </div>
        <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
          <h2>Payment Verification Successful</h2>
          <p>Dear <strong>${studentName}</strong>,</p>
          <p>Great news! Your payment has been successfully verified:</p>
          <div style="background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Request ID:</strong> ${requestId}</p>
            <p><strong>Transaction ID:</strong> ${transactionId}</p>
            <p><strong>Amount:</strong> ${amount} ${currency}</p>
            <p><strong>Status:</strong> Verified</p>
          </div>
          <p>Your request is now being processed and you will receive updates on its progress.</p>
        </div>
        <div style="text-align: center; margin-top: 20px; color: #666;">
          <p>Best regards,<br>komyUNIDocsHub Team</p>
        </div>
      </div>
    `
  }),

  idReplacementSubmitted: (studentName, studentId, reason, paymentMethod, estimatedDeliveryDate) => ({
    subject: `ID Replacement Request Submitted - ${studentId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
          <h1>komyUNIDocsHub</h1>
          <p>Student Document Management System</p>
        </div>
        <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
          <h2>ID Replacement Request Submitted</h2>
          <p>Dear <strong>${studentName}</strong>,</p>
          <p>Your ID replacement request has been submitted successfully:</p>
          <div style="background-color: #ede9fe; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Student ID:</strong> ${studentId}</p>
            <p><strong>Reason:</strong> ${reason}</p>
            <p><strong>Payment Method:</strong> ${paymentMethod}</p>
            <p><strong>Estimated Delivery Date:</strong> <span style="font-size: 18px; color: #7c3aed;">${new Date(estimatedDeliveryDate).toLocaleDateString()}</span></p>
            <p><strong>Status:</strong> Under Review</p>
          </div>
          <p>Your ID replacement request is now being processed by the Registrar office. You will receive notifications as your request progresses through the approval process.</p>
          <p><strong>Important:</strong> Please keep your payment receipt safe as you may need to present it during collection.</p>
        </div>
        <div style="text-align: center; margin-top: 20px; color: #666;">
          <p>Best regards,<br>komyUNIDocsHub Team</p>
        </div>
      </div>
    `
  }),

  idProcessingNotification: (studentName, requestId, deliveryDate) => ({
    subject: `ID Processing - Delivery Date Set - ${requestId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
          <h1>komyUNIDocsHub</h1>
          <p>Student Document Management System</p>
        </div>
        <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
          <h2>Your ID is Being Processed!</h2>
          <p>Dear <strong>${studentName}</strong>,</p>
          <p>Great news! Your ID replacement request is now being processed:</p>
          <div style="background-color: #ede9fe; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Request ID:</strong> ${requestId}</p>
            <p><strong>Status:</strong> <span style="color: #7c3aed; font-weight: bold;">Processing</span></p>
            <p><strong>Estimated Delivery Date:</strong> <span style="font-size: 18px; color: #7c3aed; font-weight: bold;">${new Date(deliveryDate).toLocaleDateString()}</span></p>
          </div>
          <div style="background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #10b981;">
            <p style="margin: 0; font-weight: bold; color: #059669;">
              Mr/Mrs ${studentName}, your ID is processed and will be delivered within this day: ${new Date(deliveryDate).toLocaleDateString()}
            </p>
          </div>
          <p>Your ID card is being prepared and will be ready for collection or delivery on the specified date. You will receive another notification when it's ready.</p>
          <p><strong>Important:</strong> Please bring your payment receipt when collecting your ID.</p>
        </div>
        <div style="text-align: center; margin-top: 20px; color: #666;">
          <p>Best regards,<br>komyUNIDocsHub Team</p>
        </div>
      </div>
    `
  })
};

// Send email function
const sendEmail = async (to, template) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: to,
      subject: template.subject,
      html: template.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    return { success: false, error: error.message };
  }
};

module.exports = { sendEmail, emailTemplates };
