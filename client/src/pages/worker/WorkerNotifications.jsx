import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bell, ArrowLeft, Check, Trash2, Clock } from 'lucide-react';

export default function WorkerNotifications() {
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchNotifications = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        try {
            const res = await axios.get('http://localhost:5000/api/notifications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(res.data);
        } catch (err) {
            console.error('Failed to fetch notifications', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, [navigate]);

    const markAsRead = async (id) => {
        const token = localStorage.getItem('token');
        try {
            await axios.put(`http://localhost:5000/api/notifications/${id}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Update local state to reflect change without refetching everything
            if (id === 'all') {
                setNotifications(notifications.map(n => ({ ...n, is_read: 1 })));
            } else {
                setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: 1 } : n));
            }
        } catch (err) {
            console.error('Failed to mark read', err);
        }
    };

    return (
        <div className="min-h-screen bg-background text-on-background py-12 px-gutter">
            <div className="max-w-4xl mx-auto relative">
                <Link to="/worker/dashboard" className="inline-flex items-center gap-2 text-primary hover:underline mb-8 font-label-bold">
                    <ArrowLeft size={18} /> Back to Dashboard
                </Link>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            <Bell className="text-primary" size={32} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-headline-secondary text-on-surface">Notifications</h1>
                            <p className="text-on-surface-variant">Stay updated on your job applications and hires.</p>
                        </div>
                    </div>
                    
                    {notifications.some(n => !n.is_read) && (
                        <button 
                            onClick={() => markAsRead('all')}
                            className="bg-surface-container-highest border border-white/10 text-on-surface px-6 py-3 rounded-full font-bold uppercase hover:bg-white/5 transition-colors flex items-center gap-2 text-sm"
                        >
                            <Check size={16} /> Mark All as Read
                        </button>
                    )}
                </div>

                <div className="glass-panel rounded-xl overflow-hidden shadow-xl border border-white/5">
                    {loading ? (
                        <div className="p-12 text-center text-on-surface-variant">Loading notifications...</div>
                    ) : notifications.length === 0 ? (
                        <div className="p-12 flex flex-col items-center justify-center text-center text-on-surface-variant">
                            <Bell size={48} className="mb-4 opacity-50" />
                            <p className="font-body text-lg text-on-surface mb-2">You're all caught up!</p>
                            <p className="text-sm">You have no notifications at this time.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col">
                            {notifications.map(notif => (
                                <div 
                                    key={notif.id} 
                                    onClick={() => !notif.is_read && markAsRead(notif.id)}
                                    className={`p-6 border-b border-white/5 flex gap-4 transition-colors cursor-pointer ${notif.is_read ? 'bg-transparent opacity-75' : 'bg-primary/5 hover:bg-primary/10'}`}
                                >
                                    <div className="shrink-0 mt-1">
                                        {!notif.is_read ? (
                                            <div className="w-3 h-3 rounded-full bg-primary shadow-[0_0_10px_rgba(var(--color-primary),0.8)]"></div>
                                        ) : (
                                            <div className="w-3 h-3 rounded-full bg-white/10"></div>
                                        )}
                                    </div>
                                    <div className="flex-grow">
                                        <h4 className={`text-lg mb-1 ${notif.is_read ? 'text-on-surface-variant font-body' : 'text-on-surface font-label-bold'}`}>
                                            {notif.title}
                                        </h4>
                                        <p className="text-on-surface-variant text-sm mb-2 leading-relaxed">
                                            {notif.message}
                                        </p>
                                        <span className="text-xs text-on-surface-variant/70 flex items-center gap-1 font-label-bold">
                                            <Clock size={12}/> {new Date(notif.created_at).toLocaleString()}
                                        </span>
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
