import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRequests } from '../../context/RequestContext';
import { 
  LayoutDashboard, 
  FileText, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Plus, 
  ChevronRight,
  TrendingUp,
  Search,
  ArrowUpRight,
  DollarSign,
  Mail,
  Truck,
  CreditCard,
  Bell
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { requests } = useRequests();
  const [searchTerm, setSearchTerm] = useState('');
  const [showNotificationModal, setShowNotificationModal] = useState<{id: string, messages: string[]} | null>(null);

  // Combine all student's requests
  const myRequests = [
    ...requests.clearance.filter(r => r.studentId === user?.id).map(r => ({ ...r, type: 'Clearance' })),
    ...requests.document.filter(r => r.studentId === user?.id).map(r => ({ ...r, type: 'Document' })),
    ...requests.idReplacement.filter(r => r.studentId === user?.id).map(r => ({ ...r, type: 'ID Replacement' })),
    ...requests.costShare.filter(r => r.studentId === user?.id).map(r => ({ ...r, type: 'Cost Share' }))
  ].sort((a, b) => new Date(b.dateSubmitted).getTime() - new Date(a.dateSubmitted).getTime());

  const filtered = myRequests.filter(r => 
    r.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: myRequests.length,
    pending: myRequests.filter(r => r.status === 'Submitted' || r.status === 'Verifying Payment' || r.status === 'Processing' || r.status === 'Payment Required').length,
    completed: myRequests.filter(r => r.status === 'Sent' || r.status === 'Verified' || r.status === 'Ready').length,
  };

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20">
      {/* Hero Header */}
      <div className="bg-white border-b relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                Welcome back, <span className="text-blue-600">{user?.name}</span>
              </h1>
              <p className="mt-2 text-gray-500">Track your university requests and document status in real-time.</p>
            </div>
            <Link 
              to="/request-form"
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all hover:scale-105 active:scale-95"
            >
              <Plus className="w-5 h-5" /> New Request
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
            <StatsMiniCard label="Active Requests" value={stats.pending} icon={<Clock className="text-orange-500" />} />
            <StatsMiniCard label="Completed" value={stats.completed} icon={<CheckCircle2 className="text-green-500" />} />
            <StatsMiniCard label="Student ID" value={user?.id || ''} icon={<FileText className="text-blue-500" />} />
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-5 rounded-2xl border shadow-lg flex flex-col justify-center">
               <p className="text-xs font-bold text-white/70 uppercase tracking-widest">Service Fees</p>
               <div className="mt-2 space-y-1 text-white">
                  <div className="flex justify-between text-sm">
                    <span>ID Replacement:</span>
                    <span className="font-bold">150 ETB</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Postal Service:</span>
                    <span className="font-bold">200 ETB</span>
                  </div>
               </div>
            </div>
          </div>
        </div>
        <div className="absolute right-0 top-0 w-1/3 h-full opacity-5 pointer-events-none">
          <TrendingUp className="w-full h-full text-blue-600" />
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <h2 className="text-xl font-bold text-gray-900">Your Recent Activity</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Filter requests..." 
              className="pl-10 pr-4 py-2 bg-white border rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {filtered.map((req, idx) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={req.id}
              className="bg-white p-5 rounded-2xl border shadow-sm hover:shadow-md transition-shadow group cursor-pointer"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${getTypeColor(req.type)}`}>
                    <RequestIcon type={req.type} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-400 font-mono">{req.id}</span>
                      <span className="w-1 h-1 bg-gray-300 rounded-full" />
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{req.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-gray-900 text-lg group-hover:text-blue-600 transition-colors">
                        {getRequestTitle(req)}
                      </h3>
                      {(req as any).notifications?.length > 0 && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowNotificationModal({ id: req.id, messages: (req as any).notifications });
                          }}
                          className="p-1 bg-red-100 text-red-600 rounded-full hover:bg-red-200 transition-colors"
                        >
                          <Bell size={14} className="animate-pulse" />
                        </button>
                      )}
                    </div>
                    {req.status === 'Payment Required' && (
                      <Link 
                        to={`/payment-upload?requestId=${req.id}&type=${req.type}`}
                        className="text-xs font-bold text-orange-600 flex items-center gap-1 mt-1 hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <CreditCard size={12} /> Upload Receipt Required
                      </Link>
                    )}
                    {(req as any).estimatedDeliveryDate && (
                      <p className="text-xs font-bold text-green-600 flex items-center gap-1 mt-1">
                        <Truck size={12} /> Expected Delivery: {new Date((req as any).estimatedDeliveryDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center justify-between md:justify-end gap-6">
                  <div className="text-right">
                    <StatusDisplay status={req.status} />
                    <p className="text-[10px] text-gray-400 mt-1">Submitted {new Date(req.dateSubmitted).toLocaleDateString()}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-blue-500 transition-colors" />
                </div>
              </div>
            </motion.div>
          ))}

          {filtered.length === 0 && (
            <div className="py-20 text-center bg-white rounded-3xl border-2 border-dashed">
              <p className="text-gray-400 font-medium">No requests found. Start by creating a new one!</p>
            </div>
          )}
        </div>
      </main>

      {/* Notification Modal */}
      <AnimatePresence>
        {showNotificationModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b flex justify-between items-center bg-gray-50">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <Bell className="text-blue-600" size={20} />
                  Notifications for {showNotificationModal.id}
                </h3>
                <button onClick={() => setShowNotificationModal(null)} className="p-1 hover:bg-gray-200 rounded-full">
                   <AlertCircle className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                {showNotificationModal.messages.map((msg, i) => (
                  <div key={i} className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-800">
                    {msg}
                  </div>
                ))}
              </div>
              <div className="p-4 border-t text-center">
                <button 
                  onClick={() => setShowNotificationModal(null)}
                  className="px-6 py-2 bg-gray-900 text-white rounded-lg font-bold text-sm hover:bg-gray-800 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const StatsMiniCard = ({ label, value, icon }: any) => (
  <div className="bg-white p-5 rounded-2xl border shadow-sm flex items-center gap-4">
    <div className="p-3 bg-gray-50 rounded-xl">{icon}</div>
    <div>
      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{label}</p>
      <p className="text-xl font-black text-gray-900">{value}</p>
    </div>
  </div>
);

const StatusDisplay = ({ status }: { status: string }) => {
  const colors: any = {
    'Submitted': 'text-blue-600 bg-blue-50 border-blue-100',
    'Processing': 'text-orange-600 bg-orange-50 border-orange-100',
    'Completed': 'text-green-600 bg-green-50 border-green-100',
    'Approved': 'text-green-600 bg-green-50 border-green-100',
    'Rejected': 'text-red-600 bg-red-50 border-red-100',
    'Verifying Payment': 'text-purple-600 bg-purple-50 border-purple-100',
    'Verified': 'text-emerald-600 bg-emerald-50 border-emerald-100',
    'Payment Required': 'text-amber-600 bg-amber-50 border-amber-100',
    'Preparing': 'text-indigo-600 bg-indigo-50 border-indigo-100',
    'Sent': 'text-teal-600 bg-teal-50 border-teal-100',
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${colors[status] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
      {status}
    </span>
  );
};

const RequestIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'Clearance': return <CheckCircle2 className="w-6 h-6" />;
    case 'Document': return <FileText className="w-6 h-6" />;
    case 'ID Replacement': return <LayoutDashboard className="w-6 h-6" />;
    case 'Cost Share': return <TrendingUp className="w-6 h-6" />;
    default: return <AlertCircle className="w-6 h-6" />;
  }
};

const getRequestTitle = (req: any) => {
  if (req.type === 'Document') return `${req.documentType} Request`;
  if (req.type === 'Clearance') return 'University Clearance';
  if (req.type === 'ID Replacement') return `ID Replacement (${req.reason})`;
  if (req.type === 'Cost Share') return 'Cost Share Verification';
  return 'General Request';
};

const getTypeColor = (type: string) => {
  switch (type) {
    case 'Clearance': return 'bg-blue-50 text-blue-600';
    case 'Document': return 'bg-green-50 text-green-600';
    case 'ID Replacement': return 'bg-purple-50 text-purple-600';
    case 'Cost Share': return 'bg-orange-50 text-orange-600';
    default: return 'bg-gray-50 text-gray-600';
  }
};

export default StudentDashboard;