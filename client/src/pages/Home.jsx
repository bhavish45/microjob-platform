import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Hls from 'hls.js';
import { 
    ArrowRight, Menu, Search, MapPin, Briefcase, 
    Wrench, Zap, Truck, HardHat, Sparkles, 
    CheckCircle2, ShieldCheck, Star, Clock, Users, Target
} from 'lucide-react';
import axios from 'axios';

export default function Home() {
    const videoRef = useRef(null);
    const navigate = useNavigate();
    const [jobs, setJobs] = useState([]);
    
    // Fetch some recent jobs for the Featured Jobs section
    useEffect(() => {
        const fetchJobs = async () => {
            try {
                // Ignore errors if DB isn't seeded yet
                const res = await axios.get('/api/jobs');
                setJobs(res.data.slice(0, 3)); 
            } catch (err) {
                console.log("No jobs found or DB offline");
            }
        };
        fetchJobs();
    }, []);

    useEffect(() => {
        const video = videoRef.current;
        const videoSrc = 'https://stream.mux.com/tLkHO1qZoaaQOUeVWo8hEBeGQfySP02EPS02BmnNFyXys.m3u8';
        
        if (Hls.isSupported()) {
            const hls = new Hls({ enableWorker: false });
            hls.loadSource(videoSrc);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, function() {
                video.play().catch(e => console.log("Autoplay prevented"));
            });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            video.src = videoSrc;
            video.addEventListener('loadedmetadata', function() {
                video.play().catch(e => console.log("Autoplay prevented"));
            });
        }
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        // Since we don't have a dedicated search page yet, we can route to login or worker dashboard
        // Normally, this would route to a /search page with query params
        alert('Search functionality will be available in the Worker Dashboard!');
    };

    return (
        <>
            {/* Global Background Elements */}
            <div className="fixed inset-0 pointer-events-none z-[-1] flex justify-center w-full h-full bg-background">
                <div className="w-full max-w-[1440px] h-full relative border-x border-white/[0.05]">
                    <div className="absolute left-1/4 top-0 w-px h-full bg-white/[0.05]"></div>
                    <div className="absolute left-1/2 top-0 w-px h-full bg-white/[0.05]"></div>
                    <div className="absolute left-3/4 top-0 w-px h-full bg-white/[0.05]"></div>
                    <div className="absolute top-[30%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] max-w-[800px] max-h-[800px] rounded-full bg-primary/[0.08] blur-[120px]"></div>
                </div>
            </div>

            {/* Navigation Header */}
            <header className="fixed top-0 w-full z-50 flex justify-between items-center px-gutter py-4 bg-background/80 backdrop-blur-md border-b border-white/10 font-body text-body">
                <Link to="/" className="font-label-bold text-label-bold text-on-surface uppercase tracking-widest flex items-center gap-2">
                    <Zap className="text-primary" size={20} />
                    CodeNest Jobs
                </Link>
                <nav className="hidden md:flex gap-8">
                    <a className="text-on-surface-variant font-label-bold hover:text-primary transition-colors duration-300" href="#how-it-works">HOW IT WORKS</a>
                    <a className="text-on-surface-variant font-label-bold hover:text-primary transition-colors duration-300" href="#categories">CATEGORIES</a>
                    <a className="text-on-surface-variant font-label-bold hover:text-primary transition-colors duration-300" href="#why-us">WHY US</a>
                </nav>
                <div className="flex items-center gap-6">
                    <Link to="/login" className="hidden md:block text-on-surface-variant font-label-bold hover:text-primary transition-colors duration-300">
                        Login
                    </Link>
                    <Link to="/register" className="bg-primary text-on-primary font-label-bold uppercase rounded-full px-6 py-2 scale-95 active:scale-90 transition-transform btn-glow">
                        Register Now
                    </Link>
                    <Menu className="md:hidden text-on-surface-variant" />
                </div>
            </header>

            <main className="relative w-full flex flex-col items-center">
                
                {/* 1. Hero Section */}
                <section className="relative w-full h-screen min-h-[800px] flex items-center justify-center pt-20 overflow-hidden">
                    <div className="absolute inset-0 z-[-1] w-full h-full">
                        <video ref={videoRef} autoPlay loop muted playsInline className="w-full h-full object-cover opacity-60 mix-blend-screen"></video>
                        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/80 to-background"></div>
                    </div>
                    
                    <div className="w-full max-w-[1440px] px-gutter relative flex flex-col md:flex-row items-center justify-between">
                        <div className="w-full md:w-1/2 flex flex-col items-start gap-6 z-10">
                            <span className="font-eyebrow text-eyebrow text-primary uppercase tracking-widest flex items-center gap-2">
                                <span className="w-8 h-px bg-primary/50"></span>
                                Local Hiring, Simplified
                            </span>
                            <h1 className="font-headline-xl text-headline-xl text-on-surface leading-tight uppercase tracking-tight" style={{fontSize: 'clamp(40px, 6vw, 64px)'}}>
                                HIRE TRUSTED LOCAL LABOR <span className="text-primary">INSTANTLY.</span>
                            </h1>
                            <p className="font-body text-body text-white/70 max-w-[512px]">
                                Connect directly with verified manual laborers, freelancers, and skilled tradesmen in your community. No middlemen, total transparency.
                            </p>
                            <div className="mt-6 flex flex-wrap gap-4">
                                <Link to="/register" className="flex items-center gap-3 bg-primary text-on-primary font-bold uppercase rounded-full pl-8 pr-6 py-4 btn-glow transition-all hover:scale-105">
                                    Find Work
                                    <ArrowRight size={20} />
                                </Link>
                                <Link to="/register" className="flex items-center gap-3 glass-panel text-on-surface font-bold uppercase rounded-full px-8 py-4 transition-all hover:bg-white/5">
                                    Hire Workers
                                </Link>
                            </div>
                        </div>

                        {/* Liquid Glass Verification Card */}
                        <div className="hidden md:flex w-full md:w-1/2 justify-end relative z-10 mr-12">
                            <div className="glass-panel w-[240px] h-[240px] rounded-xl p-6 flex flex-col justify-between translate-x-[50px] translate-y-[-50px] hover:translate-y-[-55px] transition-transform duration-500 relative overflow-hidden">
                                <div className="absolute inset-0 rounded-xl p-[1px] pointer-events-none" style={{
                                    background: 'linear-gradient(180deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 100%)',
                                    WebkitMaskComposite: 'xor',
                                    maskComposite: 'exclude',
                                    WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                                }}></div>
                                <div className="font-eyebrow text-[12px] text-primary tracking-widest flex items-center gap-2">
                                    <ShieldCheck size={16} /> VERIFIED
                                </div>
                                <div>
                                    <h3 className="font-label-bold text-[18px] text-on-surface mb-2 leading-snug">
                                        Community <span className="font-headline-secondary italic">Trusted</span> Ratings
                                    </h3>
                                    <p className="font-body text-[12px] leading-relaxed text-on-surface-variant">Every worker is vetted through our transparent dual-rating system.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 2. Search Section */}
                <section className="w-full max-w-[1440px] px-gutter py-12 relative z-10 -mt-24">
                    <form onSubmit={handleSearch} className="w-full max-w-4xl mx-auto glass-panel bg-surface-container/90 backdrop-blur-xl rounded-full p-2 flex flex-col md:flex-row items-center gap-2 border border-white/10 shadow-2xl">
                        <div className="flex-1 flex items-center gap-3 px-4 w-full border-b md:border-b-0 md:border-r border-white/10 py-2 md:py-0">
                            <Search className="text-primary" size={20} />
                            <input className="w-full bg-transparent border-none text-on-surface font-body focus:outline-none placeholder:text-on-surface-variant/60" placeholder="Job title or skill (e.g., Plumber)" type="text"/>
                        </div>
                        <div className="flex-1 flex items-center gap-3 px-4 w-full py-2 md:py-0">
                            <MapPin className="text-primary" size={20} />
                            <input className="w-full bg-transparent border-none text-on-surface font-body focus:outline-none placeholder:text-on-surface-variant/60" placeholder="Location" type="text"/>
                        </div>
                        <button type="submit" className="w-full md:w-auto bg-primary text-on-primary rounded-full px-8 py-4 font-bold btn-glow whitespace-nowrap uppercase tracking-wide">
                            Search Jobs
                        </button>
                    </form>
                </section>

                {/* 3. Worker Categories */}
                <section id="categories" className="w-full max-w-[1440px] px-gutter py-24 relative z-10">
                    <div className="text-center mb-16">
                        <h2 className="font-headline-lg text-4xl text-on-surface mb-4">Browse Top Categories</h2>
                        <p className="text-on-surface-variant font-body max-w-2xl mx-auto">Find exactly the right talent for your project from our pool of skilled local workers.</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                        {[
                            { icon: Wrench, name: "Plumbing", count: "124 Jobs" },
                            { icon: Zap, name: "Electrical", count: "89 Jobs" },
                            { icon: Truck, name: "Driving", count: "215 Jobs" },
                            { icon: HardHat, name: "Construction", count: "156 Jobs" },
                            { icon: Sparkles, name: "Cleaning", count: "302 Jobs" }
                        ].map((cat, i) => (
                            <Link to="/register" key={i} className="glass-panel p-6 rounded-xl flex flex-col items-center justify-center text-center hover:bg-white/5 transition-all hover:-translate-y-2 group">
                                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                                    <cat.icon className="text-primary" size={28} />
                                </div>
                                <h3 className="font-label-bold text-on-surface text-lg mb-1">{cat.name}</h3>
                                <p className="text-sm text-on-surface-variant">{cat.count}</p>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* 4. How It Works Section */}
                <section id="how-it-works" className="w-full bg-surface-container py-24 border-y border-white/5 relative z-10">
                    <div className="max-w-[1440px] mx-auto px-gutter">
                        <div className="text-center mb-16">
                            <h2 className="font-headline-lg text-4xl text-on-surface mb-4">How The Platform Works</h2>
                            <p className="text-on-surface-variant font-body">Bridging the gap between workers and those who need them.</p>
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-16">
                            {/* Worker Flow */}
                            <div className="glass-panel p-10 rounded-2xl">
                                <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-6">
                                    <Briefcase className="text-primary" size={32} />
                                    <h3 className="font-headline-secondary text-3xl text-on-surface">For Workers</h3>
                                </div>
                                <div className="space-y-6">
                                    {[
                                        { step: "1", title: "Register & Setup Profile", desc: "Select your skills and set your availability." },
                                        { step: "2", title: "Browse Jobs", desc: "Find local jobs matching your expertise." },
                                        { step: "3", title: "Apply Directly", desc: "No middlemen. Apply and communicate directly." },
                                        { step: "4", title: "Get Hired & Paid", desc: "Complete the job, get rated, and keep 100% of your wage." }
                                    ].map((item, i) => (
                                        <div key={i} className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold shrink-0">{item.step}</div>
                                            <div>
                                                <h4 className="font-bold text-on-surface text-lg">{item.title}</h4>
                                                <p className="text-on-surface-variant text-sm mt-1">{item.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Work Giver Flow */}
                            <div className="glass-panel p-10 rounded-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2"></div>
                                <div className="flex items-center gap-4 mb-8 border-b border-white/10 pb-6">
                                    <Users className="text-primary" size={32} />
                                    <h3 className="font-headline-secondary text-3xl text-on-surface">For Work Givers</h3>
                                </div>
                                <div className="space-y-6 relative z-10">
                                    {[
                                        { step: "1", title: "Register Account", desc: "Join as a household, contractor, or business." },
                                        { step: "2", title: "Post a Job", desc: "Define task, wage, location, and expiry date." },
                                        { step: "3", title: "Review Applicants", desc: "Check verified profiles, ratings, and work history." },
                                        { step: "4", title: "Hire & Verify", desc: "Hire the best candidate and leave feedback upon completion." }
                                    ].map((item, i) => (
                                        <div key={i} className="flex gap-4">
                                            <div className="w-8 h-8 rounded-full border border-primary text-primary flex items-center justify-center font-bold shrink-0">{item.step}</div>
                                            <div>
                                                <h4 className="font-bold text-on-surface text-lg">{item.title}</h4>
                                                <p className="text-on-surface-variant text-sm mt-1">{item.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 5. Why Choose Us Section */}
                <section id="why-us" className="w-full max-w-[1440px] px-gutter py-24 relative z-10">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div>
                            <h2 className="font-headline-lg text-4xl text-on-surface mb-6 leading-tight">
                                Built for <span className="text-primary">Transparency</span> and Accountability.
                            </h2>
                            <p className="text-on-surface-variant font-body mb-8 text-lg">
                                We've eliminated exploitative middlemen. Our platform ensures that workers are fairly compensated and employers get exactly what they pay for.
                            </p>
                            <ul className="space-y-4">
                                {[
                                    "Verified User Profiles & Work Histories",
                                    "Transparent Two-Way Rating System",
                                    "Zero Middlemen Fees",
                                    "Secure Local Hiring Ecosystem"
                                ].map((feature, i) => (
                                    <li key={i} className="flex items-center gap-3 text-on-surface font-body">
                                        <CheckCircle2 className="text-primary" size={24} />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-10">
                                <Link to="/register" className="inline-block bg-primary text-on-primary font-bold uppercase tracking-wide px-8 py-4 rounded-full btn-glow">
                                    Join The Community
                                </Link>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center aspect-square mt-8">
                                <Target className="text-primary mb-4" size={40} />
                                <h4 className="font-bold text-on-surface text-xl">Direct Matching</h4>
                            </div>
                            <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center aspect-square">
                                <Star className="text-primary mb-4" size={40} />
                                <h4 className="font-bold text-on-surface text-xl">Trusted Ratings</h4>
                            </div>
                            <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center aspect-square">
                                <ShieldCheck className="text-primary mb-4" size={40} />
                                <h4 className="font-bold text-on-surface text-xl">Verified History</h4>
                            </div>
                            <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center aspect-square -mt-8">
                                <Clock className="text-primary mb-4" size={40} />
                                <h4 className="font-bold text-on-surface text-xl">Fast Hiring</h4>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 6. Platform Statistics Section */}
                <section className="w-full bg-surface-container py-16 border-y border-white/5 relative z-10">
                    <div className="max-w-[1440px] mx-auto px-gutter grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/10 text-center">
                        <div className="flex flex-col items-center">
                            <span className="font-headline-xl text-5xl text-primary mb-2">2.5k+</span>
                            <span className="text-on-surface-variant font-label-bold tracking-widest uppercase">Total Jobs</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <span className="font-headline-xl text-5xl text-primary mb-2">1.8k+</span>
                            <span className="text-on-surface-variant font-label-bold tracking-widest uppercase">Active Workers</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <span className="font-headline-xl text-5xl text-primary mb-2">9.4k</span>
                            <span className="text-on-surface-variant font-label-bold tracking-widest uppercase">Jobs Completed</span>
                        </div>
                        <div className="flex flex-col items-center">
                            <span className="font-headline-xl text-5xl text-primary mb-2">4.8</span>
                            <span className="text-on-surface-variant font-label-bold tracking-widest uppercase">Avg Rating</span>
                        </div>
                    </div>
                </section>

                {/* 7. CTA Section */}
                <section className="w-full max-w-[1440px] px-gutter py-32 relative z-10 text-center">
                    <h2 className="font-headline-xl text-5xl text-on-surface mb-6">Ready to transform your hiring?</h2>
                    <p className="text-on-surface-variant font-body max-w-2xl mx-auto mb-10 text-lg">
                        Whether you're looking for short-term work or need a reliable hand for your next project, our platform is built for you.
                    </p>
                    <div className="flex flex-col md:flex-row items-center justify-center gap-6">
                        <Link to="/register" className="w-full md:w-auto bg-primary text-on-primary font-bold uppercase rounded-full px-10 py-5 btn-glow transition-all hover:scale-105 tracking-wide">
                            Start Hiring Now
                        </Link>
                        <Link to="/register" className="w-full md:w-auto glass-panel text-on-surface font-bold uppercase rounded-full px-10 py-5 transition-all hover:bg-white/5 tracking-wide border border-white/20">
                            Join As Worker
                        </Link>
                    </div>
                </section>

            </main>

            {/* Footer Section */}
            <footer className="w-full py-16 px-gutter bg-surface-container-highest border-t border-white/10 font-body relative z-10">
                <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    <div className="col-span-1 md:col-span-2">
                        <div className="font-label-bold text-label-bold text-on-surface uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Zap className="text-primary" size={20} /> CodeNest
                        </div>
                        <p className="text-on-surface-variant max-w-md mt-4 leading-relaxed">
                            A secure, transparent, and direct platform connecting local workers with households and businesses. Eliminating middlemen and building trust.
                        </p>
                    </div>
                    <div>
                        <h4 className="font-label-bold text-on-surface uppercase tracking-widest mb-6">Platform</h4>
                        <div className="flex flex-col gap-4">
                            <Link to="/about" className="text-on-surface-variant hover:text-primary transition-colors">About Us</Link>
                            <Link to="/faq" className="text-on-surface-variant hover:text-primary transition-colors">FAQ</Link>
                            <Link to="/contact" className="text-on-surface-variant hover:text-primary transition-colors">Contact Support</Link>
                        </div>
                    </div>
                    <div>
                        <h4 className="font-label-bold text-on-surface uppercase tracking-widest mb-6">Legal</h4>
                        <div className="flex flex-col gap-4">
                            <Link to="/terms" className="text-on-surface-variant hover:text-primary transition-colors">Terms & Conditions</Link>
                            <Link to="/privacy" className="text-on-surface-variant hover:text-primary transition-colors">Privacy Policy</Link>
                        </div>
                    </div>
                </div>
                <div className="max-w-[1440px] mx-auto pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-sm text-on-surface-variant/60">
                    <p>© 2026 CodeNest Micro-Job Platform. All rights reserved.</p>
                    <div className="flex gap-4 mt-4 md:mt-0">
                        <a href="#" className="hover:text-primary">Twitter</a>
                        <a href="#" className="hover:text-primary">LinkedIn</a>
                    </div>
                </div>
            </footer>
        </>
    );
}
