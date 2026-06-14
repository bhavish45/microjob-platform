import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Briefcase, ArrowLeft, Search, Bookmark, Star, Clock, CheckCircle, Info, X } from 'lucide-react';
import VerificationBadge from '../../components/VerificationBadge';

export default function BrowseJobs() {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loadingJobs, setLoadingJobs] = useState(true);
    const [applyingId, setApplyingId] = useState(null);
    const [appliedJobs, setAppliedJobs] = useState(new Set());
    const [savedJobs, setSavedJobs] = useState(new Set());
    const [assignments, setAssignments] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        
        const fetchData = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/jobs', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setJobs(res.data);
                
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
            } catch (err) {
                console.error('Failed to fetch data:', err);
            } finally {
                setLoadingJobs(false);
            }
        };
        fetchData();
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
                const nextApplied = new Set(appliedJobs);
                nextApplied.delete(jobId);
                setAppliedJobs(nextApplied);
            } else {
                await axios.post(`http://localhost:5000/api/jobs/${jobId}/apply`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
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

    // Filter out jobs the worker is already hired for or has completed
    let filteredJobs = jobs.filter(job => {
        const hasAssignment = assignments.some(a => a.job_id === job.id && a.assignment_status !== 'Cancelled');
        if (hasAssignment) return false; // Don't show hired/completed jobs in browse
        return job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
            job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.location.toLowerCase().includes(searchQuery.toLowerCase());
    });

    // Sort by newest first
    filteredJobs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const isHiredForJob = (jobId) => assignments.some(assign => assign.job_id === jobId && assign.assignment_status !== 'Cancelled');

    return (
        <div className="min-h-screen bg-background text-on-background py-12 px-gutter">
            <div className="max-w-6xl mx-auto relative">
                <Link to="/worker/dashboard" className="inline-flex items-center gap-2 text-primary hover:underline mb-8 font-label-bold">
                    <ArrowLeft size={18} /> Back to Dashboard
                </Link>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            <Briefcase className="text-primary" size={24} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-headline-secondary text-on-surface">Browse All Jobs</h1>
                            <p className="text-on-surface-variant">Find the perfect micro-job for you.</p>
                        </div>
                    </div>
                    
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={20} />
                        <input 
                            type="text" 
                            placeholder="Search jobs, skills, locations..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-surface-container-highest border border-white/10 rounded-full py-3 pl-12 pr-4 text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary/50 transition-colors"
                        />
                    </div>
                </div>

                <div className="glass-panel rounded-xl overflow-hidden shadow-xl p-6">
                    {loadingJobs ? (
                        <div className="p-12 text-center text-on-surface-variant">Searching for jobs...</div>
                    ) : filteredJobs.length === 0 ? (
                        <div className="p-12 flex flex-col items-center justify-center text-center text-on-surface-variant">
                            <Search size={48} className="mb-4 opacity-50" />
                            <p className="font-body text-lg text-on-surface mb-2">No jobs match your search.</p>
                            <button onClick={() => setSearchQuery('')} className="mt-4 text-primary font-bold hover:underline">
                                Clear Search
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4">
                            {filteredJobs.map(job => (
                                <div key={job.id} className="bg-surface-container-highest p-6 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-primary/50 transition-colors border border-white/5">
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
                                            <span className="flex items-center gap-1"><Briefcase size={14} className="text-primary"/> {job.location}</span>
                                            <span className="flex items-center gap-1 text-secondary">₹{job.wage_rate} ({job.wage_type})</span>
                                            <span>Duration: {job.expected_duration}</span>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-full md:w-auto mt-4 md:mt-0 flex flex-col md:flex-row gap-3">
                                        <button 
                                            onClick={() => handleSaveToggle(job.id)}
                                            className={`p-2 rounded-full border transition-colors flex justify-center items-center ${
                                                savedJobs.has(job.id) ? 'bg-primary/20 text-primary border-primary' : 'bg-transparent text-on-surface-variant border-white/20 hover:text-primary hover:border-primary'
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
                                            className={`w-full md:w-auto px-6 py-2 rounded-full font-bold uppercase transition-colors flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                                                isHiredForJob(job.id)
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
            
            {/* Job Details Modal */}
            {selectedJob && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
                    <div className="bg-surface border border-white/10 rounded-xl w-full max-w-2xl my-8 relative shadow-2xl">
                        <div className="sticky top-0 bg-surface border-b border-white/10 p-6 flex justify-between items-center rounded-t-xl z-10">
                            <div>
                                <h2 className="text-2xl font-headline-secondary text-on-surface">{selectedJob.title}</h2>
                                <div className="flex items-center gap-2 mt-2">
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
                                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-label-bold flex items-center gap-2"><Briefcase size={14}/> {selectedJob.location}</span>
                                <span className="bg-secondary/10 text-secondary px-3 py-1 rounded-full text-sm font-label-bold flex items-center gap-2"><Clock size={14}/> {selectedJob.expected_duration}</span>
                                <span className="bg-primary-container/10 text-primary-container px-3 py-1 rounded-full text-sm font-label-bold flex items-center gap-2"><Star size={14}/> ₹{selectedJob.wage_rate} ({selectedJob.wage_type})</span>
                            </div>
                            
                            <h3 className="font-label-bold text-on-surface uppercase mb-2">Job Description</h3>
                            <p className="text-on-surface-variant mb-6 whitespace-pre-wrap leading-relaxed">{selectedJob.description}</p>
                            
                            <div className="grid grid-cols-2 gap-4 mb-8">
                                <div>
                                    <h4 className="font-label-bold text-xs text-on-surface-variant uppercase mb-1">Work Date</h4>
                                    <p className="text-on-surface font-body">{new Date(selectedJob.work_date).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <h4 className="font-label-bold text-xs text-on-surface-variant uppercase mb-1">Work Time</h4>
                                    <p className="text-on-surface font-body">{selectedJob.work_time}</p>
                                </div>
                                <div>
                                    <h4 className="font-label-bold text-xs text-on-surface-variant uppercase mb-1">Workers Needed</h4>
                                    <p className="text-on-surface font-body">{selectedJob.required_workers}</p>
                                </div>
                                <div>
                                    <h4 className="font-label-bold text-xs text-on-surface-variant uppercase mb-1">Expires On</h4>
                                    <p className="text-on-surface font-body">{new Date(selectedJob.expiry_date).toLocaleString()}</p>
                                </div>
                            </div>
                            
                            <div className="flex justify-end gap-4 border-t border-white/10 pt-6">
                                <button 
                                    onClick={() => setSelectedJob(null)}
                                    className="px-6 py-3 rounded-full font-bold uppercase hover:bg-white/5 transition-colors text-on-surface-variant"
                                >
                                    Close
                                </button>
                                <button 
                                    onClick={() => handleApplyToggle(selectedJob.id)}
                                    disabled={applyingId === selectedJob.id || selectedJob.status === 'Filled' || isHiredForJob(selectedJob.id)}
                                    className={`px-8 py-3 rounded-full font-bold uppercase transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                                        isHiredForJob(selectedJob.id)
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
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
