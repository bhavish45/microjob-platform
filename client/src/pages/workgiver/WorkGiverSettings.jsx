import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Settings, Edit2, Trash2, X, Briefcase, ArrowLeft, Shield, ShieldAlert, ShieldCheck } from 'lucide-react';
import VerificationBadge from '../../components/VerificationBadge';

export default function WorkGiverSettings() {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);
    const [editingJob, setEditingJob] = useState(null);
    const [editFormData, setEditFormData] = useState({});
    const [isSaving, setIsSaving] = useState(false);

    const [verification, setVerification] = useState({
        is_verified: false,
        status: 'Not Verified'
    });
    const [showVerificationModal, setShowVerificationModal] = useState(false);
    const [verificationForm, setVerificationForm] = useState({
        documentType: 'GSTIN',
        documentFile: null,
        declaration: false
    });

    const todayDate = new Date().toISOString().split('T')[0];
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    const todayDateTime = now.toISOString().slice(0, 16);
    
    let minExpiry = todayDateTime;
    if (editFormData.work_date) {
        const workDateTime = editFormData.work_date + 'T00:00';
        if (workDateTime > minExpiry) {
            minExpiry = workDateTime;
        }
    }

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }
            const res = await axios.get('http://localhost:5000/api/jobs/me', {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Filter out completed jobs
            const activeJobs = res.data.filter(j => j.status !== 'Completed' && j.status !== 'Closed');
            setJobs(activeJobs);

            const verRes = await axios.get('http://localhost:5000/api/verification/status', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setVerification({
                is_verified: verRes.data.is_verified,
                status: verRes.data.verification_status
            });
        } catch (err) {
            console.error('Failed to fetch jobs:', err);
        } finally {
            setLoadingJobs(false);
        }
    };

    const handleDelete = async (jobId) => {
        if (!window.confirm('Are you sure you want to delete this job posting? This action cannot be undone.')) return;
        
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/jobs/${jobId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setJobs(jobs.filter(job => job.id !== jobId));
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete job');
        }
    };

    const handleEditClick = (job) => {
        // Format dates if needed, simple approach for now
        setEditFormData({
            title: job.title || '',
            description: job.description || '',
            wage_rate: job.wage_rate || '',
            wage_type: job.wage_type || 'Fixed',
            location: job.location || '',
            work_date: job.work_date ? job.work_date.split('T')[0] : '',
            work_time: job.work_time || '',
            expected_duration: job.expected_duration || '',
            required_workers: job.required_workers || 1,
            expiry_date: job.expiry_date ? job.expiry_date.split('Z')[0] : '', // simple datetime-local format
            skills: '' // Cannot fetch existing skills easily without another endpoint, leaving blank to overwrite or keep empty
        });
        setEditingJob(job);
    };

    const handleEditChange = (e) => {
        setEditFormData({ ...editFormData, [e.target.name]: e.target.value });
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/jobs/${editingJob.id}`, editFormData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setEditingJob(null);
            fetchJobs(); // Refresh list to get updated data
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update job');
        } finally {
            setIsSaving(false);
        }
    };

    const handleVerificationSubmit = async (e) => {
        e.preventDefault();
        if (!verificationForm.declaration) {
            alert('You must confirm the declaration to proceed.');
            return;
        }
        
        if (!verificationForm.documentFile) {
            alert('Please select a document file.');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('documentType', verificationForm.documentType);
            formData.append('documentFile', verificationForm.documentFile);

            await axios.post('http://localhost:5000/api/verification/request', formData, {
                headers: { 
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            setVerification({ ...verification, status: 'Pending Review' });
            setShowVerificationModal(false);
            alert('Verification request submitted successfully.');
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to submit request.');
        }
    };

    return (
        <div className="min-h-screen bg-background text-on-background py-12 px-gutter">
            <div className="max-w-5xl mx-auto relative">
                <Link to="/workgiver/dashboard" className="inline-flex items-center gap-2 text-primary hover:underline mb-8 font-label-bold">
                    <ArrowLeft size={18} /> Back to Dashboard
                </Link>

                <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 rounded-full bg-primary-container/10 flex items-center justify-center shrink-0">
                        <Settings className="text-primary-container" size={24} />
                    </div>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-headline-secondary text-on-surface">Manage Postings & Settings</h1>
                            {verification.is_verified ? <VerificationBadge role="Employer" /> : null}
                        </div>
                        <p className="text-on-surface-variant">Edit or delete your existing job listings and manage your profile.</p>
                    </div>
                </div>

                <div className="glass-panel rounded-xl overflow-hidden shadow-xl mb-8">
                    <div className="p-6 border-b border-white/10 bg-surface-container-highest/50 flex items-center justify-between">
                        <div>
                            <h3 className="font-label-bold text-lg text-on-surface">Trust & Verification</h3>
                            <p className="text-sm text-on-surface-variant">
                                Status: <span className="font-medium">{verification.status}</span>
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center shrink-0">
                                {verification.status === 'Verified' ? <ShieldCheck className="text-green-500" size={20} /> :
                                 verification.status === 'Pending Review' ? <ShieldAlert className="text-yellow-500" size={20} /> :
                                 <Shield className="text-on-surface-variant" size={20} />}
                            </div>
                            {verification.status !== 'Verified' && verification.status !== 'Pending Review' && (
                                <button
                                    type="button"
                                    onClick={() => setShowVerificationModal(true)}
                                    className="bg-primary/20 text-primary border border-primary/30 px-4 py-2 rounded-lg font-medium hover:bg-primary/30 transition-colors text-sm"
                                >
                                    Request Verification
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="glass-panel rounded-xl overflow-hidden shadow-xl">
                    <div className="p-6 border-b border-white/10 bg-surface-container-highest/50">
                        <h3 className="font-label-bold text-lg text-on-surface">Your Posted Jobs</h3>
                    </div>
                    
                    {loadingJobs ? (
                        <div className="p-12 text-center text-on-surface-variant">Loading jobs...</div>
                    ) : jobs.length === 0 ? (
                        <div className="p-12 flex flex-col items-center justify-center text-center text-on-surface-variant">
                            <Briefcase size={48} className="mb-4 opacity-50" />
                            <p className="font-body text-lg text-on-surface mb-2">You haven't posted any jobs yet.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col">
                            {jobs.map(job => (
                                <div key={job.id} className="p-6 border-b border-white/5 hover:bg-white/5 transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                    <div>
                                        <h4 className="font-label-bold text-xl text-on-surface mb-1">{job.title}</h4>
                                        <p className="text-sm text-on-surface-variant mb-2">{job.location} • ${job.wage_rate} ({job.wage_type})</p>
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-bold px-2 py-1 bg-primary/20 text-primary rounded">{job.status}</span>
                                            <span className="text-xs text-on-surface-variant">Workers: {job.required_workers}</span>
                                            <span className="text-xs text-on-surface-variant">Expires: {new Date(job.expiry_date).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button 
                                            onClick={() => handleEditClick(job)}
                                            className="p-2 rounded-full border border-primary text-primary hover:bg-primary hover:text-on-primary transition-colors flex items-center gap-2 text-sm font-bold"
                                        >
                                            <Edit2 size={16} /> Edit
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(job.id)}
                                            className="p-2 rounded-full border border-error text-error hover:bg-error hover:text-white transition-colors flex items-center gap-2 text-sm font-bold"
                                        >
                                            <Trash2 size={16} /> Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Modal */}
            {editingJob && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
                    <div className="bg-surface border border-white/10 rounded-xl w-full max-w-3xl my-8 relative shadow-2xl">
                        <div className="sticky top-0 bg-surface border-b border-white/10 p-6 flex justify-between items-center rounded-t-xl z-10">
                            <h2 className="text-2xl font-headline-secondary text-on-surface">Edit Job Posting</h2>
                            <button onClick={() => setEditingJob(null)} className="text-on-surface-variant hover:text-error transition-colors p-1">
                                <X size={24} />
                            </button>
                        </div>
                        
                        <form onSubmit={handleEditSubmit} className="p-6 flex flex-col gap-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface text-sm uppercase">Job Title</label>
                                    <input 
                                        type="text" name="title" required
                                        value={editFormData.title} onChange={handleEditChange}
                                        className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface text-sm uppercase">Location</label>
                                    <input 
                                        type="text" name="location" required
                                        value={editFormData.location} onChange={handleEditChange}
                                        className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="font-label-bold text-on-surface text-sm uppercase">Description</label>
                                <textarea 
                                    name="description" required rows="3"
                                    value={editFormData.description} onChange={handleEditChange}
                                    className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none resize-none"
                                ></textarea>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface text-sm uppercase">Wage Rate ($)</label>
                                    <input 
                                        type="number" name="wage_rate" required min="0" step="0.01"
                                        value={editFormData.wage_rate} onChange={handleEditChange}
                                        className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface text-sm uppercase">Wage Type</label>
                                    <select 
                                        name="wage_type" 
                                        value={editFormData.wage_type} onChange={handleEditChange}
                                        className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none"
                                    >
                                        <option value="Hourly">Hourly</option>
                                        <option value="Daily">Daily</option>
                                        <option value="Fixed">Fixed Amount</option>
                                    </select>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface text-sm uppercase">Workers Needed</label>
                                    <input 
                                        type="number" name="required_workers" required min="1"
                                        value={editFormData.required_workers} onChange={handleEditChange}
                                        className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface text-sm uppercase">Work Date</label>
                                    <input 
                                        type="date" name="work_date" required min={todayDate}
                                        value={editFormData.work_date} onChange={handleEditChange}
                                        className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none [color-scheme:dark]"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface text-sm uppercase">Work Time</label>
                                    <input 
                                        type="time" name="work_time" required
                                        value={editFormData.work_time} onChange={handleEditChange}
                                        className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none [color-scheme:dark]"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface text-sm uppercase">Duration</label>
                                    <input 
                                        type="text" name="expected_duration" required
                                        value={editFormData.expected_duration} onChange={handleEditChange}
                                        className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface text-sm uppercase">Update Skills</label>
                                    <input 
                                        type="text" name="skills" 
                                        placeholder="(Optional) Re-enter comma separated skills"
                                        value={editFormData.skills} onChange={handleEditChange}
                                        className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none"
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface text-sm uppercase">Expiry Date</label>
                                    <input 
                                        type="datetime-local" name="expiry_date" required min={minExpiry}
                                        value={editFormData.expiry_date} onChange={handleEditChange}
                                        className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none [color-scheme:dark]"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-4 mt-4">
                                <button 
                                    type="button" 
                                    onClick={() => setEditingJob(null)}
                                    className="px-6 py-3 rounded-full font-bold uppercase hover:bg-white/5 transition-colors text-on-surface-variant"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={isSaving}
                                    className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold uppercase btn-glow hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                >
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Verification Modal */}
            {showVerificationModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[110]">
                    <div className="bg-surface border border-white/10 rounded-2xl p-8 max-w-md w-full relative">
                        <h2 className="text-2xl font-headline-secondary text-on-surface mb-2">Request Verification</h2>
                        <p className="text-sm text-on-surface-variant mb-6">Submit your business ID to get verified and increase trust with workers.</p>
                        
                        <form onSubmit={handleVerificationSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-label-bold text-on-surface-variant mb-1">Document Type</label>
                                <select 
                                    className="w-full bg-surface-container-highest border border-white/10 rounded-lg py-3 px-4 text-on-surface focus:outline-none focus:border-primary/50"
                                    value={verificationForm.documentType}
                                    onChange={(e) => setVerificationForm({...verificationForm, documentType: e.target.value})}
                                >
                                    <option>GSTIN</option>
                                    <option>CIN</option>
                                    <option>Business License</option>
                                </select>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-label-bold text-on-surface-variant mb-1">Upload Document Image</label>
                                <input 
                                    type="file" 
                                    accept="image/*,.pdf"
                                    className="w-full bg-surface-container-highest border border-white/10 rounded-lg py-3 px-4 text-on-surface focus:outline-none focus:border-primary/50 text-sm"
                                    onChange={(e) => setVerificationForm({...verificationForm, documentFile: e.target.files[0]})}
                                />
                                <p className="text-xs text-on-surface-variant/70 mt-1">Please upload a clear photo or PDF of your business ID.</p>
                            </div>

                            <div className="flex items-start gap-2 mt-4">
                                <input 
                                    type="checkbox" 
                                    id="declaration" 
                                    className="mt-1"
                                    checked={verificationForm.declaration}
                                    onChange={(e) => setVerificationForm({...verificationForm, declaration: e.target.checked})}
                                />
                                <label htmlFor="declaration" className="text-sm text-on-surface-variant">
                                    I confirm that the information provided is accurate and the document belongs to my business.
                                </label>
                            </div>

                            <div className="flex justify-end gap-3 mt-8">
                                <button 
                                    type="button" 
                                    onClick={() => setShowVerificationModal(false)}
                                    className="px-4 py-2 rounded-lg font-medium text-on-surface-variant hover:bg-surface-container transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    className="px-6 py-2 bg-primary text-on-primary rounded-lg font-medium hover:bg-primary-dark transition-colors"
                                >
                                    Submit Request
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
