import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { User, ArrowLeft, Save, MapPin, Phone, Mail, FileText, Wrench, Shield, ShieldAlert, ShieldCheck } from 'lucide-react';
import VerificationBadge from '../../components/VerificationBadge';

export default function WorkerProfile() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        location: '',
        bio: '',
        skills: '',
        gender: '',
        dob: '',
        age: ''
    });

    const [verification, setVerification] = useState({
        is_verified: false,
        status: 'Not Verified'
    });
    const [showVerificationModal, setShowVerificationModal] = useState(false);
    const [verificationForm, setVerificationForm] = useState({
        documentType: 'Aadhaar Card',
        documentFile: null,
        declaration: false
    });

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        const fetchProfile = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/workers/me', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const profile = res.data;

                // Calculate age
                let calculatedAge = '';
                if (profile.dob) {
                    const birthDate = new Date(profile.dob);
                    const today = new Date();
                    calculatedAge = today.getFullYear() - birthDate.getFullYear();
                    const m = today.getMonth() - birthDate.getMonth();
                    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                        calculatedAge--;
                    }
                }

                setFormData({
                    name: profile.name || '',
                    email: profile.email || '',
                    phone: profile.phone || '',
                    location: profile.location || '',
                    bio: profile.bio || '',
                    skills: profile.skills || '',
                    gender: profile.gender || '',
                    dob: profile.dob || '',
                    age: calculatedAge
                });

                const verRes = await axios.get('http://localhost:5000/api/verification/status', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setVerification({
                    is_verified: verRes.data.is_verified,
                    status: verRes.data.verification_status
                });
            } catch (err) {
                console.error('Failed to fetch profile data', err);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const token = localStorage.getItem('token');
            await axios.put('http://localhost:5000/api/workers/me', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Profile updated successfully!');
            // Update local storage user name if it changed
            const storedUser = JSON.parse(localStorage.getItem('user'));
            if (storedUser && storedUser.name !== formData.name) {
                storedUser.name = formData.name;
                localStorage.setItem('user', JSON.stringify(storedUser));
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update profile.');
        } finally {
            setSaving(false);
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

    if (loading) return <div className="min-h-screen bg-background flex items-center justify-center text-on-surface">Loading profile...</div>;

    return (
        <div className="min-h-screen bg-background text-on-background py-12 px-gutter">
            <div className="max-w-3xl mx-auto relative">
                <Link to="/worker/dashboard" className="inline-flex items-center gap-2 text-primary hover:underline mb-8 font-label-bold">
                    <ArrowLeft size={18} /> Back to Dashboard
                </Link>

                <div className="flex items-center gap-4 mb-8">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <User className="text-primary" size={32} />
                    </div>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-headline-secondary text-on-surface">Edit Profile</h1>
                            {verification.is_verified ? <VerificationBadge role="Worker" /> : null}
                        </div>
                        <p className="text-on-surface-variant">Update your details to stand out to employers.</p>
                    </div>
                </div>

                <div className="glass-panel p-8 rounded-xl shadow-xl">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        
                        {/* Personal Info Section */}
                        <div>
                            <h3 className="font-label-bold text-primary uppercase mb-4 tracking-widest text-sm border-b border-white/10 pb-2">Personal Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface-variant text-sm">Full Name</label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50" size={18} />
                                        <input 
                                            type="text" name="name" value={formData.name} onChange={handleChange} required
                                            className="w-full bg-surface-container-highest border border-white/10 rounded-lg py-3 pl-10 pr-4 text-on-surface focus:outline-none focus:border-primary/50 transition-colors"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface-variant text-sm">Email Address</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50" size={18} />
                                        <input 
                                            type="email" name="email" value={formData.email} disabled
                                            className="w-full bg-surface-container-highest/50 border border-white/5 rounded-lg py-3 pl-10 pr-4 text-on-surface-variant cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface-variant text-sm">Phone Number</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50" size={18} />
                                        <input 
                                            type="tel" name="phone" value={formData.phone} onChange={handleChange}
                                            className="w-full bg-surface-container-highest border border-white/10 rounded-lg py-3 pl-10 pr-4 text-on-surface focus:outline-none focus:border-primary/50 transition-colors"
                                            placeholder="+1 (555) 000-0000"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface-variant text-sm">Location</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50" size={18} />
                                        <input 
                                            type="text" name="location" value={formData.location} onChange={handleChange}
                                            className="w-full bg-surface-container-highest border border-white/10 rounded-lg py-3 pl-10 pr-4 text-on-surface focus:outline-none focus:border-primary/50 transition-colors"
                                            placeholder="City, State"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface-variant text-sm">Gender</label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50" size={18} />
                                        <input 
                                            type="text" name="gender" value={formData.gender} disabled
                                            className="w-full bg-surface-container-highest/50 border border-white/5 rounded-lg py-3 pl-10 pr-4 text-on-surface-variant cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface-variant text-sm">Age</label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant/50" size={18} />
                                        <input 
                                            type="text" name="age" value={formData.age} disabled
                                            className="w-full bg-surface-container-highest/50 border border-white/5 rounded-lg py-3 pl-10 pr-4 text-on-surface-variant cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Professional Info Section */}
                        <div className="mt-4">
                            <h3 className="font-label-bold text-primary uppercase mb-4 tracking-widest text-sm border-b border-white/10 pb-2">Professional Details</h3>
                            <div className="flex flex-col gap-6">
                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface-variant text-sm">Your Skills</label>
                                    <p className="text-xs text-on-surface-variant/70 mb-1">Separate skills with commas (e.g., Plumbing, Electrician, Heavy Lifting)</p>
                                    <div className="relative">
                                        <Wrench className="absolute left-3 top-4 text-on-surface-variant/50" size={18} />
                                        <textarea 
                                            name="skills" value={formData.skills} onChange={handleChange}
                                            className="w-full bg-surface-container-highest border border-white/10 rounded-lg py-3 pl-10 pr-4 text-on-surface focus:outline-none focus:border-primary/50 transition-colors resize-none"
                                            rows="2"
                                            placeholder="Enter your skills..."
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label className="font-label-bold text-on-surface-variant text-sm">Bio / About Me</label>
                                    <div className="relative">
                                        <FileText className="absolute left-3 top-4 text-on-surface-variant/50" size={18} />
                                        <textarea 
                                            name="bio" value={formData.bio} onChange={handleChange}
                                            className="w-full bg-surface-container-highest border border-white/10 rounded-lg py-3 pl-10 pr-4 text-on-surface focus:outline-none focus:border-primary/50 transition-colors resize-vertical min-h-[120px]"
                                            placeholder="Tell employers about your experience, work ethic, and why they should hire you..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Trust & Verification Section */}
                        <div className="mt-4">
                            <h3 className="font-label-bold text-primary uppercase mb-4 tracking-widest text-sm border-b border-white/10 pb-2">Trust & Verification</h3>
                            <div className="bg-surface-container border border-white/5 p-6 rounded-xl flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center shrink-0">
                                        {verification.status === 'Verified' ? <ShieldCheck className="text-green-500" size={24} /> :
                                         verification.status === 'Pending Review' ? <ShieldAlert className="text-yellow-500" size={24} /> :
                                         <Shield className="text-on-surface-variant" size={24} />}
                                    </div>
                                    <div>
                                        <h4 className="font-label-bold text-on-surface">Identity Verification</h4>
                                        <p className="text-sm text-on-surface-variant">
                                            Status: <span className="font-medium">{verification.status}</span>
                                        </p>
                                    </div>
                                </div>
                                {verification.status !== 'Verified' && verification.status !== 'Pending Review' && (
                                    <button
                                        type="button"
                                        onClick={() => setShowVerificationModal(true)}
                                        className="bg-primary/20 text-primary border border-primary/30 px-4 py-2 rounded-lg font-medium hover:bg-primary/30 transition-colors"
                                    >
                                        Request Verification
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end pt-6 border-t border-white/10 mt-4">
                            <button 
                                type="submit" 
                                disabled={saving}
                                className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold uppercase btn-glow hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2"
                            >
                                {saving ? 'Saving...' : <><Save size={18} /> Save Changes</>}
                            </button>
                        </div>

                    </form>
                </div>
            </div>

            {/* Verification Modal */}
            {showVerificationModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-surface border border-white/10 rounded-2xl p-8 max-w-md w-full relative">
                        <h2 className="text-2xl font-headline-secondary text-on-surface mb-2">Request Verification</h2>
                        <p className="text-sm text-on-surface-variant mb-6">Submit your government ID to get verified and increase trust with employers.</p>
                        
                        <form onSubmit={handleVerificationSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-label-bold text-on-surface-variant mb-1">Document Type</label>
                                <select 
                                    className="w-full bg-surface-container-highest border border-white/10 rounded-lg py-3 px-4 text-on-surface focus:outline-none focus:border-primary/50"
                                    value={verificationForm.documentType}
                                    onChange={(e) => setVerificationForm({...verificationForm, documentType: e.target.value})}
                                >
                                    <option>Aadhaar Card</option>
                                    <option>Voter ID</option>
                                    <option>Driving License</option>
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
                                <p className="text-xs text-on-surface-variant/70 mt-1">Please upload a clear photo or PDF of your ID.</p>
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
                                    I confirm that the information provided is accurate and the document belongs to me.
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
