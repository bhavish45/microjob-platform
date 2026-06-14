import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Briefcase, Bookmark, Star, Clock, Bell, User, Users, LogOut, CheckCircle, Info, X } from 'lucide-react';
import VerificationBadge from '../../components/VerificationBadge';
import ErrorBoundary from '../../components/ErrorBoundary';

export default function WorkerDashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);
    const [applyingId, setApplyingId] = useState(null);
    const [applicationCount, setApplicationCount] = useState(0);
    const [appliedJobs, setAppliedJobs] = useState(new Set());
    const [savedJobs, setSavedJobs] = useState(new Set());
    const [assignments, setAssignments] = useState([]);
    const [workerStats, setWorkerStats] = useState({ average_rating: 0, total_earnings: 0, completed_jobs: 0 });
    const [unreadNotifs, setUnreadNotifs] = useState(0);
    const [selectedJob, setSelectedJob] = useState(null);
    const [paymentModal, setPaymentModal] = useState({ isOpen: false, assignment: null, amountReceived: '', isFull: true });

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        if (!storedUser || !token) {
            navigate('/login');
            return;
        }
        setUser(JSON.parse(storedUser));

        const fetchJobs = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/jobs', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setJobs(res.data);
                const countRes = await axios.get('http://localhost:5000/api/jobs/applications/count', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setApplicationCount(countRes.data.count);

                const appliedRes = await axios.get('http://localhost:5000/api/jobs/applications/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setAppliedJobs(new Set(appliedRes.data));

                const savedRes = await axios.get('http://localhost:5000/api/jobs/saved/ids', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setSavedJobs(new Set(savedRes.data));

                const assignRes = await axios.get('http://localhost:5000/api/jobs/assignments/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setAssignments(assignRes.data);

                try {
                    const profileRes = await axios.get('http://localhost:5000/api/workers/me', {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setWorkerStats({
                        average_rating: profileRes.data.average_rating || 0,
                        total_earnings: profileRes.data.total_earnings || 0,
                        completed_jobs: profileRes.data.total_reviews || 0 // approximate completed based on reviews
                    });

                    setUser(prev => {
                        const updated = { ...prev, is_verified: profileRes.data.is_verified };
                        localStorage.setItem('user', JSON.stringify(updated));
                        return updated;
                    });
                } catch (e) {
                    console.error("No profile yet", e);
                }

                const notifRes = await axios.get('http://localhost:5000/api/notifications/unread/count', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setUnreadNotifs(notifRes.data.count);

                try {
                    const verRes = await axios.get('http://localhost:5000/api/verification/status', {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setUser(prev => {
                        const updated = { ...prev, is_verified: verRes.data.is_verified };
                        localStorage.setItem('user', JSON.stringify(updated));
                        return updated;
                    });
                } catch (e) {
                    console.error('Failed to fetch verification status:', e);
                }
            } catch (err) {
                console.error('Failed to fetch data:', err);
            } finally {
                setLoadingJobs(false);
            }
        };
        fetchJobs();
    }, [navigate]);

    const handleApplyToggle = async (jobId) => {
        setApplyingId(jobId);
        const isApplied = appliedJobs.has(jobId);
        try {
            const token = localStorage.getItem('token');
            if (isApplied) {
                await axios.delete(`http://localhost:5000/api/jobs/${jobId}/apply`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setApplicationCount(prev => prev - 1);
                const nextApplied = new Set(appliedJobs);
                nextApplied.delete(jobId);
                setAppliedJobs(nextApplied);
            } else {
                await axios.post(`http://localhost:5000/api/jobs/${jobId}/apply`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setApplicationCount(prev => prev + 1);
                const nextApplied = new Set(appliedJobs);
                nextApplied.add(jobId);
                setAppliedJobs(nextApplied);
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Action failed.');
        } finally {
            setApplyingId(null);
        }
    };

    const handleQuitJob = async (jobId) => {
        const token = localStorage.getItem('token');
        setApplyingId(jobId);
        try {
            await axios.delete(`http://localhost:5000/api/jobs/${jobId}/quit`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Job quit successfully, remove from assignments list
            setAssignments(prev => prev.filter(a => a.job_id !== jobId));
            setSelectedJob(null);
        } catch (err) {
            console.error('Failed to quit job', err);
            alert(err.response?.data?.message || 'Failed to quit job');
        } finally {
            setApplyingId(null);
        }
    };

    const handleConfirmPayment = (assignment) => {
        setPaymentModal({ isOpen: true, assignment, amountReceived: assignment.wage_rate, isFull: true });
    };

    const submitPaymentConfirmation = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const assignment = paymentModal.assignment;
        setApplyingId('payment_' + assignment.assignment_id);
        try {
            await axios.put(`http://localhost:5000/api/jobs/assignments/${assignment.assignment_id}/payment`, {
                amountReceived: paymentModal.amountReceived
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Set earnings to this payment amount (latest job only, replaces previous)
            setWorkerStats(prev => ({ ...prev, total_earnings: parseFloat(paymentModal.amountReceived) }));
            setAssignments(prev => prev.map(a => a.assignment_id === assignment.assignment_id ? { ...a, payment_status: 'Received' } : a));
            setPaymentModal({ isOpen: false, assignment: null, amountReceived: '', isFull: true });
        } catch (err) {
            console.error('Failed to confirm payment', err);
            alert(err.response?.data?.message || 'Failed to confirm payment');
        } finally {
            setApplyingId(null);
        }
    };


    const handleSaveToggle = async (jobId) => {
        const isSaved = savedJobs.has(jobId);
        try {
            const token = localStorage.getItem('token');
            if (isSaved) {
                await axios.delete(`http://localhost:5000/api/jobs/${jobId}/save`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const nextSaved = new Set(savedJobs);
                nextSaved.delete(jobId);
                setSavedJobs(nextSaved);
            } else {
                await axios.post(`http://localhost:5000/api/jobs/${jobId}/save`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const nextSaved = new Set(savedJobs);
                nextSaved.add(jobId);
                setSavedJobs(nextSaved);
            }
        } catch (err) {
            console.error('Save action failed', err);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (!user) return <div className="min-h-screen bg-background flex items-center justify-center text-on-surface">Loading...</div>;

    const activeAssignments = assignments.filter(a => a.assignment_status !== 'Completed' && a.assignment_status !== 'Cancelled');
    const pendingPaymentJobs = assignments.filter(a => a.assignment_status === 'Completed' && a.payment_status === 'Pending');
    const completelyFinishedJobs = assignments.filter(a => a.assignment_status === 'Completed' && a.payment_status === 'Received');

    let recommendedJobs = jobs.filter(job => !assignments.some(a => a.job_id === job.id && a.assignment_status !== 'Cancelled'));

    // We don't need to sort hired jobs to the top of recommended since they are filtered out.
    // Just sort by created_at
    recommendedJobs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const isHiredForJob = (jobId) => assignments.some(assign => assign.job_id === jobId && assign.assignment_status !== 'Cancelled');

    const isHiredForSelected = selectedJob && activeAssignments.some(a => a.job_id === selectedJob.id || a.job_id === selectedJob.job_id);
    return (
        <div className="min-h-screen bg-background text-on-background">
            {/* Dashboard Nav */}
            <header className="sticky top-0 w-full z-50 flex justify-between items-center px-gutter py-4 bg-background/80 backdrop-blur-md border-b border-white/10 font-body text-body">
                <div className="font-label-bold text-label-bold text-on-surface uppercase tracking-widest flex items-center gap-2">
                    <User className="text-primary" size={20} />
                    Worker Portal
                </div>
                <div className="flex items-center gap-6">
                    <span className="text-on-surface-variant font-label-bold hidden md:block">Welcome, {user.name}</span>
                    <button onClick={handleLogout} className="flex items-center gap-2 text-error hover:text-error/80 transition-colors font-label-bold">
                        <LogOut size={18} /> Logout
                    </button>
                </div>
            </header>

            <main className="w-full max-w-[1440px] mx-auto px-gutter py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* Sidebar */}
                <aside className="col-span-1 flex flex-col gap-4">
                    <div className="glass-panel p-6 rounded-xl flex flex-col items-center text-center">
                        <div className="w-24 h-24 rounded-full bg-surface-container-highest border border-white/10 mb-4 flex items-center justify-center">
                            <User size={40} className="text-on-surface-variant" />
                        </div>
                        <h3 className="font-headline-secondary text-2xl text-on-surface mb-1">{user.name}</h3>
                        <div className="mb-4">
                            {Number(user.is_verified) === 1 && <VerificationBadge role="Worker" />}
                        </div>
                        <Link to="/worker/profile" className="w-full bg-white/5 hover:bg-white/10 text-on-surface py-2 rounded font-label-bold transition-colors block text-center">Edit Profile</Link>
                    </div>
                    <nav className="glass-panel p-4 rounded-xl flex flex-col gap-2">
                        <Link to="/worker/dashboard" className="flex items-center gap-3 p-3 rounded bg-primary/10 text-primary font-label-bold">
                            <Briefcase size={18} /> Dashboard
                        </Link>
                        <Link to="/worker/saved-jobs" className="flex items-center gap-3 p-3 rounded hover:bg-white/5 text-on-surface-variant font-label-bold transition-colors">
                            <Bookmark size={18} /> Saved Jobs
                        </Link>
                        <Link to="/worker/reviews" className="flex items-center gap-3 p-3 rounded hover:bg-white/5 text-on-surface-variant font-label-bold transition-colors">
                            <Star size={18} /> Reviews
                        </Link>
                        <Link to="/worker/notifications" className="flex items-center justify-between p-3 rounded hover:bg-white/5 text-on-surface-variant font-label-bold transition-colors group">
                            <div className="flex items-center gap-3">
                                <Bell size={18} /> Notifications
                            </div>
                            {unreadNotifs > 0 && (
                                <span className="bg-error text-white text-xs px-2 py-0.5 rounded-full group-hover:scale-110 transition-transform">{unreadNotifs}</span>
                            )}
                        </Link>
                    </nav>
                </aside>

                {/* Main Content */}
                <div className="col-span-1 md:col-span-3 flex flex-col gap-8">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="glass-panel p-6 rounded-xl flex flex-col items-center text-center">
                            <span className="font-headline-lg text-3xl text-primary mb-1">{applicationCount}</span>
                            <span className="font-eyebrow text-on-surface-variant">APPLICATIONS</span>
                        </div>
                        <div className="glass-panel p-6 rounded-xl flex flex-col items-center text-center">
                            <span className="font-headline-lg text-3xl text-primary mb-1">{pendingPaymentJobs.length + completelyFinishedJobs.length}</span>
                            <span className="font-eyebrow text-on-surface-variant">COMPLETED</span>
                        </div>
                        <div className="glass-panel p-6 rounded-xl flex flex-col items-center text-center">
                            <span className="font-headline-lg text-3xl text-primary mb-1">{parseFloat(workerStats.average_rating).toFixed(1)}</span>
                            <span className="font-eyebrow text-on-surface-variant">AVG RATING</span>
                        </div>
                        <div className="glass-panel p-6 rounded-xl flex flex-col items-center text-center">
                            <span className="font-headline-lg text-3xl text-primary mb-1">₹{workerStats.total_earnings || 0}</span>
                            <span className="font-eyebrow text-on-surface-variant">LAST EARNING</span>
                        </div>
                    </div>

                    {/* Action Area */}
                    <div className="glass-panel p-8 rounded-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/4"></div>
                        <h2 className="font-headline-secondary text-3xl text-on-surface mb-2 relative z-10">Find Your Next Job</h2>
                        <p className="text-on-surface-variant mb-6 relative z-10 max-w-xl">Browse hundreds of local micro-jobs in your area. Apply with one click and get hired instantly by verified employers.</p>
                        <div className="flex gap-4 relative z-10">
                            <Link to="/worker/jobs" className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold uppercase btn-glow hover:scale-105 transition-transform inline-block">
                                Browse All Jobs
                            </Link>
                        </div>
                    </div>

                    {/* Pending Payments */}
                    {pendingPaymentJobs.length > 0 && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-label-bold text-xl text-secondary">Pending Payments</h3>
                            </div>
                            <div className="flex flex-col gap-4">
                                {pendingPaymentJobs.map(assignment => (
                                    <div key={assignment.assignment_id} className="glass-panel p-6 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-l-4 border-l-secondary bg-secondary/5">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <h4 className="font-label-bold text-xl text-on-surface">{assignment.title}</h4>
                                                <span className="bg-secondary/20 text-secondary text-xs font-bold px-2 py-1 rounded">COMPLETED</span>
                                            </div>
                                            <p className="text-sm text-on-surface-variant mb-2">Employer: {assignment.employer_name}</p>
                                            <div className="flex flex-wrap items-center gap-4 text-xs font-label-bold text-on-surface-variant">
                                                <span className="flex items-center gap-1 text-secondary">₹{assignment.wage_rate} ({assignment.wage_type})</span>
                                                <span className="text-on-surface-variant">Please confirm if you have received this payment.</span>
                                            </div>
                                        </div>
                                        <div className="flex-shrink-0 flex gap-2">
                                            <button
                                                onClick={() => setSelectedJob(assignment)}
                                                className="bg-transparent border border-white/20 text-on-surface px-6 py-2 rounded-full font-bold uppercase hover:bg-white/10 transition-colors text-sm"
                                            >
                                                View Details
                                            </button>
                                            <button
                                                onClick={() => handleConfirmPayment(assignment)}
                                                disabled={applyingId === 'payment_' + assignment.assignment_id}
                                                className="bg-secondary text-on-primary px-6 py-2 rounded-full font-bold uppercase hover:bg-secondary/90 transition-colors text-sm disabled:opacity-50"
                                            >
                                                {applyingId === 'payment_' + assignment.assignment_id ? 'Confirming...' : 'Confirm Payment'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}



                    {/* Active Assignments */}
                    {activeAssignments.length > 0 && (
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-label-bold text-xl text-on-surface">My Active Jobs</h3>
                            </div>
                            <div className="flex flex-col gap-4">
                                {activeAssignments.map(assignment => (
                                    <div key={assignment.assignment_id} className="glass-panel p-6 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-l-4 border-l-primary bg-primary/5">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <h4 className="font-label-bold text-xl text-on-surface">{assignment.title}</h4>
                                                <span className="bg-primary/20 text-primary text-xs font-bold px-2 py-1 rounded">HIRED</span>
                                            </div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <p className="text-sm text-on-surface-variant">Employer: {assignment.employer_name}</p>
                                                {Boolean(assignment.employer_is_verified) && <VerificationBadge role="Employer" />}
                                            </div>
                                            <div className="flex flex-wrap items-center gap-4 text-xs font-label-bold text-on-surface-variant">
                                                <span className="flex items-center gap-1"><Briefcase size={14} className="text-primary" /> {assignment.location}</span>
                                                <span className="flex items-center gap-1 text-secondary">₹{assignment.wage_rate} ({assignment.wage_type})</span>
                                                <span className="flex items-center gap-1 text-primary-container"><Clock size={14} className="text-primary-container" /> {new Date(assignment.work_date).toLocaleDateString()} at {assignment.work_time}</span>
                                            </div>
                                        </div>
                                        <div className="flex-shrink-0">
                                            <button
                                                onClick={() => setSelectedJob(assignment)}
                                                className="bg-primary text-on-primary px-6 py-2 rounded-full font-bold uppercase hover:bg-primary/90 transition-colors text-sm"
                                            >
                                                View Details
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Recent Jobs */}
                    <div>
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-label-bold text-xl text-on-surface">Recommended for You</h3>
                            <Link to="/worker/jobs" className="text-primary hover:underline font-label-bold text-sm">View All</Link>
                        </div>
                        {loadingJobs ? (
                            <div className="glass-panel p-12 rounded-xl flex flex-col items-center justify-center text-center text-on-surface-variant">
                                <p className="font-body">Loading jobs...</p>
                            </div>
                        ) : recommendedJobs.length === 0 ? (
                            <div className="glass-panel p-12 rounded-xl flex flex-col items-center justify-center text-center text-on-surface-variant">
                                <Clock size={48} className="mb-4 opacity-50" />
                                <p className="font-body">No jobs available right now.</p>
                                <p className="text-sm mt-2 opacity-70">Check back later or update your skills to see more matches.</p>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-4">
                                {recommendedJobs.map(job => (
                                    <div key={job.id} className="glass-panel p-6 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-primary/50 transition-colors border border-white/5">
                                        <div>
                                            <h4 className="font-label-bold text-xl text-on-surface mb-1 flex items-center gap-2">
                                                {job.title}
                                                {isHiredForJob(job.id) ? (
                                                    <span className="text-xs font-bold px-2 py-1 bg-primary/20 text-primary rounded inline-block">HIRED</span>
                                                ) : job.status === 'Filled' ? (
                                                    <span className="text-xs font-bold px-2 py-1 bg-error/20 text-error rounded inline-block">FILLED</span>
                                                ) : null}
                                            </h4>
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-sm text-on-surface-variant font-label-bold">{job.employer_name}</span>
                                                {Boolean(job.employer_is_verified) && <VerificationBadge role="Employer" />}
                                            </div>
                                            <p className="text-sm text-on-surface-variant mb-2 line-clamp-2">{job.description}</p>
                                            <div className="flex flex-wrap items-center gap-4 text-xs font-label-bold text-on-surface-variant">
                                                <span className="flex items-center gap-1"><Briefcase size={14} className="text-primary" /> {job.location}</span>
                                                <span className="flex items-center gap-1 text-secondary">₹{job.wage_rate} ({job.wage_type})</span>
                                                <span>Duration: {job.expected_duration}</span>
                                            </div>
                                        </div>
                                        <div className="flex-shrink-0 w-full md:w-auto mt-4 md:mt-0 flex flex-col md:flex-row gap-3">
                                            <button
                                                onClick={() => handleSaveToggle(job.id)}
                                                className={`p-2 rounded-full border transition-colors flex justify-center items-center ${savedJobs.has(job.id) ? 'bg-primary/20 text-primary border-primary' : 'bg-transparent text-on-surface-variant border-white/20 hover:text-primary hover:border-primary'
                                                    }`}
                                                title={savedJobs.has(job.id) ? "Unsave Job" : "Save Job"}
                                            >
                                                <Bookmark size={20} fill={savedJobs.has(job.id) ? "currentColor" : "none"} />
                                            </button>
                                            <button
                                                onClick={() => setSelectedJob(job)}
                                                className="w-full md:w-auto bg-transparent border border-white/20 text-on-surface px-6 py-2 rounded-full font-bold uppercase hover:bg-white/10 transition-colors flex justify-center items-center gap-2"
                                            >
                                                <Info size={16} /> Details
                                            </button>
                                            <button
                                                onClick={() => handleApplyToggle(job.id)}
                                                disabled={applyingId === job.id || job.status === 'Filled' || isHiredForJob(job.id)}
                                                className={`w-full md:w-auto px-6 py-2 rounded-full font-bold uppercase transition-colors flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${isHiredForJob(job.id)
                                                    ? 'bg-primary/20 text-primary border border-primary/30'
                                                    : job.status === 'Filled'
                                                        ? 'bg-surface-container text-on-surface-variant border border-white/10'
                                                        : appliedJobs.has(job.id)
                                                            ? 'bg-transparent border border-error text-error hover:bg-error hover:text-white'
                                                            : 'bg-primary/10 text-primary border border-primary hover:bg-primary hover:text-on-primary'
                                                    }`}
                                            >
                                                {isHiredForJob(job.id)
                                                    ? 'Hired'
                                                    : job.status === 'Filled'
                                                        ? 'Filled'
                                                        : applyingId === job.id
                                                            ? (appliedJobs.has(job.id) ? 'Canceling...' : 'Applying...')
                                                            : (appliedJobs.has(job.id) ? <><X size={16} /> Cancel Apply</> : <><CheckCircle size={16} /> Apply Now</>)
                                                }
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Job Details Modal */}
            {selectedJob && (
                <ErrorBoundary>
                    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
                        <div className="bg-surface border border-white/10 rounded-xl w-full max-w-2xl my-8 relative shadow-2xl">
                            <div className="sticky top-0 bg-surface border-b border-white/10 p-6 flex justify-between items-start rounded-t-xl z-10">
                                <div>
                                    <h2 className="text-2xl font-headline-secondary text-on-surface mb-2">{selectedJob.title}</h2>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-on-surface-variant font-label-bold">{selectedJob.employer_name}</span>
                                        {Boolean(selectedJob.employer_is_verified) && <VerificationBadge role="Employer" />}
                                    </div>
                                </div>
                                <button onClick={() => setSelectedJob(null)} className="text-on-surface-variant hover:text-error transition-colors p-1">
                                    <X size={24} />
                                </button>
                            </div>
                            <div className="p-6">
                                <div className="flex flex-wrap gap-4 mb-6">
                                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-label-bold flex items-center gap-2"><Briefcase size={14} /> {selectedJob.location}</span>
                                    {selectedJob.expected_duration && <span className="bg-secondary/10 text-secondary px-3 py-1 rounded-full text-sm font-label-bold flex items-center gap-2"><Clock size={14} /> {selectedJob.expected_duration}</span>}
                                    <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-label-bold flex items-center gap-2"><Star size={14} /> ₹{selectedJob.wage_rate} ({selectedJob.wage_type})</span>
                                </div>

                                <div className="mb-6">
                                    <h3 className="font-label-bold text-lg text-on-surface mb-2 uppercase">JOB DESCRIPTION</h3>
                                    <p className="text-on-surface-variant font-body leading-relaxed">{selectedJob.description}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-y-6 gap-x-4 mb-8">
                                    <div>
                                        <h4 className="text-xs font-label-bold text-on-surface-variant uppercase mb-1">Work Date</h4>
                                        <p className="text-on-surface font-body">{selectedJob.work_date ? new Date(selectedJob.work_date).toLocaleDateString() : 'N/A'}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-label-bold text-on-surface-variant uppercase mb-1">Work Time</h4>
                                        <p className="text-on-surface font-body">{selectedJob.work_time}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-label-bold text-on-surface-variant uppercase mb-1">Workers Needed</h4>
                                        <p className="text-on-surface font-body">{selectedJob.required_workers}</p>
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-label-bold text-on-surface-variant uppercase mb-1">Expires On</h4>
                                        <p className="text-on-surface font-body">{selectedJob.expiry_date ? new Date(selectedJob.expiry_date).toLocaleString() : 'N/A'}</p>
                                    </div>
                                </div>

                                <div className="flex justify-end gap-4 border-t border-white/10 pt-6">
                                    <button
                                        onClick={() => setSelectedJob(null)}
                                        className="px-6 py-3 rounded-full font-bold uppercase hover:bg-white/5 transition-colors text-on-surface-variant"
                                    >
                                        CLOSE
                                    </button>
                                    {isHiredForSelected ? (
                                        <button
                                            onClick={() => handleQuitJob(selectedJob.id || selectedJob.job_id)}
                                            disabled={applyingId === (selectedJob.id || selectedJob.job_id)}
                                            className="px-8 py-3 rounded-full font-bold uppercase transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed bg-error text-white hover:bg-error/80"
                                        >
                                            {applyingId === (selectedJob.id || selectedJob.job_id) ? 'Quitting...' : 'Quit Job'}
                                        </button>
                                    ) : selectedJob.payment_status === 'Pending' ? (
                                        <button
                                            onClick={() => handleConfirmPayment(selectedJob)}
                                            disabled={applyingId === 'payment_' + selectedJob.assignment_id}
                                            className="bg-secondary text-on-primary px-8 py-3 rounded-full font-bold uppercase hover:bg-secondary/90 transition-colors disabled:opacity-50"
                                        >
                                            {applyingId === 'payment_' + selectedJob.assignment_id ? 'Confirming...' : 'Confirm Payment'}
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => handleApplyToggle(selectedJob.id)}
                                            disabled={applyingId === selectedJob.id || selectedJob.status === 'Filled' || isHiredForJob(selectedJob.id)}
                                            className={`px-8 py-3 rounded-full font-bold uppercase transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${isHiredForJob(selectedJob.id)
                                                ? 'bg-primary/20 text-primary border border-primary/30'
                                                : selectedJob.status === 'Filled'
                                                    ? 'bg-surface-container text-on-surface-variant border border-white/10'
                                                    : appliedJobs.has(selectedJob.id)
                                                        ? 'bg-transparent border border-error text-error hover:bg-error hover:text-white'
                                                        : 'bg-primary text-on-primary btn-glow hover:scale-105 disabled:hover:scale-100'
                                                }`}
                                        >
                                            {isHiredForJob(selectedJob.id)
                                                ? 'Hired'
                                                : selectedJob.status === 'Filled'
                                                    ? 'Filled'
                                                    : applyingId === selectedJob.id
                                                        ? (appliedJobs.has(selectedJob.id) ? 'Canceling...' : 'Applying...')
                                                        : (appliedJobs.has(selectedJob.id) ? <><X size={18} /> Cancel Apply</> : <><CheckCircle size={18} /> Apply Now</>)
                                            }
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </ErrorBoundary>
            )}

            {/* Payment Modal */}
            {paymentModal.isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-surface border border-white/10 rounded-xl w-full max-w-md my-8 relative shadow-2xl overflow-hidden">
                        <div className="bg-surface border-b border-white/10 p-6 flex justify-between items-center rounded-t-xl z-10">
                            <h2 className="text-xl font-headline-secondary text-on-surface">Confirm Payment</h2>
                            <button onClick={() => setPaymentModal({ isOpen: false, assignment: null, amountReceived: '', isFull: true })} className="text-on-surface-variant hover:text-error transition-colors p-1">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={submitPaymentConfirmation} className="p-6">
                            <p className="text-on-surface-variant text-sm mb-6">
                                Expected payment for <strong>{paymentModal.assignment.title}</strong> is <strong className="text-secondary">₹{paymentModal.assignment.wage_rate}</strong>.
                            </p>

                            <div className="flex flex-col gap-4 mb-6">
                                <label className="flex items-center gap-3 cursor-pointer text-on-surface">
                                    <input
                                        type="radio"
                                        name="payment_type"
                                        checked={paymentModal.isFull}
                                        onChange={() => setPaymentModal({ ...paymentModal, isFull: true, amountReceived: paymentModal.assignment.wage_rate })}
                                        className="accent-secondary w-4 h-4"
                                    />
                                    <span>I received the full amount (₹{paymentModal.assignment.wage_rate})</span>
                                </label>
                                <label className="flex items-center gap-3 cursor-pointer text-on-surface">
                                    <input
                                        type="radio"
                                        name="payment_type"
                                        checked={!paymentModal.isFull}
                                        onChange={() => setPaymentModal({ ...paymentModal, isFull: false, amountReceived: '' })}
                                        className="accent-secondary w-4 h-4"
                                    />
                                    <span>I received a different amount</span>
                                </label>
                            </div>

                            {!paymentModal.isFull && (
                                <div className="mb-6 animate-in fade-in slide-in-from-top-2">
                                    <label className="font-label-bold text-on-surface text-sm uppercase block mb-2">Amount Received (₹)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        required
                                        value={paymentModal.amountReceived}
                                        onChange={(e) => setPaymentModal({ ...paymentModal, amountReceived: e.target.value })}
                                        className="w-full p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-secondary outline-none"
                                        placeholder="Enter exact amount"
                                    />
                                </div>
                            )}

                            <div className="flex justify-end gap-4 mt-8 pt-4 border-t border-white/10">
                                <button
                                    type="button"
                                    onClick={() => setPaymentModal({ isOpen: false, assignment: null, amountReceived: '', isFull: true })}
                                    className="px-6 py-2 rounded-full font-bold uppercase hover:bg-white/5 transition-colors text-on-surface-variant text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={applyingId === 'payment_' + paymentModal.assignment.assignment_id || !paymentModal.amountReceived}
                                    className="bg-secondary text-on-primary px-6 py-2 rounded-full font-bold uppercase hover:bg-secondary/90 transition-colors flex items-center gap-2 text-sm disabled:opacity-50"
                                >
                                    {applyingId === 'payment_' + paymentModal.assignment.assignment_id ? 'Confirming...' : 'Confirm Received'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
