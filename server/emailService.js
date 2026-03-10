"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailTemplates = exports.sendEmail = void 0;
exports.sendVerificationEmail = sendVerificationEmail;
var nodemailer_1 = require("nodemailer");
var dotenv_1 = require("dotenv");
dotenv_1.default.config();
// Create email transporter with Gmail App Password
var transporter = nodemailer_1.default.createTransport({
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
transporter.verify(function (error, success) {
    if (error) {
        console.error('❌ Email configuration error:', error);
    }
    else {
        console.log('✅ Email server is ready to send messages');
    }
});
// Email templates
var emailTemplates = {
    requestSubmitted: function (studentName, documentType, requestId) { return ({
        subject: "Document Request Submitted - ".concat(requestId),
        html: "\n      <div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;\">\n        <div style=\"background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;\">\n          <h1>komyUNIDocsHub</h1>\n          <p>Student Document Management System</p>\n        </div>\n        <div style=\"padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;\">\n          <h2>Request Submitted Successfully</h2>\n          <p>Dear <strong>".concat(studentName, "</strong>,</p>\n          <p>Your document request has been submitted successfully:</p>\n          <div style=\"background-color: #e3f2fd; padding: 15px; border-radius: 5px; margin: 15px 0;\">\n            <p><strong>Request ID:</strong> ").concat(requestId, "</p>\n            <p><strong>Document Type:</strong> ").concat(documentType, "</p>\n            <p><strong>Status:</strong> Under Review</p>\n          </div>\n          <p>You will receive notifications as your request progresses through the approval process.</p>\n        </div>\n        <div style=\"text-align: center; margin-top: 20px; color: #666;\">\n          <p>Best regards,<br>komyUNIDocsHub Team</p>\n        </div>\n      </div>\n    ")
    }); },
    registrarApproved: function (studentName, documentType, revenueCode, deliveryDays) { return ({
        subject: "Request Approved - Revenue Code: ".concat(revenueCode),
        html: "\n      <div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;\">\n        <div style=\"background: linear-gradient(135deg, #00b894 0%, #00cec9 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;\">\n          <h1>komyUNIDocsHub</h1>\n          <p>Student Document Management System</p>\n        </div>\n        <div style=\"padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;\">\n          <h2>Request Approved by Registrar</h2>\n          <p>Dear <strong>".concat(studentName, "</strong>,</p>\n          <p>Congratulations! Your document request has been approved by the Registrar office:</p>\n          <div style=\"background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0;\">\n            <p><strong>Document Type:</strong> ").concat(documentType, "</p>\n            <p><strong>Revenue Code:</strong> <span style=\"font-size: 18px; color: #2e7d32;\">").concat(revenueCode, "</span></p>\n            <p><strong>Expected Delivery:</strong> ").concat(deliveryDays, " working days</p>\n          </div>\n          <p>Please use the revenue code above when making your payment at the Revenue office.</p>\n        </div>\n        <div style=\"text-align: center; margin-top: 20px; color: #666;\">\n          <p>Best regards,<br>komyUNIDocsHub Team</p>\n        </div>\n      </div>\n    ")
    }); },
    paymentVerified: function (studentName, documentType, officialReceipt) { return ({
        subject: "Payment Verified - ".concat(officialReceipt),
        html: "\n      <div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;\">\n        <div style=\"background: linear-gradient(135deg, #00b894 0%, #00cec9 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;\">\n          <h1>komyUNIDocsHub</h1>\n          <p>Student Document Management System</p>\n        </div>\n        <div style=\"padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;\">\n          <h2>Payment Verified Successfully</h2>\n          <p>Dear <strong>".concat(studentName, "</strong>,</p>\n          <p>Your payment has been verified and your document is now being prepared:</p>\n          <div style=\"background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0;\">\n            <p><strong>Document Type:</strong> ").concat(documentType, "</p>\n            <p><strong>Official Receipt:</strong> <span style=\"font-size: 18px; color: #2e7d32;\">").concat(officialReceipt, "</span></p>\n            <p><strong>Status:</strong> In Preparation</p>\n          </div>\n          <p>You will be notified once your document is ready for collection or has been sent.</p>\n        </div>\n        <div style=\"text-align: center; margin-top: 20px; color: #666;\">\n          <p>Best regards,<br>komyUNIDocsHub Team</p>\n        </div>\n      </div>\n    ")
    }); },
    documentReady: function (studentName, documentType, collectionInfo) { return ({
        subject: "Document Ready - ".concat(documentType),
        html: "\n      <div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;\">\n        <div style=\"background: linear-gradient(135deg, #00b894 0%, #00cec9 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;\">\n          <h1>komyUNIDocsHub</h1>\n          <p>Student Document Management System</p>\n        </div>\n        <div style=\"padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;\">\n          <h2>Document Ready for Collection</h2>\n          <p>Dear <strong>".concat(studentName, "</strong>,</p>\n          <p>Great news! Your document is ready:</p>\n          <div style=\"background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0;\">\n            <p><strong>Document Type:</strong> ").concat(documentType, "</p>\n            <p><strong>Collection Information:</strong></p>\n            <p>").concat(collectionInfo, "</p>\n          </div>\n          <p>Please collect your document at your earliest convenience.</p>\n        </div>\n        <div style=\"text-align: center; margin-top: 20px; color: #666;\">\n          <p>Best regards,<br>komyUNIDocsHub Team</p>\n        </div>\n      </div>\n    ")
    }); },
    revenueNotification: function (studentName, studentId, documentType, revenueCode) { return ({
        subject: "New Payment Verification - ".concat(revenueCode),
        html: "\n      <div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;\">\n        <div style=\"background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); color: white; padding: 20px; border-radius: 10px; text-align: center;\">\n          <h1>Revenue Department</h1>\n          <p>komyUNIDocsHub - Payment Verification</p>\n        </div>\n        <div style=\"padding: 20px; background-color: #f9f9f9; border-radius: 10px; margin-top: 20px;\">\n          <h2>New Payment Verification Required</h2>\n          <p>A new document request requires payment verification:</p>\n          <div style=\"background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 15px 0;\">\n            <p><strong>Student Name:</strong> ".concat(studentName, "</p>\n            <p><strong>Student ID:</strong> ").concat(studentId, "</p>\n            <p><strong>Document Type:</strong> ").concat(documentType, "</p>\n            <p><strong>Revenue Code:</strong> <span style=\"font-size: 18px; color: #d63031;\">").concat(revenueCode, "</span></p>\n            <p><strong>Official Letter:</strong> Generated and sent to student</p>\n          </div>\n          <p>Please verify payment when the student presents this revenue code.</p>\n        </div>\n        <div style=\"text-align: center; margin-top: 20px; color: #666;\">\n          <p>Best regards,<br>komyUNIDocsHub System</p>\n        </div>\n      </div>\n    ")
    }); }
};
exports.emailTemplates = emailTemplates;
// Send email function
var sendEmail = function (to, template) { return __awaiter(void 0, void 0, void 0, function () {
    var mailOptions, info, error_1;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                _a.trys.push([0, 2, , 3]);
                mailOptions = {
                    from: process.env.EMAIL_FROM,
                    to: to,
                    subject: template.subject,
                    html: template.html,
                };
                return [4 /*yield*/, transporter.sendMail(mailOptions)];
            case 1:
                info = _a.sent();
                console.log('✅ Email sent successfully:', info.messageId);
                return [2 /*return*/, { success: true, messageId: info.messageId }];
            case 2:
                error_1 = _a.sent();
                console.error('❌ Email sending failed:', error_1);
                return [2 /*return*/, { success: false, error: error_1.message }];
            case 3: return [2 /*return*/];
        }
    });
}); };
exports.sendEmail = sendEmail;
// Verification email function
function sendVerificationEmail(email, verificationCode, fullName) {
    return __awaiter(this, void 0, void 0, function () {
        var transporter_1, htmlTemplate, info, error_2;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    _a.trys.push([0, 2, , 3]);
                    // Check if email credentials are configured
                    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
                        console.warn('⚠️ Email credentials not configured. Using console fallback.');
                        console.log("\uD83D\uDCE7 [CONSOLE] Verification code for ".concat(email, ": ").concat(verificationCode));
                        return [2 /*return*/, { success: true, devMode: true }];
                    }
                    transporter_1 = nodemailer_1.default.createTransport({
                        service: 'gmail',
                        auth: {
                            user: process.env.EMAIL_USER,
                            pass: process.env.EMAIL_PASS
                        },
                        tls: {
                            rejectUnauthorized: false
                        }
                    });
                    htmlTemplate = "\n<!DOCTYPE html>\n<html>\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <title>Verify Your komyUNIDocsHub Account</title>\n    <style>\n        body {\n            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;\n            line-height: 1.6;\n            color: #333;\n            max-width: 600px;\n            margin: 0 auto;\n            padding: 20px;\n        }\n        .header {\n            text-align: center;\n            padding: 20px 0;\n            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);\n            color: white;\n            border-radius: 10px 10px 0 0;\n        }\n        .content {\n            background: #f9fafb;\n            padding: 30px;\n            border-radius: 0 0 10px 10px;\n        }\n        .code-box {\n            background: white;\n            padding: 25px;\n            text-align: center;\n            margin: 25px 0;\n            border-radius: 8px;\n            border: 2px dashed #667eea;\n        }\n        .verification-code {\n            font-size: 42px;\n            font-weight: bold;\n            letter-spacing: 10px;\n            color: #667eea;\n            font-family: monospace;\n            margin: 15px 0;\n        }\n        .footer {\n            text-align: center;\n            margin-top: 30px;\n            padding-top: 20px;\n            border-top: 1px solid #e5e7eb;\n            color: #6b7280;\n            font-size: 12px;\n        }\n    </style>\n</head>\n<body>\n    <div class=\"header\">\n        <h1>komyUNIDocsHub Account Verification</h1>\n    </div>\n    <div class=\"content\">\n        <p>Hello <strong>".concat(fullName || 'User', "</strong>,</p>\n        <p>Thank you for registering with komyUNIDocsHub! Use the verification code below to complete your registration:</p>\n        \n        <div class=\"code-box\">\n            <h3>Your Verification Code</h3>\n            <div class=\"verification-code\">").concat(verificationCode, "</div>\n            <p>\u23F0 Expires in 10 minutes</p>\n        </div>\n        \n        <p>Enter this code on the verification page to activate your account.</p>\n        <p>If you didn't request this code, Please ignore this email.</p>\n        \n        <p>Best regards,<br>The komyUNIDocsHub Team</p>\n    </div>\n    <div class=\"footer\">\n        <p>komyUNIDocsHub University Platform</p>\n        <p>  All rights reserved.</p>\n    </div>\n</body>\n</html>\n    ");
                    return [4 /*yield*/, transporter_1.sendMail({
                            from: process.env.EMAIL_FROM || 'komyUNIDocsHub <noreply@komyunidocshub.com>',
                            to: email,
                            subject: 'Verify Your komyUNIDocsHub Account',
                            html: htmlTemplate,
                            text: "Your komyUNIDocsHub verification code is: ".concat(verificationCode, "\n\nThis code expires in 10 minutes.")
                        })];
                case 1:
                    info = _a.sent();
                    console.log("\u2705 Verification email sent to ".concat(email, ", Message ID: ").concat(info.messageId));
                    return [2 /*return*/, { success: true, messageId: info.messageId }];
                case 2:
                    error_2 = _a.sent();
                    console.error('❌ Email sending error:', error_2);
                    // Fallback to console
                    console.log("\uD83D\uDCE7 [FALLBACK] Verification code for ".concat(email, ": ").concat(verificationCode));
                    return [2 /*return*/, {
                            success: false,
                            error: error_2.message,
                            fallback: true,
                            code: verificationCode
                        }];
                case 3: return [2 /*return*/];
            }
        });
    });
}
exports.default = transporter;
