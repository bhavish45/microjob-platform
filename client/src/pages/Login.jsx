import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('/api/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            if (res.data.user.role === 'Worker') {
                navigate('/worker/dashboard');
            } else if (res.data.user.role === 'Admin') {
                navigate('/admin/dashboard');
            } else {
                navigate('/workgiver/dashboard');
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="glass-panel p-8 rounded-xl w-full max-w-md">
                <h2 className="text-2xl font-headline-lg text-on-surface mb-6">Login</h2>
                <form onSubmit={handleLogin} className="flex flex-col gap-4">
                    <input 
                        type="email" 
                        placeholder="Email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="p-3 bg-surface text-on-surface rounded border border-white/10"
                        required
                    />
                    <input 
                        type="password" 
                        placeholder="Password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="p-3 bg-surface text-on-surface rounded border border-white/10"
                        required
                    />
                    <button type="submit" className="bg-primary text-on-primary py-3 rounded font-bold mt-4 btn-glow">
                        Login
                    </button>
                </form>
            </div>
        </div>
    );
}
