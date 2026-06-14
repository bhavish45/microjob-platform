import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Briefcase, ArrowLeft } from 'lucide-react';

export default function PostJob() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        wage_rate: '',
        wage_type: 'Fixed',
        location: '',
        work_date: '',
        work_time: '',
        duration_value: '',
        duration_unit: 'Hours',
        required_workers: 1,
        expiry_date: '',
        skills: ''
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Compute min dates for date pickers
    const todayDate = new Date().toISOString().split('T')[0];
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    const todayDateTime = now.toISOString().slice(0, 16);
    
    let minExpiry = todayDateTime;
    if (formData.work_date) {
        const workDateTime = formData.work_date + 'T00:00';
        if (workDateTime > minExpiry) {
            minExpiry = workDateTime;
        }
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                navigate('/login');
                return;
            }
            const submitData = {
                ...formData,
                expected_duration: `${formData.duration_value} ${formData.duration_unit}`
            };
            await axios.post('http://localhost:5000/api/jobs', submitData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            navigate('/workgiver/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to post job. Please try again.');
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background text-on-background py-12 px-gutter">
            <div className="max-w-3xl mx-auto">
                <Link to="/workgiver/dashboard" className="inline-flex items-center gap-2 text-primary hover:underline mb-8 font-label-bold">
                    <ArrowLeft size={18} /> Back to Dashboard
                </Link>

                <div className="glass-panel p-8 rounded-xl bg-surface-container-highest/30 border border-white/5 shadow-xl">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            <Briefcase className="text-primary" size={24} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-headline-secondary text-on-surface">Post a New Job</h1>
                            <p className="text-on-surface-variant">Fill out the details below to attract the best local talent.</p>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-error/10 border border-error/50 text-error p-4 rounded mb-6">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="flex flex-col gap-2">
                                <label className="font-label-bold text-on-surface text-sm uppercase tracking-wider">Job Title</label>
                                <input 
                                    type="text" name="title" required
                                    placeholder="e.g., Experienced Electrician Needed"
                                    value={formData.title} onChange={handleChange}
                                    className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none transition-colors"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="font-label-bold text-on-surface text-sm uppercase tracking-wider">Location</label>
                                <input 
                                    type="text" name="location" required
                                    placeholder="e.g., Downtown, Main Street"
                                    value={formData.location} onChange={handleChange}
                                    className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none transition-colors"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="font-label-bold text-on-surface text-sm uppercase tracking-wider">Description</label>
                            <textarea 
                                name="description" required rows="4"
                                placeholder="Describe the job, requirements, and any specific details..."
                                value={formData.description} onChange={handleChange}
                                className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none transition-colors resize-none"
                            ></textarea>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="flex flex-col gap-2">
                                <label className="font-label-bold text-on-surface text-sm uppercase tracking-wider">Wage Rate (₹)</label>
                                <input 
                                    type="number" name="wage_rate" required min="0" step="0.01"
                                    placeholder="e.g., 50.00"
                                    value={formData.wage_rate} onChange={handleChange}
                                    className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none transition-colors"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="font-label-bold text-on-surface text-sm uppercase tracking-wider">Wage Type</label>
                                <select 
                                    name="wage_type" 
                                    value={formData.wage_type} onChange={handleChange}
                                    className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none transition-colors"
                                >
                                    <option value="Hourly">Hourly</option>
                                    <option value="Daily">Daily</option>
                                    <option value="Fixed">Fixed Amount</option>
                                </select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="font-label-bold text-on-surface text-sm uppercase tracking-wider">Workers Needed</label>
                                <input 
                                    type="number" name="required_workers" required min="1"
                                    value={formData.required_workers} onChange={handleChange}
                                    className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none transition-colors"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="flex flex-col gap-2">
                                <label className="font-label-bold text-on-surface text-sm uppercase tracking-wider">Work Date</label>
                                <input 
                                    type="date" name="work_date" required min={todayDate}
                                    value={formData.work_date} onChange={handleChange}
                                    className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none transition-colors [color-scheme:dark]"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="font-label-bold text-on-surface text-sm uppercase tracking-wider">Work Time</label>
                                <input 
                                    type="time" name="work_time" required
                                    value={formData.work_time} onChange={handleChange}
                                    className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none transition-colors [color-scheme:dark]"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="font-label-bold text-on-surface text-sm uppercase tracking-wider">Duration</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="number" name="duration_value" required min="1"
                                        placeholder="e.g., 4"
                                        value={formData.duration_value} onChange={handleChange}
                                        className="p-3 w-1/2 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none transition-colors"
                                    />
                                    <select 
                                        name="duration_unit" 
                                        value={formData.duration_unit} onChange={handleChange}
                                        className="p-3 w-1/2 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none transition-colors"
                                    >
                                        <option value="Minutes">Minutes</option>
                                        <option value="Hours">Hours</option>
                                        <option value="Weeks">Weeks</option>
                                        <option value="Months">Months</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="flex flex-col gap-2">
                                <label className="font-label-bold text-on-surface text-sm uppercase tracking-wider">Skills Required</label>
                                <input 
                                    type="text" name="skills" 
                                    placeholder="e.g., Wiring, Repair (comma separated)"
                                    value={formData.skills} onChange={handleChange}
                                    className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none transition-colors"
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="font-label-bold text-on-surface text-sm uppercase tracking-wider">Listing Expiry Date</label>
                                <input 
                                    type="datetime-local" name="expiry_date" required min={minExpiry}
                                    value={formData.expiry_date} onChange={handleChange}
                                    className="p-3 bg-surface/50 text-on-surface rounded border border-white/10 focus:border-primary outline-none transition-colors [color-scheme:dark]"
                                />
                            </div>
                        </div>

                        <div className="mt-8 flex justify-end">
                            <button 
                                type="submit" 
                                disabled={isLoading}
                                className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold uppercase tracking-wider btn-glow hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                            >
                                {isLoading ? 'Posting Job...' : 'Publish Job'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
