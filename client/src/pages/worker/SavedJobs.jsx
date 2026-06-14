import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Briefcase, Bookmark, Star, Clock, Bell, User, LogOut, Trash2, ArrowLeft } from 'lucide-react';

export default function SavedJobs() {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        const fetchSavedJobs = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/jobs/saved/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setJobs(res.data);
            } catch (err) {
                console.error('Failed to fetch saved jobs:', err);
            } finally {
                setLoadingJobs(false);
            }
        };
        fetchSavedJobs();
    }, [navigate]);

    const handleUnsave = async (jobId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/jobs/${jobId}/save`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setJobs(jobs.filter(job => job.id !== jobId));
        } catch (err) {
            alert(err.response?.data?.message || 'Action failed.');
        }
    };

    return (
        <div className="min-h-screen bg-background text-on-background py-12 px-gutter">
            <div className="max-w-4xl mx-auto relative">
                <Link to="/worker/dashboard" className="inline-flex items-center gap-2 text-primary hover:underline mb-8 font-label-bold">
                    <ArrowLeft size={18} /> Back to Dashboard
                </Link>

                <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Bookmark className="text-primary" size={24} fill="currentColor" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-headline-secondary text-on-surface">Saved Jobs</h1>
                        <p className="text-on-surface-variant">Jobs you've bookmarked for later.</p>
                    </div>
                </div>

                <div className="glass-panel rounded-xl overflow-hidden shadow-xl">
                    {loadingJobs ? (
                        <div className="p-12 text-center text-on-surface-variant">Loading jobs...</div>
                    ) : jobs.length === 0 ? (
                        <div className="p-12 flex flex-col items-center justify-center text-center text-on-surface-variant">
                            <Bookmark size={48} className="mb-4 opacity-50" />
                            <p className="font-body text-lg text-on-surface mb-2">You haven't saved any jobs yet.</p>
                            <Link to="/worker/dashboard" className="mt-4 text-primary font-bold hover:underline">
                                Browse Jobs
                            </Link>
                        </div>
                    ) : (
                        <div className="flex flex-col">
                            {jobs.map(job => (
                                <div key={job.id} className="p-6 border-b border-white/5 hover:bg-white/5 transition-colors flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                    <div>
                                        <h4 className="font-label-bold text-xl text-on-surface mb-1">{job.title}</h4>
                                        <p className="text-sm text-on-surface-variant mb-2">{job.location} • ₹{job.wage_rate} ({job.wage_type})</p>
                                        <div className="flex items-center gap-3">
                                            <span className="text-xs font-bold px-2 py-1 bg-primary/20 text-primary rounded">{job.status}</span>
                                            <span className="text-xs text-on-surface-variant">Workers Needed: {job.required_workers}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button 
                                            onClick={() => handleUnsave(job.id)}
                                            className="p-2 rounded-full border border-error text-error hover:bg-error hover:text-white transition-colors flex items-center gap-2 text-sm font-bold"
                                        >
                                            <Trash2 size={16} /> Remove
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
