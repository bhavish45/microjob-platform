import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { ShieldAlert, Activity, CheckCircle, Ban, Eye } from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    pendingVerifications: 0,
    totalVerifications: 0
  });
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/admin/verifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const pending = res.data.filter(r => r.status === 'Pending Review').length;
      
      setStats({
        pendingVerifications: pending,
        totalVerifications: res.data.length
      });
      setRequests(res.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching admin dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      
      {/* Header section */}
      <div>
        <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">Admin Dashboard</h1>
        <p className="text-gray-400 text-sm max-w-2xl">
          Centralized monitoring and management of the platform ecosystem.
        </p>
      </div>
      
      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#131919] p-6 rounded-xl border border-emerald-500/20 relative overflow-hidden group">
          <div className="absolute right-0 top-0 opacity-5 group-hover:opacity-10 transition-opacity p-6">
            <ShieldAlert size={100} className="text-emerald-500" />
          </div>
          <h3 className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-4">Pending Verifications</h3>
          <p className="text-6xl font-black text-white mb-6">{loading ? '-' : stats.pendingVerifications}</p>
          <div className="flex items-center gap-2 text-xs text-emerald-400/80 font-medium">
            <CheckCircle size={14} /> All caught up
          </div>
        </div>
        
        <div className="bg-[#131919] p-6 rounded-xl border border-white/5 relative overflow-hidden">
          <div className="absolute right-0 top-0 opacity-5 p-6">
            <Activity size={100} className="text-white" />
          </div>
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Total Requests</h3>
          <p className="text-6xl font-black text-white mb-6">{loading ? '-' : stats.totalVerifications}</p>
          <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
            <Activity size={14} /> Updated just now
          </div>
        </div>
      </div>
      
      {/* Welcome Card */}
      <div className="bg-[#131919] p-8 rounded-xl border border-emerald-500/20">
        <h2 className="text-xl font-serif text-white mb-4">Welcome to the Admin Portal</h2>
        <p className="text-gray-400 text-sm leading-relaxed max-w-3xl">
          Use the sidebar to navigate to the Verification Requests module to review and approve user identities. 
          This helps maintain trust and safety on the platform. All system actions are logged for security and auditing purposes.
        </p>
      </div>

      {/* Mock Table */}
      <div className="bg-[#131919] rounded-xl border border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#181f1f]">
          <h2 className="text-lg font-bold text-white">Recent Verification Requests</h2>
          <Link to="/admin/verifications" className="text-emerald-500 text-sm font-medium hover:text-emerald-400">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 text-gray-500 uppercase text-[10px] tracking-widest font-bold">
                <th className="p-4 pl-6">User Identity</th>
                <th className="p-4">System Role</th>
                <th className="p-4">Account Status</th>
                <th className="p-4 pr-6 text-right">Operational Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-gray-500 text-sm">No recent requests found in the database.</td>
                </tr>
              ) : requests.map(req => (
                <tr key={req.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="p-4 pl-6 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-800 text-gray-300 flex items-center justify-center text-xs font-bold font-serif uppercase">
                      {req.name ? req.name.substring(0, 2) : '??'}
                    </div>
                    <div>
                      <div className="font-bold text-white text-sm">{req.name}</div>
                      <div className="text-xs text-gray-500">{req.email}</div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="bg-white/5 px-2 py-1 rounded text-[10px] font-bold text-gray-300 tracking-wider uppercase">{req.role}</span>
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold tracking-wider uppercase ${
                        req.status === 'Verified' ? 'border-emerald-500/30 text-emerald-400' :
                        req.status === 'Rejected' ? 'border-red-500/30 text-red-400' :
                        'border-yellow-500/30 text-yellow-500'
                      }`}>
                      {req.status === 'Pending Review' && <span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>}
                      {req.status === 'Verified' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>}
                      {req.status === 'Rejected' && <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>}
                      {req.status}
                    </span>
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <span className="text-xs text-gray-500">{new Date(req.submitted_at).toLocaleDateString()}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
