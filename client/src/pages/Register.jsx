import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Register() {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '', role: 'Worker', gender: 'Male', dob: '' });
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/auth/register', formData);
            localStorage.setItem('token', res.data.token);
            navigate('/login');
        } catch (err) {
            alert(err.response?.data?.message || 'Registration failed');
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center py-12">
            <div className="glass-panel p-8 rounded-xl w-full max-w-md">
                <h2 className="text-2xl font-headline-lg text-on-surface mb-6">Register</h2>
                <form onSubmit={handleRegister} className="flex flex-col gap-4">
                    <input 
                        type="text" 
                        placeholder="Full Name" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="p-3 bg-surface text-on-surface rounded border border-white/10"
                        required
                    />
                    <input 
                        type="email" 
                        placeholder="Email" 
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="p-3 bg-surface text-on-surface rounded border border-white/10"
                        required
                    />
                    <input 
                        type="password" 
                        placeholder="Password" 
                        value={formData.password}
                        onChange={(e) => setFormData({...formData, password: e.target.value})}
                        className="p-3 bg-surface text-on-surface rounded border border-white/10"
                        required
                    />
                    <select 
                        value={formData.role} 
                        onChange={(e) => setFormData({...formData, role: e.target.value})}
                        className="p-3 bg-surface text-on-surface rounded border border-white/10"
                    >
                        <option value="Worker">Worker</option>
                        <option value="Work Giver">Work Giver</option>
                    </select>
                    <select 
                        value={formData.gender} 
                        onChange={(e) => setFormData({...formData, gender: e.target.value})}
                        className="p-3 bg-surface text-on-surface rounded border border-white/10"
                    >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                    </select>
                    <input 
                        type="date" 
                        value={formData.dob}
                        onChange={(e) => setFormData({...formData, dob: e.target.value})}
                        className="p-3 bg-surface text-on-surface rounded border border-white/10"
                        required
                    />
                    <button type="submit" className="bg-primary text-on-primary py-3 rounded font-bold mt-4 btn-glow">
                        Register
                    </button>
                </form>
            </div>
        </div>
    );
}
