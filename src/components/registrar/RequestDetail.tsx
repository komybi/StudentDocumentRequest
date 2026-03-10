import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  AlertCircle, 
  UserCheck, 
  ShieldCheck, 
  CreditCard, 
  Upload, 
  Mail, 
  Truck,
  FileText,
  Loader2,
  Printer,
  Package,
  DollarSign,
  Send,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';

interface StudentRequest {
  _id: string;
  type: string;
  status: string;
  documentType?: string;
  studentId: {
    name: string;
    studentId: string;
    department: string;
    email: string;
  };
  createdAt: string;
  amount: number;
  idVerified: boolean;
  clearanceCompleted: boolean;
  costShareVerified: boolean;
  deliveryMethod: 'Email' | 'Postal Service';
  uploadedDocuments: string[];
  isDocumentPrepared?: boolean;
  postalFee?: number;
  trackingNumber?: string;
  isPhysicalReady?: boolean;
  paymentReceipt?: string; // Added this
  paymentMethod?: string;  // Added this
}

interface RequestDetailProps {
  request: StudentRequest;
  onClose: () => void;
  onUpdate: (updatedRequest: StudentRequest) => void;
}

const RequestDetail: React.FC<RequestDetailProps> = ({ request, onClose, onUpdate }) => {
  const [loading, setLoading] = useState<string | null>(null);
  const [localRequest, setLocalRequest] = useState<StudentRequest>(request);
  const [postalFee, setPostalFee] = useState<string>(request.postalFee?.toString() || '');
  const [trackingInfo, setTrackingInfo] = useState<string>(request.trackingNumber || '');

  const handleToggleVerification = (field: keyof StudentRequest) => {
    const updated = { ...localRequest, [field]: !localRequest[field] };
    setLocalRequest(updated);
    onUpdate(updated);
    toast.info(`${field.toString().replace(/([A-Z])/g, ' $1').trim()} updated`);
  };

  const handleStatusChange = (newStatus: string) => {
    setLoading('status');
    setTimeout(() => {
      const updated = { ...localRequest, status: newStatus };
      setLocalRequest(updated);
      onUpdate(updated);
      setLoading(null);
      toast.success(`Request ${newStatus.replace('_', ' ')} successfully!`);
    }, 800);
  };

  const handleGeneratePDF = () => {
    setLoading('pdf');
    toast.info("Generating digital document PDF...");
    setTimeout(() => {
      const fileName = `${localRequest.documentType || 'Document'}_${localRequest.studentId.studentId.replace(/\//g, '_')}.pdf`;
      const updated = { 
        ...localRequest, 
        uploadedDocuments: [...localRequest.uploadedDocuments, fileName],
        isDocumentPrepared: true
      };
      setLocalRequest(updated);
      onUpdate(updated);
      setLoading(null);
      toast.success('PDF Document generated and added to system!');
    }, 2000);
  };

  const handleUpload = () => {
    setLoading('upload');
    setTimeout(() => {
      const updated = { 
        ...localRequest, 
        uploadedDocuments: [...localRequest.uploadedDocuments, 'scanned_copy.pdf'],
        isDocumentPrepared: true
      };
      setLocalRequest(updated);
      onUpdate(updated);
      setLoading(null);
      toast.success('Document uploaded successfully!');
    }, 1500);
  };

  const handlePreparePhysical = () => {
    setLoading('physical');
    toast.info("Retrieving records and preparing physical document...");
    setTimeout(() => {
      const updated = { 
        ...localRequest, 
        isPhysicalReady: true,
        isDocumentPrepared: true
      };
      setLocalRequest(updated);
      onUpdate(updated);
      setLoading(null);
      toast.success('Physical document is prepared and ready for dispatch!');
    }, 2500);
  };

  const handleSaveDeliveryInfo = () => {
    const updated = { 
      ...localRequest, 
      postalFee: parseFloat(postalFee) || 0,
      trackingNumber: trackingInfo 
    };
    setLocalRequest(updated);
    onUpdate(updated);
    toast.success('Delivery information updated!');
  };

  const handleSend = () => {
    setLoading('send');
    setTimeout(() => {
      const updated = { ...localRequest, status: 'completed' };
      setLocalRequest(updated);
      onUpdate(updated);
      setLoading(null);
      
      if (localRequest.deliveryMethod === 'Email') {
        toast.success(`Document automatically sent to ${localRequest.studentId.email}!`);
      } else {
        toast.success(`Package dispatched via Postal Service! Tracking: ${localRequest.trackingNumber || 'N/A'}`);
      }
    }, 1200);
  };

  const isVerified = localRequest.idVerified && localRequest.clearanceCompleted && localRequest.costShareVerified;
  const isDigital = localRequest.deliveryMethod === 'Email';

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Request Verification</h2>
            <p className="text-sm text-slate-500">Review student details and verify eligibility.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Student Info */}
          <section className="bg-slate-50 p-4 rounded-2xl border border-slate-100 grid grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Student Name</p>
              <p className="font-semibold text-slate-900">{localRequest.studentId.name}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Student ID</p>
              <p className="font-semibold text-slate-900">{localRequest.studentId.studentId}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Department</p>
              <p className="font-semibold text-slate-900">{localRequest.studentId.department}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Delivery Method</p>
              <div className="flex items-center gap-1.5">
                {isDigital ? <Mail size={14} className="text-indigo-600" /> : <Truck size={14} className="text-amber-600" />}
                <p className="font-semibold text-slate-900">{localRequest.deliveryMethod}</p>
              </div>
            </div>
          </section>

          {/* Payment Receipt Display */}
          {localRequest.paymentReceipt && (
            <section className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
              <h3 className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-3 flex items-center gap-2">
                <DollarSign size={14} /> Student Payment Receipt
              </h3>
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 bg-white rounded-lg border flex items-center justify-center overflow-hidden">
                  {localRequest.paymentReceipt.startsWith('data:image') ? (
                    <img src={localRequest.paymentReceipt} alt="Receipt" className="w-full h-full object-cover" />
                  ) : (
                    <FileText className="text-emerald-500" size={32} />
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-emerald-700">Payment Method: {localRequest.paymentMethod || 'Telebirr'}</p>
                  <p className="text-[10px] text-emerald-600">This receipt was uploaded by the student during request submission.</p>
                  <a 
                    href={localRequest.paymentReceipt} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1 mt-2"
                  >
                    <ExternalLink size={12} /> View Full Size
                  </a>
                </div>
              </div>
            </section>
          )}

          {/* Verification Checklist */}
          <section>
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <ShieldCheck size={18} className="text-indigo-600" />
              Verification Checklist
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Verify Student Identity', field: 'idVerified', icon: UserCheck },
                { label: 'Check Clearance Status', field: 'clearanceCompleted', icon: CheckCircle2 },
                { label: 'Verify Cost Share Information', field: 'costShareVerified', icon: CreditCard },
              ].map((item) => {
                const Icon = item.icon;
                const isChecked = localRequest[item.field as keyof StudentRequest] as boolean;
                return (
                  <div 
                    key={item.field}
                    onClick={() => handleToggleVerification(item.field as keyof StudentRequest)}
                    className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                      isChecked 
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700' 
                        : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon size={20} className={isChecked ? 'text-indigo-600' : 'text-slate-400'} />
                      <span className="font-medium">{item.label}</span>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isChecked ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300'
                    }`}>
                      {isChecked && <CheckCircle2 size={14} className="text-white" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Decisions */}
          {localRequest.status !== 'completed' && localRequest.status !== 'rejected' && localRequest.status !== 'paid' && localRequest.status !== 'approved' && (
            <section className="space-y-4">
              <h3 className="font-bold text-slate-900">Possible Decisions</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  disabled={!isVerified || loading !== null}
                  onClick={() => handleStatusChange('approved')}
                  className="flex items-center justify-center gap-2 bg-emerald-600 text-white p-4 rounded-xl font-bold hover:bg-emerald-700 transition-all disabled:opacity-50 disabled:grayscale"
                >
                  {loading === 'status' ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={18} />}
                  Approve Request
                </button>
                <button
                  disabled={loading !== null}
                  onClick={() => handleStatusChange('rejected')}
                  className="flex items-center justify-center gap-2 bg-rose-50 text-rose-600 border border-rose-100 p-4 rounded-xl font-bold hover:bg-rose-100 transition-all"
                >
                  <AlertCircle size={18} />
                  Reject Request
                </button>
              </div>

              {!isVerified && (
                <button
                  disabled={loading !== null}
                  onClick={() => handleStatusChange('payment_required')}
                  className="w-full flex items-center justify-center gap-2 bg-indigo-50 text-indigo-600 border border-indigo-100 p-4 rounded-xl font-bold hover:bg-indigo-100 transition-all"
                >
                  <CreditCard size={18} />
                  Request Payment (Forward to Revenue)
                </button>
              )}
            </section>
          )}

          {/* Payment Status (Visible for paid requests) */}
          {(localRequest.status === 'paid' || localRequest.status === 'approved') && (
             <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-center gap-4">
                <div className="bg-emerald-500 text-white p-2 rounded-lg">
                  <DollarSign size={20} />
                </div>
                <div>
                  <p className="text-emerald-800 font-bold text-sm">Payment Verified by Revenue Office</p>
                  <p className="text-emerald-600 text-xs">The student has completed the payment for this request.</p>
                </div>
             </div>
          )}

          {/* Case-specific Preparation Logic */}
          {(localRequest.status === 'paid' || localRequest.status === 'approved') && localRequest.status !== 'completed' && (
            <section className="space-y-6">
              <div className="flex items-center justify-between border-t border-slate-100 pt-6">
                <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                  <Package size={20} className="text-indigo-600" />
                  Document Preparation
                </h3>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${localRequest.isDocumentPrepared ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {localRequest.isDocumentPrepared ? 'Prepared' : 'Action Required'}
                </span>
              </div>

              {isDigital ? (
                /* Case 1: Digital Document */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <div className="space-y-3">
                    <p className="text-sm font-bold text-slate-700">Digital Tasks</p>
                    <button 
                      onClick={handleGeneratePDF}
                      disabled={loading !== null}
                      className="w-full flex items-center justify-center gap-2 bg-white hover:bg-indigo-50 text-indigo-600 border border-indigo-200 p-3 rounded-xl font-bold transition-all"
                    >
                      {loading === 'pdf' ? <Loader2 className="animate-spin" /> : <Printer size={18} />}
                      Generate PDF
                    </button>
                    <button 
                      onClick={handleUpload}
                      disabled={loading !== null}
                      className="w-full flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 p-3 rounded-xl font-bold transition-all"
                    >
                      {loading === 'upload' ? <Loader2 className="animate-spin" /> : <Upload size={18} />}
                      Upload Manually
                    </button>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Files ready for email:</p>
                    {localRequest.uploadedDocuments.length === 0 ? (
                       <p className="text-xs text-slate-400 italic">No documents prepared yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {localRequest.uploadedDocuments.map((doc, i) => (
                          <div key={i} className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-100">
                            <div className="flex items-center gap-2 text-xs text-slate-600 truncate">
                              <FileText size={14} className="text-indigo-400" />
                              <span className="truncate max-w-[120px]">{doc}</span>
                            </div>
                            <button className="text-indigo-600 hover:text-indigo-700">
                              <ExternalLink size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Case 2: Original Document */
                <div className="space-y-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 space-y-3">
                      <p className="text-sm font-bold text-slate-700">Physical Tasks</p>
                      <button 
                        onClick={handlePreparePhysical}
                        disabled={loading !== null || localRequest.isPhysicalReady}
                        className={`w-full flex items-center justify-center gap-2 p-3 rounded-xl font-bold transition-all ${localRequest.isPhysicalReady ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 cursor-default' : 'bg-white hover:bg-indigo-50 text-indigo-600 border border-indigo-200'}`}
                      >
                        {loading === 'physical' ? <Loader2 className="animate-spin" /> : <Package size={18} />}
                        {localRequest.isPhysicalReady ? 'Document Prepared' : 'Prepare Physical Document'}
                      </button>
                    </div>
                    <div className="flex-1 space-y-3">
                      <p className="text-sm font-bold text-slate-700">Fees & Tracking</p>
                      <div className="space-y-2">
                        <div className="relative">
                          <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input 
                            type="number"
                            placeholder="Service / Postal Fee"
                            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={postalFee}
                            onChange={(e) => setPostalFee(e.target.value)}
                          />
                        </div>
                        <input 
                          type="text"
                          placeholder="Tracking / Delivery Info"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                          value={trackingInfo}
                          onChange={(e) => setTrackingInfo(e.target.value)}
                        />
                        <button 
                          onClick={handleSaveDeliveryInfo}
                          className="w-full text-[10px] font-bold bg-indigo-600 text-white py-1.5 rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                          Update Delivery Info
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-4">
                <button 
                  disabled={!localRequest.isDocumentPrepared || loading !== null}
                  onClick={handleSend}
                  className="w-full flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-2xl font-black transition-all shadow-lg shadow-indigo-100 disabled:opacity-50 disabled:grayscale"
                >
                  {loading === 'send' ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                  FINAL DISPATCH & NOTIFY STUDENT
                </button>
                <p className="text-center text-[10px] text-slate-400 mt-2">
                  {isDigital ? 'An automated email will be sent with the attached documents.' : 'Student will be notified of the tracking information and dispatch.'}
                </p>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestDetail;