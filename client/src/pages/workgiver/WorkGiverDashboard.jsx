import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Briefcase, Users, CheckSquare, PlusCircle, LogOut, Settings, Bell } from 'lucide-react';
import VerificationBadge from '../../components/VerificationBadge';

export default function WorkGiverDashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [jobs, setJobs] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);
    const [applicantCount, setApplicantCount] = useState(0);
    const [hiredCount, setHiredCount] = useState(0);
    const [unreadNotifs, setUnreadNotifs] = useState(0);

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
                const res = await axios.get('http://localhost:5000/api/jobs/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setJobs(res.data);
                
                const countRes = await axios.get('http://localhost:5000/api/jobs/applicants/count', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setApplicantCount(countRes.data.count);

                const hiredRes = await axios.get('http://localhost:5000/api/jobs/applicants/hired/count', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setHiredCount(hiredRes.data.count);

                const notifRes = await axios.get('http://localhost:5000/api/notifications/unread/count', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setUnreadNotifs(notifRes.data.count);

                const verRes = await axios.get('http://localhost:5000/api/verification/status', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setUser(prev => {
                    const updated = { ...prev, is_verified: verRes.data.is_verified };
                    localStorage.setItem('user', JSON.stringify(updated));
                    return updated;
                });
            } catch (err) {
                console.error('Failed to fetch jobs:', err);
            } finally {
                setLoadingJobs(false);
            }
        };
        fetchJobs();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    if (!user) return <div className="min-h-screen bg-background flex items-center justify-center text-on-surface">Loading...</div>;

    const activeJobs = jobs.filter(j => j.status !== 'Completed' && j.status !== 'Closed');
    const completedJobs = jobs.filter(j => j.status === 'Completed' || j.status === 'Closed');

    return (
        <div className="min-h-screen bg-background text-on-background">
            {/* Dashboard Nav */}
            <header className="sticky top-0 w-full z-50 flex justify-between items-center px-gutter py-4 bg-background/80 backdrop-blur-md border-b border-white/10 font-body text-body">
                <div className="font-label-bold text-label-bold text-on-surface uppercase tracking-widest flex items-center gap-2">
                    <Briefcase className="text-primary" size={20} />
                    Employer Portal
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
                            <Briefcase size={40} className="text-on-surface-variant" />
                        </div>
                        <h3 className="font-headline-secondary text-2xl text-on-surface mb-1">{user.name}</h3>
                        <div className="mb-4">
                            {Number(user.is_verified) === 1 && <VerificationBadge role="Employer" />}
                        </div>
                    </div>

                    <nav className="glass-panel p-4 rounded-xl flex flex-col gap-2">
                        <Link to="/workgiver/dashboard" className="flex items-center gap-3 p-3 rounded bg-primary/10 text-primary font-label-bold">
                            <Briefcase size={18} /> Dashboard
                        </Link>
                        <Link to="/workgiver/post-job" className="flex items-center gap-3 p-3 rounded hover:bg-white/5 text-on-surface-variant font-label-bold transition-colors">
                            <PlusCircle size={18} /> Post a Job
                        </Link>
                        <Link to="/workgiver/applicants" className="flex items-center gap-3 p-3 rounded hover:bg-white/5 text-on-surface-variant font-label-bold transition-colors">
                            <Users size={18} /> Manage Applicants
                        </Link>
                        <Link to="/workgiver/settings" className="flex items-center gap-3 p-3 rounded hover:bg-white/5 text-on-surface-variant font-label-bold transition-colors">
                            <Settings size={18} /> Settings
                        </Link>
                        <Link to="/workgiver/notifications" className="flex items-center justify-between p-3 rounded hover:bg-white/5 text-on-surface-variant font-label-bold transition-colors group">
                            <div className="flex items-center gap-3">
                                <Bell size={18} /> Notifications
                            </div>
                            {unreadNotifs > 0 && (
                                <span className="bg-error text-white text-xs px-2 py-0.5 rounded-full group-hover:scale-110 transition-transform">{unreadNotifs}</span>
                            )}
                        </Link>
                    </nav>

                    <div className="glass-panel p-6 rounded-xl mt-4 bg-gradient-to-br from-surface to-primary/5">
                        <h4 className="font-label-bold text-on-surface mb-2">Need Help?</h4>
                        <p className="text-sm text-on-surface-variant mb-4">Read our guide on how to hire the best local talent quickly.</p>
                        <Link to="/workgiver/guide" className="text-primary text-sm font-bold hover:underline inline-block">Read Guide</Link>
                    </div>
                </aside>

                {/* Main Content */}
                <div className="col-span-1 md:col-span-3 flex flex-col gap-8">
                    {/* Header Action */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h2 className="font-headline-secondary text-3xl text-on-surface">Dashboard Overview</h2>
                            <p className="text-on-surface-variant">Manage your active jobs and applicants.</p>
                        </div>
                        <Link to="/workgiver/post-job" className="bg-primary text-on-primary px-6 py-3 rounded-full font-bold uppercase flex items-center gap-2 btn-glow hover:scale-105 transition-transform">
                            <PlusCircle size={20} /> Post New Job
                        </Link>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="glass-panel p-6 rounded-xl flex items-center gap-6">
                            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                <Briefcase className="text-primary" size={24} />
                            </div>
                            <div>
                                <h3 className="font-headline-lg text-3xl text-on-surface leading-none mb-1">{activeJobs.length}</h3>
                                <p className="font-eyebrow text-on-surface-variant tracking-widest">ACTIVE JOBS</p>
                            </div>
                        </div>
                        <div className="glass-panel p-6 rounded-xl flex items-center gap-6">
                            <div className="w-14 h-14 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
                                <Users className="text-secondary" size={24} />
                            </div>
                            <div>
                                <h3 className="font-headline-lg text-3xl text-on-surface leading-none mb-1">{applicantCount}</h3>
                                <p className="font-eyebrow text-on-surface-variant tracking-widest">TOTAL APPLICANTS</p>
                            </div>
                        </div>
                        <div className="glass-panel p-6 rounded-xl flex items-center gap-6">
                            <div className="w-14 h-14 rounded-full bg-primary-container/10 flex items-center justify-center shrink-0">
                                <CheckSquare className="text-primary-container" size={24} />
                            </div>
                            <div>
                                <h3 className="font-headline-lg text-3xl text-on-surface leading-none mb-1">{hiredCount}</h3>
                                <p className="font-eyebrow text-on-surface-variant tracking-widest">HIRED WORKERS</p>
                            </div>
                        </div>
                    </div>

                    {/* Active Jobs List */}
                    <div className="glass-panel rounded-xl overflow-hidden mt-4">
                        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-surface-container-highest/50">
                            <h3 className="font-label-bold text-lg text-on-surface">Your Active Postings</h3>
                            <button className="text-primary text-sm font-bold hover:underline">View All</button>
                        </div>
                        {loadingJobs ? (
                            <div className="p-12 text-center text-on-surface-variant">Loading jobs...</div>
                        ) : activeJobs.length === 0 ? (
                            <div className="p-12 flex flex-col items-center justify-center text-center text-on-surface-variant">
                                <Briefcase size={48} className="mb-4 opacity-50" />
                                <p className="font-body text-lg text-on-surface mb-2">You haven't posted any jobs yet.</p>
                                <p className="text-sm max-w-sm mb-6">Create your first job posting to start receiving applications from verified local workers.</p>
                                <Link to="/workgiver/post-job" className="border border-primary text-primary px-6 py-2 rounded-full font-bold uppercase hover:bg-primary/10 transition-colors inline-block">
                                    Post a Job
                                </Link>
                            </div>
                        ) : (
                            <div className="flex flex-col">
                                {activeJobs.map(job => (
                                    <div key={job.id} className="p-6 border-b border-white/5 hover:bg-white/5 transition-colors flex justify-between items-center">
                                        <div>
                                            <h4 className="font-label-bold text-lg text-on-surface mb-1">{job.title}</h4>
                                            <p className="text-sm text-on-surface-variant">{job.location} • ₹{job.wage_rate} ({job.wage_type})</p>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-xs font-bold px-2 py-1 bg-primary/20 text-primary rounded mb-2">{job.status}</span>
                                            <span className="text-xs text-on-surface-variant">Workers Needed: {job.required_workers}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Completed Jobs List */}
                    {completedJobs.length > 0 && (
                        <div className="glass-panel rounded-xl overflow-hidden">
                            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-surface-container-highest/50">
                                <h3 className="font-label-bold text-lg text-secondary">Completed Jobs</h3>
                            </div>
                            <div className="flex flex-col">
                                {completedJobs.map(job => (
                                    <div key={job.id} className="p-6 border-b border-white/5 hover:bg-white/5 transition-colors flex justify-between items-center opacity-80">
                                        <div>
                                            <h4 className="font-label-bold text-lg text-on-surface mb-1">{job.title}</h4>
                                            <p className="text-sm text-on-surface-variant">{job.location} • ₹{job.wage_rate} ({job.wage_type})</p>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <span className="text-xs font-bold px-2 py-1 bg-secondary/20 text-secondary rounded mb-2">{job.status}</span>
                                            <span className="text-xs text-on-surface-variant">Workers Required: {job.required_workers}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
