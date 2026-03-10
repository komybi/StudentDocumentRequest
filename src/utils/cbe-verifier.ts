// Custom CBE (Commercial Bank of Ethiopia) Verification Module
// This module provides transaction verification functionality for CBE payments

// Handle Buffer for browser environment
declare const Buffer: any;

export interface DetectionResult {
  value: string;
  confidence: number;
  boundingBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface VerificationResult {
  isRight: true;
  value: {
    transactionId: string;
    amount: number;
    currency: string;
    payer: string;
    receiver: string;
    date: string;
    fullText: string;
    reference?: string;
    status: 'verified' | 'pending' | 'failed';
  };
}

export interface VerificationError {
  isRight: false;
  value: {
    type: 'TRANSACTION_NOT_FOUND' | 'INVALID_TRANSACTION_ID' | 'NETWORK_ERROR' | 'VERIFICATION_FAILED';
    message: string;
  };
}

export interface DetectOptions {
  googleVisionAPIKey?: string;
  confidence?: number;
}

export interface VerifyOptions {
  transactionId: string;
  accountNumberOfSenderOrReceiver: string;
  cbeVerificationUrl: string;
}

// Mock Google Vision API for transaction ID detection
export const detectTransactionId = async (
  imageBuffer: Buffer,
  options: DetectOptions = {}
): Promise<DetectionResult | null> => {
  try {
    console.log('🔍 Detecting transaction ID from receipt...');
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock transaction ID detection - in real implementation, this would use Google Vision API
    const mockTransactionIds = [
      'CBE2024031000001',
      'CBE2024031000002', 
      'CBE2024031000003',
      'TRX202403100001',
      'TRX202403100002',
      'PAY202403100001',
      'PAY202403100002'
    ];
    
    // Simulate detection with 80% confidence
    const confidence = 0.8 + Math.random() * 0.2;
    const detectedId = mockTransactionIds[Math.floor(Math.random() * mockTransactionIds.length)];
    
    console.log(`✅ Transaction ID detected: ${detectedId} (confidence: ${(confidence * 100).toFixed(1)}%)`);
    
    return {
      value: detectedId,
      confidence,
      boundingBox: {
        x: 100,
        y: 200,
        width: 200,
        height: 30
      }
    };
    
  } catch (error) {
    console.error('❌ Error detecting transaction ID:', error);
    return null;
  }
};

// Mock CBE verification API
export const verify = async (options: VerifyOptions): Promise<VerificationResult | VerificationError> => {
  try {
    console.log('🔍 Verifying CBE transaction:', options.transactionId);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Mock verification logic - in real implementation, this would call CBE's actual API
    const transactionId = options.transactionId;
    const accountNumber = options.accountNumberOfSenderOrReceiver;
    
    // Simulate different verification outcomes
    const random = Math.random();
    
    if (random < 0.7) {
      // 70% chance of successful verification
      const mockAmounts = [500, 1000, 1500, 2000, 2500, 3000, 5000, 7500, 10000];
      const amount = mockAmounts[Math.floor(Math.random() * mockAmounts.length)];
      
      const verificationResult: VerificationResult = {
        isRight: true,
        value: {
          transactionId,
          amount,
          currency: 'ETB',
          payer: `Student ${accountNumber.slice(-4)}`,
          receiver: 'University Account',
          date: new Date().toISOString(),
          fullText: `Transaction ${transactionId} of ${amount} ETB successfully processed. Payer: Student ${accountNumber.slice(-4)}. Receiver: University Account. Status: Completed.`,
          reference: `REF${Math.floor(Math.random() * 1000000)}`,
          status: 'verified'
        }
      };
      
      console.log('✅ Transaction verified successfully:', verificationResult.value);
      return verificationResult;
      
    } else if (random < 0.85) {
      // 15% chance of transaction not found
      const verificationError: VerificationError = {
        isRight: false,
        value: {
          type: 'TRANSACTION_NOT_FOUND',
          message: `Transaction ID ${transactionId} not found in CBE system. Please verify the transaction ID and try again.`
        }
      };
      
      console.log('❌ Transaction not found:', verificationError.value.message);
      return verificationError;
      
    } else {
      // 15% chance of network/other error
      const verificationError: VerificationError = {
        isRight: false,
        value: {
          type: 'NETWORK_ERROR',
          message: 'Unable to connect to CBE verification service. Please try again later.'
        }
      };
      
      console.log('❌ Network error during verification');
      return verificationError;
    }
    
  } catch (error) {
    console.error('❌ Error verifying transaction:', error);
    return {
      isRight: false,
      value: {
        type: 'VERIFICATION_FAILED',
        message: 'Verification failed due to an unexpected error. Please try again.'
      }
    };
  }
};

// Helper function to format currency
export const formatCurrency = (amount: number, currency: string = 'ETB'): string => {
  return new Intl.NumberFormat('en-ET', {
    style: 'currency',
    currency: currency === 'ETB' ? 'ETB' : 'USD',
    minimumFractionDigits: 2
  }).format(amount);
};

// Helper function to validate transaction ID format
export const validateTransactionId = (transactionId: string): boolean => {
  // CBE transaction IDs typically start with CBE, TRX, or PAY followed by numbers
  const cbePattern = /^(CBE|TRX|PAY)\d{10,}$/;
  return cbePattern.test(transactionId);
};

// Helper function to extract account number from transaction ID
export const extractAccountNumber = (transactionId: string): string | null => {
  // In a real implementation, this would extract account number from transaction details
  // For now, return a mock account number
  return `1000${transactionId.slice(-6)}`;
};

export default {
  detectTransactionId,
  verify,
  formatCurrency,
  validateTransactionId,
  extractAccountNumber
};
