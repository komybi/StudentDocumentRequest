import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { useRequests } from '../../context/RequestContext';
import { 
  CreditCard, 
  Upload, 
  ArrowLeft, 
  ShieldCheck, 
  Loader2,
  FileCheck,
  AlertCircle,
  FileText,
  X,
  CheckCircle2,
  ImageIcon
} from 'lucide-react';

const PaymentUpload = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { updateRequestStatus } = useRequests();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryParams = new URLSearchParams(location.search);
  const requestId = queryParams.get('requestId');
  const requestType = queryParams.get('type');
  
  const [loading, setLoading] = useState(false);
  const [requestDetails, setRequestDetails] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    paymentMethod: 'Telebirr',
    transactionId: '',
    amount: 0,
    receiptUrl: '' 
  });

  useEffect(() => {
    if (requestId && requestType) {
      const amount = requestType === 'ID Replacement' ? 150 : 200;
      setRequestDetails({
        id: requestId,
        type: requestType,
        amount: amount
      });
      setFormData(prev => ({ ...prev, amount: amount }));
    }
  }, [requestId, requestType]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      
      setSelectedFile(file);
      
      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFilePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setFilePreview(null);
      }
      
      toast.success('File attached successfully');
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestId || !requestType) return toast.error('Request information missing');
    if (!selectedFile) return toast.error('Please upload a payment receipt');
    if (!formData.transactionId) return toast.error('Please enter transaction ID');

    setLoading(true);
    // Simulate backend call (Frontend-only)
    setTimeout(() => {
      const contextKey = requestType === 'ID Replacement' ? 'idReplacement' : 
                         requestType === 'Document' ? 'document' : 'costShare';
      
      updateRequestStatus(contextKey as any, requestId, {
        status: 'Verifying Payment',
        paymentReceipt: filePreview || 'mock-receipt-url',
        paymentMethod: formData.paymentMethod
      });

      setLoading(false);
      toast.success('Payment receipt submitted for verification!');
      navigate('/dashboard');
    }, 2000);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-500 hover:text-emerald-600 font-medium mb-8 transition-colors group"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> Back
      </button>

      <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
        <div className="bg-emerald-600 px-8 py-10 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
                <CreditCard size={120} />
            </div>
          <div className="flex items-center gap-3 mb-2 relative z-10">
            <div className="bg-white bg-opacity-20 p-2 rounded-xl backdrop-blur-md">
              <Upload size={24} />
            </div>
            <h1 className="text-2xl font-bold">Upload Payment Receipt</h1>
          </div>
          <p className="text-emerald-100 opacity-90 relative z-10 max-w-sm">Verify your bank transaction to finalize your request and proceed with processing.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-6">
          {requestDetails && (
            <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-100 p-2 rounded-lg">
                    <FileCheck className="text-emerald-600" size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-emerald-600/70 uppercase tracking-wider">Request for</p>
                  <p className="font-bold text-slate-900 capitalize text-lg">{requestDetails.type}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-emerald-600/70 uppercase tracking-wider">Required Amount</p>
                <p className="font-black text-emerald-700 text-xl">ETB {requestDetails.amount}</p>
              </div>
            </div>
          )}

          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Payment Method</label>
              <div className="grid grid-cols-2 gap-4">
                {['Telebirr', 'CBE'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setFormData({...formData, paymentMethod: method})}
                    className={`p-4 rounded-xl border-2 transition-all text-sm font-bold flex items-center justify-center gap-2 ${
                      formData.paymentMethod === method 
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-600 shadow-sm' 
                      : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
                    }`}
                  >
                    {formData.paymentMethod === method && <CheckCircle2 size={16} />}
                    {method}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Transaction ID</label>
                    <input 
                        required
                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-mono text-slate-700 placeholder:text-slate-400"
                        placeholder="ABC123XYZ..."
                        value={formData.transactionId}
                        onChange={(e) => setFormData({...formData, transactionId: e.target.value})}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Amount Paid (ETB)</label>
                    <input 
                        required
                        type="number"
                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-700 placeholder:text-slate-400 font-bold"
                        placeholder="0.00"
                        value={formData.amount}
                        onChange={(e) => setFormData({...formData, amount: Number(e.target.value)})}
                    />
                </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Upload Receipt Image / File</label>
              
              {!selectedFile ? (
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="group relative cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-10 transition-all hover:border-emerald-400 hover:bg-emerald-50/30"
                >
                    <div className="flex flex-col items-center justify-center gap-3 text-center">
                        <div className="rounded-full bg-white p-4 shadow-sm group-hover:scale-110 transition-transform">
                            <Upload className="text-emerald-500" size={32} />
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-bold text-slate-700">Click to upload or drag and drop</p>
                            <p className="text-xs text-slate-500 font-medium">PNG, JPG or PDF (MAX. 5MB)</p>
                        </div>
                    </div>
                    <input 
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,application/pdf"
                        className="hidden"
                        onChange={handleFileChange}
                    />
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-2xl border-2 border-emerald-100 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-50">
                                {filePreview ? (
                                    <img src={filePreview} alt="Preview" className="h-full w-full rounded-xl object-cover" />
                                ) : (
                                    <FileText className="text-emerald-600" size={24} />
                                )}
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <p className="truncate text-sm font-bold text-slate-800">{selectedFile.name}</p>
                                <p className="text-xs font-medium text-slate-400">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                        </div>
                        <button 
                            type="button"
                            onClick={removeFile}
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>
              )}
              
              <div className="flex items-start gap-2 pt-1 text-[11px] text-slate-400 leading-tight">
                <AlertCircle size={12} className="shrink-0 mt-0.5" />
                <p>Upload a clear photo of your bank receipt or a PDF of your digital transaction. This is a frontend-only demonstration.</p>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button
              disabled={loading}
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200/50 flex items-center justify-center gap-3 disabled:opacity-70 active:scale-[0.98]"
            >
              {loading ? (
                <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Processing...</span>
                </>
              ) : (
                <>
                    <ShieldCheck size={22} />
                    <span>Confirm Payment Submission</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentUpload;