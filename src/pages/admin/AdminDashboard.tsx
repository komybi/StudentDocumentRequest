import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { toast } from 'sonner';
import { 
  Users, 
  FileText, 
  TrendingUp, 
  AlertCircle,
  Shield,
  Settings,
  MoreVertical,
  Activity
} from 'lucide-react';

interface Stats {
  totalStudents: number;
  totalRequests: number;
  pendingRequests: number;
  completedRequests: number;
  revenue: number;
}

const AdminDashboard = () => {
  const { user, isLoading } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchMockData();
    }
  }, [user]);

  const fetchMockData = () => {
    // Frontend-only mock data
    setStats({
      totalStudents: 1250,
      totalRequests: 450,
      pendingRequests: 45,
      completedRequests: 405,
      revenue: 67800
    });
    setUsers([
      { _id: '1', name: 'John Doe', email: 'john@example.com', role: 'student', createdAt: new Date().toISOString() },
      { _id: '2', name: 'Sarah Smith', email: 'sarah@staff.edu', role: 'registrar', createdAt: new Date().toISOString() },
      { _id: '3', name: 'Mike Johnson', email: 'mike@finance.edu', role: 'revenue', createdAt: new Date().toISOString() },
      { _id: '4', name: 'Admin User', email: 'admin@system.com', role: 'admin', createdAt: new Date().toISOString() },
    ]);
    setLoading(false);
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user || user.role !== 'admin') {
    toast.error('Unauthorized access to Admin Dashboard');
    return <Navigate to="/" />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <Shield className="text-indigo-600" />
            System Control Panel
          </h1>
          <p className="text-slate-500 mt-1">Global overview and system management.</p>
        </div>
        <button className="bg-white border border-slate-200 p-2.5 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors">
          <Settings size={20} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <AdminStatCard title="Total Students" value={stats?.totalStudents || 0} icon={<Users />} color="blue" />
        <AdminStatCard title="Active Requests" value={stats?.totalRequests || 0} icon={<FileText />} color="indigo" />
        <AdminStatCard title="Total Revenue" value={`ETB ${stats?.revenue || 0}`} icon={<TrendingUp />} color="emerald" />
        <AdminStatCard title="System Health" value="Optimal" icon={<Activity />} color="rose" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center">
              <h2 className="font-bold text-slate-900">User Management</h2>
              <button className="text-sm font-bold text-indigo-600 hover:underline">Export Data</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Joined</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr><td colSpan={4} className="p-10 text-center">Loading...</td></tr>
                  ) : users.slice(0, 10).map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs">
                            {u.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm">{u.name}</p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                          u.role === 'admin' ? 'bg-indigo-100 text-indigo-700' :
                          u.role === 'registrar' ? 'bg-amber-100 text-amber-700' :
                          u.role === 'revenue' ? 'bg-emerald-100 text-emerald-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors">
                          <MoreVertical size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 rounded-2xl p-6 text-white">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <AlertCircle size={18} className="text-amber-400" />
              System Alerts
            </h3>
            <div className="space-y-4">
              <AlertItem title="Server Backup" time="2h ago" description="Automated daily backup completed successfully." />
              <AlertItem title="New Registration" time="5h ago" description="12 new students registered in the last 24 hours." />
              <AlertItem title="High Traffic" time="Yesterday" description="Significant increase in document requests observed." />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminStatCard = ({ title, value, icon, color }: any) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-5">
    <div className={`w-12 h-12 bg-${color}-50 text-${color}-600 rounded-2xl flex items-center justify-center shrink-0`}>
      {React.cloneElement(icon as React.ReactElement, { size: 24 })}
    </div>
    <div>
      <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">{title}</p>
      <h3 className="text-2xl font-black text-slate-900 mt-0.5">{value}</h3>
    </div>
  </div>
);

const AlertItem = ({ title, time, description }: any) => (
  <div className="border-l-2 border-slate-700 pl-4 py-1">
    <div className="flex justify-between items-center mb-1">
      <h4 className="font-bold text-sm">{title}</h4>
      <span className="text-[10px] text-slate-500">{time}</span>
    </div>
    <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
  </div>
);

export default AdminDashboard;