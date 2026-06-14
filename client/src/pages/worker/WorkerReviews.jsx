import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowLeft, CheckCircle, Clock } from 'lucide-react';
import axios from 'axios';

export default function WorkerReviews() {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const token = localStorage.getItem('token');
                const assignRes = await axios.get('http://localhost:5000/api/jobs/assignments/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setAssignments(assignRes.data);
            } catch (err) {
                console.error('Failed to fetch assignments:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchReviews();
    }, []);

    const completelyFinishedJobs = assignments.filter(a => a.assignment_status === 'Completed' && a.payment_status === 'Received');

    return (
        <div className="min-h-screen bg-background text-on-background flex flex-col items-center p-6 text-center">
            <Star size={64} className="text-secondary mb-6 mt-12" />
            <h1 className="text-4xl font-headline-secondary text-on-surface mb-4">Your Reviews</h1>
            <p className="text-on-surface-variant mb-8 text-lg">See what employers are saying about your completed work.</p>
            <Link to="/worker/dashboard" className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold hover:scale-105 transition-transform btn-glow flex items-center gap-2 mb-12">
                <ArrowLeft size={18} /> Back to Dashboard
            </Link>

            <div className="w-full max-w-4xl text-left">
                {loading ? (
                    <div className="glass-panel p-12 rounded-xl flex flex-col items-center justify-center text-center text-on-surface-variant">
                        <p className="font-body">Loading your reviews...</p>
                    </div>
                ) : completelyFinishedJobs.length === 0 ? (
                    <div className="glass-panel p-12 rounded-xl flex flex-col items-center justify-center text-center text-on-surface-variant">
                        <CheckCircle size={48} className="mb-4 opacity-50" />
                        <p className="font-body">You don't have any completed jobs with reviews yet.</p>
                        <p className="text-sm mt-2 opacity-70">Finish jobs and confirm payment to see your reviews here.</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-4">
                        {completelyFinishedJobs.map(assignment => (
                            <div key={assignment.assignment_id} className="glass-panel p-6 rounded-xl flex flex-col md:flex-row justify-between items-start gap-4 hover:border-secondary/30 transition-colors border border-white/5 opacity-80">
                                <div className="w-full">
                                    <div className="flex justify-between items-start w-full mb-2">
                                        <h4 className="font-label-bold text-xl text-on-surface">{assignment.title}</h4>
                                        <span className="flex items-center gap-1 text-primary-container text-xs font-bold bg-primary-container/10 px-2 py-1 rounded"><Clock size={12}/> {new Date(assignment.work_date).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-sm text-on-surface-variant mb-4">Employer: {assignment.employer_name}</p>
                                    
                                    {assignment.received_rating ? (
                                        <div className="mt-2 p-4 bg-white/5 rounded border border-white/10 w-full">
                                            <div className="flex items-center gap-1 text-sm font-bold text-secondary mb-2">
                                                <Star size={16} fill="currentColor" /> {assignment.received_rating} Stars
                                            </div>
                                            {assignment.received_review ? (
                                                <p className="text-sm text-on-surface-variant italic">"{assignment.received_review}"</p>
                                            ) : (
                                                <p className="text-sm text-on-surface-variant italic opacity-50">No text review provided.</p>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="mt-2 p-4 bg-white/5 rounded border border-white/10 w-full">
                                            <p className="text-sm text-on-surface-variant italic opacity-50">No rating was left by the employer for this job.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
