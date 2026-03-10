// Type declarations for CBE verifier module
declare module '../utils/cbe-verifier' {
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

  export function detectTransactionId(
    imageBuffer: Buffer,
    options?: DetectOptions
  ): Promise<DetectionResult | null>;

  export function verify(
    options: VerifyOptions
  ): Promise<VerificationResult | VerificationError>;
}
