import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Search, Filter, ShieldCheck, ShieldAlert, FileText, CheckCircle, XCircle, ChevronRight, X, Image as ImageIcon } from 'lucide-react';

const VerificationRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  
  // Modal state
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, [statusFilter, search]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      let url = 'http://localhost:5000/api/admin/verifications';
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (search) params.append('search', search);
      if (params.toString()) url += `?${params.toString()}`;

      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRequests(res.data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (status) => {
    if (status === 'Rejected' && !rejectionReason.trim()) {
      alert('Please provide a reason for rejection.');
      return;
    }

    setActionLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/admin/verifications/${selectedRequest.id}`, {
        action: status === 'Verified' ? 'approve' : 'reject',
        rejectionReason: status === 'Rejected' ? rejectionReason : null
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setSelectedRequest(null);
      setRejectionReason('');
      fetchRequests(); // Refresh the list
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update request');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto flex flex-col h-[calc(100vh-4rem)]">
      
      {/* Header section */}
      <div className="mb-8">
        <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">Verification Requests</h1>
        <p className="text-gray-400 text-sm max-w-2xl">
          Review and process user identity verification submissions to maintain platform integrity.
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
        <div className="flex items-center gap-2 bg-[#131919] p-1.5 rounded-lg border border-white/5 w-full sm:w-auto">
          {['All', 'Pending Review', 'Verified', 'Rejected'].map(status => (
            <button 
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-1.5 rounded-md text-xs font-bold tracking-wider uppercase transition-colors ${
                statusFilter === status 
                  ? 'bg-emerald-500/10 text-emerald-400' 
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#131919] border border-white/5 rounded-lg py-2 pl-9 pr-4 text-sm text-gray-200 focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>
      </div>

      {/* Main Table Area */}
      <div className="flex-1 bg-[#131919] rounded-xl border border-white/5 flex flex-col overflow-hidden relative">
        
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
            <div className="w-8 h-8 border-2 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4"></div>
            Loading requests...
          </div>
        ) : requests.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
            <ShieldCheck size={48} className="mb-4 opacity-20" />
            <p className="font-medium text-gray-400">No requests found</p>
            <p className="text-sm">Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="overflow-y-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#181f1f] sticky top-0 z-10 shadow-sm shadow-black/20">
                <tr className="border-b border-white/5 text-gray-500 uppercase text-[10px] tracking-widest font-bold">
                  <th className="p-4 pl-6">Applicant</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Document Type</th>
                  <th className="p-4">Submitted</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="p-4 pl-6">
                      <div className="font-bold text-white text-sm">{req.name}</div>
                      <div className="text-xs text-gray-500">{req.email}</div>
                    </td>
                    <td className="p-4">
                      <span className="bg-white/5 px-2 py-1 rounded text-[10px] font-bold text-gray-300 tracking-wider uppercase">
                        {req.role}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-gray-300">
                        <FileText size={14} className="text-emerald-500" />
                        {req.document_type}
                      </div>
                    </td>
                    <td className="p-4 text-sm text-gray-400">
                      {new Date(req.submitted_at).toLocaleDateString()}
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
                      <button 
                        onClick={() => setSelectedRequest(req)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 text-xs font-bold rounded transition-colors"
                      >
                        Review <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal / Side Panel for Reviewing */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#0D1111] border border-white/10 rounded-xl shadow-2xl w-full max-w-4xl flex flex-col max-h-full relative animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex justify-between items-center p-6 border-b border-white/5 bg-[#131919] rounded-t-xl">
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Review Application</h2>
                <p className="text-sm text-gray-400">Request ID: #{selectedRequest.id}</p>
              </div>
              <button 
                onClick={() => { setSelectedRequest(null); setRejectionReason(''); }}
                className="p-2 text-gray-500 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 flex flex-col lg:flex-row gap-8">
              
              {/* Left Column: Details */}
              <div className="flex-1 space-y-6">
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Applicant Information</h4>
                  <div className="bg-[#131919] rounded-lg p-5 border border-white/5 space-y-4">
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Full Name</p>
                      <p className="text-sm font-bold text-white">{selectedRequest.name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Email Address</p>
                      <p className="text-sm font-bold text-white">{selectedRequest.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">Phone Number</p>
                      <p className="text-sm font-bold text-white">{selectedRequest.phone}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 font-medium">System Role</p>
                      <p className="text-sm font-bold text-emerald-400">{selectedRequest.role}</p>
                    </div>
                  </div>
                </div>

                {selectedRequest.status === 'Pending Review' && (
                  <div>
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Rejection (Optional)</h4>
                    <textarea 
                      placeholder="Provide a reason if rejecting..."
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="w-full bg-[#131919] border border-white/5 rounded-lg p-3 text-sm text-gray-200 focus:outline-none focus:border-red-500/50 transition-colors resize-none h-24"
                    ></textarea>
                  </div>
                )}
              </div>

              {/* Right Column: Document */}
              <div className="flex-[1.5]">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">
                  {selectedRequest.document_type}
                </h4>
                <div className="bg-[#131919] rounded-lg border border-white/5 h-[400px] flex items-center justify-center overflow-hidden relative group">
                  {selectedRequest.document_url && selectedRequest.document_url.match(/\.(jpeg|jpg|gif|png)$/i) ? (
                    <img 
                      src={selectedRequest.document_url} 
                      alt="Document Preview" 
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <div className="text-center p-8 flex flex-col items-center">
                      <ImageIcon size={48} className="text-gray-600 mb-4" />
                      <a 
                        href={selectedRequest.document_url} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="px-4 py-2 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 rounded-md text-sm font-bold transition-colors"
                      >
                        Open External Document
                      </a>
                    </div>
                  )}
                  {/* Overlay for external open even if image */}
                  {selectedRequest.document_url && selectedRequest.document_url.match(/\.(jpeg|jpg|gif|png)$/i) && (
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                      <a 
                        href={selectedRequest.document_url} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="px-4 py-2 bg-white/10 text-white hover:bg-white/20 rounded-md text-sm font-bold transition-colors"
                      >
                        Open Original Image
                      </a>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Action Footer */}
            {selectedRequest.status === 'Pending Review' && (
              <div className="p-6 border-t border-white/5 bg-[#131919] rounded-b-xl flex justify-end gap-3">
                <button 
                  onClick={() => handleAction('Rejected')}
                  disabled={actionLoading}
                  className="px-6 py-2.5 bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  <XCircle size={16} /> Reject Application
                </button>
                <button 
                  onClick={() => handleAction('Verified')}
                  disabled={actionLoading}
                  className="px-6 py-2.5 bg-emerald-500 text-[#0D1111] hover:bg-emerald-400 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                >
                  <CheckCircle size={16} /> Approve & Verify
                </button>
              </div>
            )}
            
            {/* Displaying final status if already processed */}
            {selectedRequest.status !== 'Pending Review' && (
              <div className="p-6 border-t border-white/5 bg-[#131919] rounded-b-xl flex items-center gap-3 text-sm">
                <span className="text-gray-500">Application was marked as</span>
                <span className={`font-bold uppercase tracking-wider ${selectedRequest.status === 'Verified' ? 'text-emerald-500' : 'text-red-500'}`}>
                  {selectedRequest.status}
                </span>
                {selectedRequest.rejection_reason && (
                  <span className="text-gray-400 ml-4 border-l border-white/10 pl-4">
                    Reason: {selectedRequest.rejection_reason}
                  </span>
                )}
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default VerificationRequests;
