import React, { useState } from 'react';
import { useRequests } from '../../context/RequestContext';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';
import { 
  DollarSign, 
  Search, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  Upload, 
  Eye, 
  Calendar,
  Receipt,
  ArrowRightLeft,
  AlertCircle,
  Building,
  ArrowLeftRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const RevenueDashboard: React.FC = () => {
  const { requests, updateRequestStatus } = useRequests();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  // Filter requests that require revenue verification
  const paymentRequests = [
    ...requests.document.filter(r => r.status === 'Verifying Payment').map(r => ({ ...r, type: 'Document' })),
    ...requests.idReplacement.filter(r => r.status === 'Verifying Payment').map(r => ({ ...r, type: 'ID Replacement' })),
    ...requests.costShare.filter(r => r.status === 'Verifying' || r.status === 'Submitted').map(r => ({ ...r, type: 'Cost Share' }))
  ].sort((a, b) => new Date(b.dateSubmitted).getTime() - new Date(a.dateSubmitted).getTime());

  const filtered = paymentRequests.filter(r => 
    r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleVerify = (req: any, approved: boolean) => {
    const key = req.type === 'ID Replacement' ? 'idReplacement' : 
                req.type === 'Document' ? 'document' : 'costShare';
    
    const updates: any = {
      status: approved ? 'Approved' : 'Rejected',
      revenueStatus: approved ? 'Approved' : 'Rejected',
      officialReceipt: approved ? `REC-${Math.floor(Math.random() * 90000) + 10000}` : undefined
    };

    if (req.type === 'Cost Share') {
      updates.status = approved ? 'Verified' : 'Rejected';
      updates.financeReview = approved ? 'Verified' : 'Not Found';
      updates.financeDate = new Date().toISOString();
    }

    updateRequestStatus(key as any, req.id, updates);
    toast.success(approved ? 'Payment verified and sent back to Registrar' : 'Payment rejected');
    setSelectedPayment(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <header className="max-w-6xl mx-auto mb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-blue-600 font-bold tracking-tight uppercase text-sm">
              <Building className="w-4 h-4" />
              <span>Revenue & Finance Office</span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900">Payment Verification</h1>
            <p className="text-slate-500 max-w-md">Verify student transactions and generate official university receipts.</p>
          </div>
          <div className="flex items-center gap-4 bg-white p-2 rounded-2xl shadow-sm border">
            <div className="flex flex-col px-4 border-r">
              <span className="text-xs font-semibold text-slate-400 uppercase">Awaiting</span>
              <span className="text-xl font-bold text-slate-900">{paymentRequests.length}</span>
            </div>
            <div className="px-4">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        <div className="mb-6 relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by student name or request ID..." 
            className="w-full pl-10 pr-4 py-3 bg-white border rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((req) => (
            <motion.div 
              layoutId={req.id}
              key={req.id}
              className="bg-white rounded-2xl border shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col h-full"
            >
              <div className="flex items-center justify-between mb-4">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getTypeColor(req.type)}`}>
                  {req.type}
                </span>
                <span className="text-[10px] font-mono text-slate-400">{req.id}</span>
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-900 leading-tight mb-1">{req.studentName}</h3>
                <p className="text-sm text-slate-500 mb-4">{req.studentId}</p>
                
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Submission Date</span>
                    <span className="font-medium">{new Date(req.dateSubmitted).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Fee Type</span>
                    <span className="font-bold text-blue-600">{req.type === 'ID Replacement' ? 'ID Fee (150)' : 'Postal Fee (200)'}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => setSelectedPayment(req)}
                  className="flex-1 py-2 text-sm font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" /> View Receipt
                </button>
              </div>
            </motion.div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Receipt className="w-8 h-8 text-slate-300" />
              </div>
              <p className="text-slate-400 font-medium">No pending payments to verify</p>
            </div>
          )}
        </div>
      </main>

      <AnimatePresence>
        {selectedPayment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPayment(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">Payment Verification</h2>
                    <p className="text-slate-500">Review the student's payment submission below.</p>
                  </div>
                  <button onClick={() => setSelectedPayment(null)} className="p-2 hover:bg-slate-100 rounded-full">
                    <XCircle className="w-6 h-6 text-slate-300" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-8 mb-8">
                  <div className="space-y-6">
                    <InfoRow label="Student" value={selectedPayment.studentName} />
                    <InfoRow label="ID" value={selectedPayment.studentId} />
                    <InfoRow label="Request Type" value={selectedPayment.type} />
                    <InfoRow label="Amount" value={selectedPayment.type === 'ID Replacement' ? '150 ETB' : '200 ETB'} />
                  </div>
                  <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 flex flex-col items-center justify-center gap-3">
                    <div className="w-full aspect-square bg-white rounded-xl shadow-sm flex items-center justify-center overflow-hidden">
                      {selectedPayment.paymentReceipt?.startsWith('data:image') ? (
                        <img src={selectedPayment.paymentReceipt} className="w-full h-full object-cover" />
                      ) : (
                        <FileText className="w-12 h-12 text-blue-600" />
                      )}
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Transaction Proof</p>
                      <button className="text-sm font-bold text-blue-600 hover:underline mt-1">view_receipt.pdf</button>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl mb-8 flex gap-3">
                  <AlertCircle className="w-5 h-5 text-orange-500 shrink-0" />
                  <p className="text-xs text-orange-800 leading-relaxed">
                    Once approved, this request will be sent back to the Registrar office for final document preparation and dispatch.
                  </p>
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => handleVerify(selectedPayment, true)}
                    className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5" /> Verify & Send Back
                  </button>
                  <button 
                    onClick={() => handleVerify(selectedPayment, false)}
                    className="px-8 py-4 bg-white text-slate-400 font-bold border rounded-2xl hover:bg-slate-50 transition-all"
                  >
                    Reject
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

const InfoRow = ({ label, value }: { label: string, value: string }) => (
  <div className="space-y-1">
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
    <p className="text-sm font-bold text-slate-800">{value}</p>
  </div>
);

const getTypeColor = (type: string) => {
  switch (type) {
    case 'Document': return 'bg-emerald-100 text-emerald-700';
    case 'ID Replacement': return 'bg-violet-100 text-violet-700';
    case 'Cost Share': return 'bg-amber-100 text-amber-700';
    default: return 'bg-slate-100 text-slate-700';
  }
};

export default RevenueDashboard;