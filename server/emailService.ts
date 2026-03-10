import * as nodemailer from 'nodemailer';
import * as dotenv from 'dotenv';

dotenv.config();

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
  requestSubmitted: (studentName: string, documentType: string, requestId: string) => ({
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

  registrarApproved: (studentName: string, documentType: string, revenueCode: string, deliveryDays: number) => ({
    subject: `Request Approved - Revenue Code: ${revenueCode}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #00b894 0%, #00cec9 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
          <h1>komyUNIDocsHub</h1>
          <p>Student Document Management System</p>
        </div>
        <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
          <h2>Request Approved by Registrar</h2>
          <p>Dear <strong>${studentName}</strong>,</p>
          <p>Congratulations! Your document request has been approved by the Registrar office:</p>
          <div style="background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Document Type:</strong> ${documentType}</p>
            <p><strong>Revenue Code:</strong> <span style="font-size: 18px; color: #2e7d32;">${revenueCode}</span></p>
            <p><strong>Expected Delivery:</strong> ${deliveryDays} working days</p>
          </div>
          <p>Please use the revenue code above when making your payment at the Revenue office.</p>
        </div>
        <div style="text-align: center; margin-top: 20px; color: #666;">
          <p>Best regards,<br>komyUNIDocsHub Team</p>
        </div>
      </div>
    `
  }),

  paymentVerified: (studentName: string, documentType: string, officialReceipt: string) => ({
    subject: `Payment Verified - ${officialReceipt}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #00b894 0%, #00cec9 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
          <h1>komyUNIDocsHub</h1>
          <p>Student Document Management System</p>
        </div>
        <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
          <h2>Payment Verified Successfully</h2>
          <p>Dear <strong>${studentName}</strong>,</p>
          <p>Your payment has been verified and your document is now being prepared:</p>
          <div style="background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Document Type:</strong> ${documentType}</p>
            <p><strong>Official Receipt:</strong> <span style="font-size: 18px; color: #2e7d32;">${officialReceipt}</span></p>
            <p><strong>Status:</strong> In Preparation</p>
          </div>
          <p>You will be notified once your document is ready for collection or has been sent.</p>
        </div>
        <div style="text-align: center; margin-top: 20px; color: #666;">
          <p>Best regards,<br>komyUNIDocsHub Team</p>
        </div>
      </div>
    `
  }),

  documentReady: (studentName: string, documentType: string, collectionInfo: string) => ({
    subject: `Document Ready - ${documentType}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #00b894 0%, #00cec9 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
          <h1>komyUNIDocsHub</h1>
          <p>Student Document Management System</p>
        </div>
        <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
          <h2>Document Ready for Collection</h2>
          <p>Dear <strong>${studentName}</strong>,</p>
          <p>Great news! Your document is ready:</p>
          <div style="background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Document Type:</strong> ${documentType}</p>
            <p><strong>Collection Information:</strong></p>
            <p>${collectionInfo}</p>
          </div>
          <p>Please collect your document at your earliest convenience.</p>
        </div>
        <div style="text-align: center; margin-top: 20px; color: #666;">
          <p>Best regards,<br>komyUNIDocsHub Team</p>
        </div>
      </div>
    `
  }),

  revenueNotification: (studentName: string, studentId: string, documentType: string, revenueCode: string) => ({
    subject: `New Payment Verification - ${revenueCode}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;">
          <h1>Revenue Department</h1>
          <p>komyUNIDocsHub - Payment Verification</p>
        </div>
        <div style="padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;">
          <h2>New Payment Verification Required</h2>
          <p>A new document request requires payment verification:</p>
          <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Student Name:</strong> ${studentName}</p>
            <p><strong>Student ID:</strong> ${studentId}</p>
            <p><strong>Document Type:</strong> ${documentType}</p>
            <p><strong>Revenue Code:</strong> <span style="font-size: 18px; color: #d63031;">${revenueCode}</span></p>
            <p><strong>Official Letter:</strong> Generated and sent to student</p>
          </div>
          <p>Please verify payment when the student presents this revenue code.</p>
        </div>
        <div style="text-align: center; margin-top: 20px; color: #666;">
          <p>Best regards,<br>komyUNIDocsHub System</p>
        </div>
      </div>
    `
  })
};

// Send email function
export const sendEmail = async (to: string, template: any) => {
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
  } catch (error: any) {
    console.error('❌ Email sending failed:', error);
    return { success: false, error: error.message };
  }
};

// Verification email function
export async function sendVerificationEmail(
  email: string, 
  verificationCode: string, 
  fullName?: string
) {
  try {
    // Check if email credentials are configured
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.warn('⚠️ Email credentials not configured. Using console fallback.');
      console.log(`📧 [CONSOLE] Verification code for ${email}: ${verificationCode}`);
      return { success: true, devMode: true };
    }

    // Create transporter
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

    // Email HTML template
    const htmlTemplate = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verify Your komyUNIDocsHub Account</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            text-align: center;
            padding: 20px 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border-radius: 10px 10px 0 0;
        }
        .content {
            background: #f9fafb;
            padding: 30px;
            border-radius: 0 0 10px 10px;
        }
        .code-box {
            background: white;
            padding: 25px;
            text-align: center;
            margin: 25px 0;
            border-radius: 8px;
            border: 2px dashed #667eea;
        }
        .verification-code {
            font-size: 42px;
            font-weight: bold;
            letter-spacing: 10px;
            color: #667eea;
            font-family: monospace;
            margin: 15px 0;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            color: #6b7280;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>komyUNIDocsHub Account Verification</h1>
    </div>
    <div class="content">
        <p>Hello <strong>${fullName || 'User'}</strong>,</p>
        <p>Thank you for registering with komyUNIDocsHub! Use the verification code below to complete your registration:</p>
        
        <div class="code-box">
            <h3>Your Verification Code</h3>
            <div class="verification-code">${verificationCode}</div>
            <p>⏰ Expires in 10 minutes</p>
        </div>
        
        <p>Enter this code on the verification page to activate your account.</p>
        <p>If you didn't request this code, Please ignore this email.</p>
        
        <p>Best regards,<br>The komyUNIDocsHub Team</p>
    </div>
    <div class="footer">
        <p>komyUNIDocsHub University Platform</p>
        <p>  All rights reserved.</p>
    </div>
</body>
</html>
    `;

    // Send email
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'komyUNIDocsHub <noreply@komyunidocshub.com>',
      to: email,
      subject: 'Verify Your komyUNIDocsHub Account',
      html: htmlTemplate,
      text: `Your komyUNIDocsHub verification code is: ${verificationCode}\n\nThis code expires in 10 minutes.` 
    });

    console.log(`✅ Verification email sent to ${email}, Message ID: ${info.messageId}`);
    return { success: true, messageId: info.messageId };

  } catch (error: any) {
    console.error('❌ Email sending error:', error);
    
    // Fallback to console
    console.log(`📧 [FALLBACK] Verification code for ${email}: ${verificationCode}`);
    
    return { 
      success: false, 
      error: error.message,
      fallback: true,
      code: verificationCode 
    };
  }
}

export { emailTemplates };
export default transporter;
