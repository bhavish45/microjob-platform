import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Users, ArrowLeft, CheckCircle, Briefcase, MapPin, Phone, User, Star } from 'lucide-react';
import VerificationBadge from '../../components/VerificationBadge';

export default function ManageApplicants() {
    const navigate = useNavigate();
    const [applicants, setApplicants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);
    const [reviewModal, setReviewModal] = useState({ isOpen: false, assignmentId: null, workerName: '', rating: 5, reviewText: '' });

    const handleCompleteAssignment = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        setActionLoading('complete');
        try {
            await axios.put(`http://localhost:5000/api/jobs/assignments/${reviewModal.assignmentId}/complete`, {
                rating: reviewModal.rating,
                reviewText: reviewModal.reviewText
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setReviewModal({ isOpen: false, assignmentId: null, workerName: '', rating: 5, reviewText: '' });
            await fetchApplicants();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to mark as completed.');
        } finally {
            setActionLoading(null);
        }
    };

    const fetchApplicants = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        try {
            const res = await axios.get('http://localhost:5000/api/jobs/applicants', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setApplicants(res.data);
        } catch (err) {
            console.error('Failed to fetch applicants:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApplicants();
    }, [navigate]);

    const handleHire = async (applicationId) => {
        const token = localStorage.getItem('token');
        setActionLoading(applicationId);
        try {
            await axios.post(`http://localhost:5000/api/jobs/applications/${applicationId}/hire`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Refresh data to get new counts and statuses
            await fetchApplicants();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to hire worker.');
        } finally {
            setActionLoading(null);
        }
    };

    const handleCancelHire = async (applicationId) => {
        const token = localStorage.getItem('token');
        setActionLoading(applicationId);
        try {
            await axios.delete(`http://localhost:5000/api/jobs/applications/${applicationId}/hire`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Refresh data to get new counts and statuses
            await fetchApplicants();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to cancel hire.');
        } finally {
            setActionLoading(null);
        }
    };

    // Group applicants by job
    const groupedApplicants = applicants.reduce((acc, curr) => {
        if (!acc[curr.job_id]) {
            acc[curr.job_id] = {
                job_id: curr.job_id,
                job_title: curr.job_title,
                job_status: curr.job_status,
                required_workers: curr.required_workers,
                current_hired: curr.current_hired,
                applicants: []
            };
        }
        acc[curr.job_id].applicants.push(curr);
        return acc;
    }, {});

    const jobGroups = Object.values(groupedApplicants);

    // Sort so Completed/Closed are at the bottom
    jobGroups.sort((a, b) => {
        const isACompleted = a.job_status === 'Completed' || a.job_status === 'Closed';
        const isBCompleted = b.job_status === 'Completed' || b.job_status === 'Closed';
        if (isACompleted && !isBCompleted) return 1;
        if (!isACompleted && isBCompleted) return -1;
        return 0;
    });

    return (
        <div className="min-h-screen bg-background text-on-background py-12 px-gutter">
            <div className="max-w-6xl mx-auto relative">
                <Link to="/workgiver/dashboard" className="inline-flex items-center gap-2 text-primary hover:underline mb-8 font-label-bold">
                    <ArrowLeft size={18} /> Back to Dashboard
                </Link>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
                            <Users className="text-secondary" size={32} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-headline-secondary text-on-surface">Manage Applicants</h1>
                            <p className="text-on-surface-variant">Review candidates and hire workers for your open jobs.</p>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-on-surface-variant glass-panel rounded-xl">Loading applicants...</div>
                ) : jobGroups.length === 0 ? (
                    <div className="glass-panel rounded-xl p-12 flex flex-col items-center justify-center text-center text-on-surface-variant">
                        <Users size={48} className="mb-4 opacity-50" />
                        <p className="font-body text-lg text-on-surface mb-2">No applications yet.</p>
                        <p className="text-sm">When workers apply to your jobs, they will appear here.</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-8">
                        {jobGroups.map(group => (
                            <div key={group.job_id} className="glass-panel rounded-xl overflow-hidden shadow-xl border border-white/5">
                                <div className="bg-surface-container-highest/80 p-6 border-b border-white/10 flex flex-col md:flex-row justify-between md:items-center gap-4">
                                    <div>
                                        <h2 className="text-xl font-label-bold text-on-surface flex items-center gap-2">
                                            <Briefcase size={20} className="text-primary"/> {group.job_title}
                                        </h2>
                                        <div className="flex gap-4 mt-2 text-sm font-label-bold">
                                            <span className={`${group.job_status === 'Open' ? 'text-primary' : 'text-error'}`}>Status: {group.job_status}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="text-right">
                                            <div className="text-sm text-on-surface-variant font-label-bold uppercase">Hired Workers</div>
                                            <div className="text-xl font-headline-secondary">
                                                <span className={group.current_hired >= group.required_workers ? 'text-primary' : 'text-on-surface'}>
                                                    {group.current_hired}
                                                </span> 
                                                <span className="text-on-surface-variant"> / {group.required_workers}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="p-6 flex flex-col gap-4">
                                    {group.applicants.map(app => {
                                        let calculatedAge = '';
                                        if (app.worker_dob) {
                                            const birthDate = new Date(app.worker_dob);
                                            const today = new Date();
                                            calculatedAge = today.getFullYear() - birthDate.getFullYear();
                                            const m = today.getMonth() - birthDate.getMonth();
                                            if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                                                calculatedAge--;
                                            }
                                        }
                                        return (
                                        <div key={app.application_id} className="bg-surface p-6 rounded-xl border border-white/5 hover:border-white/20 transition-colors flex flex-col md:flex-row justify-between gap-6">
                                            <div className="flex gap-4 flex-grow">
                                                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0 border border-primary/20">
                                                    <User className="text-primary" size={24} />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <h3 className="text-lg font-label-bold text-on-surface">{app.worker_name}</h3>
                                                        {Boolean(app.worker_is_verified) && <VerificationBadge role="Worker" />}
                                                    </div>
                                                    <div className="flex flex-wrap gap-3 text-xs text-on-surface-variant font-label-bold mb-3">
                                                        <span className="flex items-center gap-1"><MapPin size={12}/> {app.worker_location || 'Location Not Set'}</span>
                                                        <span className="flex items-center gap-1"><Phone size={12}/> {app.worker_phone || 'No Phone'}</span>
                                                        <span className="flex items-center gap-1 text-secondary"><Star size={12}/> {app.average_rating > 0 ? app.average_rating : 'New Worker'}</span>
                                                        {app.worker_gender && <span className="flex items-center gap-1"><User size={12}/> {app.worker_gender}</span>}
                                                        {calculatedAge !== '' && <span className="flex items-center gap-1"><User size={12}/> {calculatedAge} yrs</span>}
                                                    </div>
                                                    <p className="text-sm text-on-surface-variant leading-relaxed line-clamp-2">{app.worker_bio || 'No bio provided.'}</p>
                                                    <div className="mt-3 text-xs text-on-surface-variant">Applied: {new Date(app.applied_at).toLocaleString()}</div>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-center md:items-end shrink-0 gap-2">
                                                {app.application_status === 'Accepted' ? (
                                                    <>
                                                        <div className="bg-primary/10 border border-primary/30 text-primary px-6 py-2 rounded-full font-bold uppercase flex items-center gap-2">
                                                            <CheckCircle size={18} /> Hired
                                                        </div>
                                                        {app.assignment_status === 'Completed' ? (
                                                            <div className="flex flex-col items-center mt-2">
                                                                <div className="text-xs font-bold text-secondary uppercase tracking-wider">
                                                                    Job Completed
                                                                </div>
                                                                {app.given_rating && (
                                                                    <div className="text-xs text-on-surface-variant font-label-bold flex items-center gap-1 mt-1">
                                                                        You rated: <Star size={12} fill="currentColor" className="text-secondary"/> {app.given_rating}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <div className="flex gap-2 mt-2">
                                                                <button 
                                                                    onClick={() => setReviewModal({ isOpen: true, assignmentId: app.assignment_id, workerName: app.worker_name, rating: 5, reviewText: '' })}
                                                                    className="text-xs font-bold bg-secondary text-on-primary px-3 py-1 rounded hover:opacity-90 uppercase tracking-wider"
                                                                >
                                                                    Mark Completed
                                                                </button>
                                                                <button 
                                                                    onClick={() => handleCancelHire(app.application_id)}
                                                                    disabled={actionLoading === app.application_id}
                                                                    className="text-xs font-bold text-error hover:underline uppercase tracking-wider"
                                                                >
                                                                    {actionLoading === app.application_id ? 'Canceling...' : 'Cancel Hire'}
                                                                </button>
                                                            </div>
                                                        )}
                                                    </>
                                                ) : (
                                                    <button 
                                                        onClick={() => handleHire(app.application_id)}
                                                        disabled={actionLoading === app.application_id || group.current_hired >= group.required_workers || group.job_status !== 'Open'}
                                                        className="w-full md:w-auto bg-primary text-on-primary px-8 py-3 rounded-full font-bold uppercase btn-glow hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                                                    >
                                                        {actionLoading === app.application_id ? 'Processing...' : 'Hire Worker'}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {reviewModal.isOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-panel w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border border-white/10 animate-fade-in relative">
                        <div className="p-6 bg-surface-container-highest/80 border-b border-white/10 flex justify-between items-center">
                            <h3 className="font-headline-secondary text-2xl text-on-surface">Review Worker</h3>
                            <button onClick={() => setReviewModal({ ...reviewModal, isOpen: false })} className="text-on-surface-variant hover:text-on-surface transition-colors">&times;</button>
                        </div>
                        <div className="p-6">
                            <p className="text-on-surface-variant mb-6">You are marking the job completed for <strong className="text-on-surface">{reviewModal.workerName}</strong>. Please leave a rating and review.</p>
                            
                            <form onSubmit={handleCompleteAssignment} className="flex flex-col gap-4">
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-sm uppercase tracking-wider">Rating (1-5)</label>
                                    <div className="flex gap-2">
                                        {[1,2,3,4,5].map(star => (
                                            <button 
                                                type="button"
                                                key={star}
                                                onClick={() => setReviewModal({ ...reviewModal, rating: star })}
                                                className={`p-2 rounded-full transition-colors ${reviewModal.rating >= star ? 'text-secondary' : 'text-on-surface-variant/30 hover:text-secondary/50'}`}
                                            >
                                                <Star size={24} fill={reviewModal.rating >= star ? 'currentColor' : 'none'} />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-sm uppercase tracking-wider">Review</label>
                                    <textarea 
                                        rows="3" required
                                        placeholder="How was their work?"
                                        value={reviewModal.reviewText}
                                        onChange={(e) => setReviewModal({ ...reviewModal, reviewText: e.target.value })}
                                        className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none transition-colors resize-none"
                                    />
                                </div>
                                <div className="flex justify-end gap-4 mt-4">
                                    <button 
                                        type="button" 
                                        onClick={() => setReviewModal({ ...reviewModal, isOpen: false })}
                                        className="px-6 py-2 rounded-full font-bold uppercase text-on-surface-variant hover:bg-white/5 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={actionLoading === 'complete'}
                                        className="bg-primary text-on-primary px-6 py-2 rounded-full font-bold uppercase hover:bg-primary/90 transition-colors disabled:opacity-50"
                                    >
                                        {actionLoading === 'complete' ? 'Submitting...' : 'Submit & Complete'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
