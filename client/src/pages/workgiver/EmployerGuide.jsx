import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, CheckCircle, FileText, Users, Star } from 'lucide-react';

export default function EmployerGuide() {
    return (
        <div className="min-h-screen bg-background text-on-background py-12 px-gutter">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <HelpCircle size={64} className="text-primary mx-auto mb-6" />
                    <h1 className="text-4xl md:text-5xl font-headline-secondary text-on-surface mb-4">Employer Guide</h1>
                    <p className="text-on-surface-variant text-lg max-w-2xl mx-auto">
                        Everything you need to know about hiring the best local talent, managing applications, and completing jobs successfully.
                    </p>
                </div>

                <div className="flex flex-col gap-8">
                    {/* Step 1 */}
                    <div className="glass-panel p-8 rounded-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[40px] -translate-y-1/2 translate-x-1/4"></div>
                        <div className="flex items-start gap-4 relative z-10">
                            <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center shrink-0">
                                <FileText size={24} />
                            </div>
                            <div>
                                <h3 className="font-headline-secondary text-2xl text-on-surface mb-2">1. Posting a Job</h3>
                                <p className="text-on-surface-variant font-body mb-4">
                                    Start by navigating to the "Post a Job" section. Provide a clear and concise title, and be sure to include all necessary details in the job description. Specify the required date, time, and whether the wage is fixed or hourly.
                                </p>
                                <ul className="list-disc list-inside text-sm text-on-surface-variant space-y-1">
                                    <li>Be specific about the skills needed.</li>
                                    <li>Set a competitive wage to attract the best workers.</li>
                                    <li>State how many workers you need for the job.</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Step 2 */}
                    <div className="glass-panel p-8 rounded-xl relative overflow-hidden">
                        <div className="flex items-start gap-4 relative z-10">
                            <div className="w-12 h-12 rounded-full bg-secondary/20 text-secondary flex items-center justify-center shrink-0">
                                <Users size={24} />
                            </div>
                            <div>
                                <h3 className="font-headline-secondary text-2xl text-on-surface mb-2">2. Reviewing Applicants</h3>
                                <p className="text-on-surface-variant font-body mb-4">
                                    Once your job is live, workers will start applying. Go to "Manage Applicants" to view their profiles. You can see their average rating and verification status to help you make an informed decision.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Step 3 */}
                    <div className="glass-panel p-8 rounded-xl relative overflow-hidden">
                        <div className="flex items-start gap-4 relative z-10">
                            <div className="w-12 h-12 rounded-full bg-primary-container/20 text-primary-container flex items-center justify-center shrink-0">
                                <CheckCircle size={24} />
                            </div>
                            <div>
                                <h3 className="font-headline-secondary text-2xl text-on-surface mb-2">3. Hiring & Managing</h3>
                                <p className="text-on-surface-variant font-body mb-4">
                                    Click "Hire" on the applicant you prefer. The job status will update automatically. You can coordinate with the hired worker directly at the specified location and time.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Step 4 */}
                    <div className="glass-panel p-8 rounded-xl relative overflow-hidden">
                        <div className="flex items-start gap-4 relative z-10">
                            <div className="w-12 h-12 rounded-full bg-[#FFD700]/20 text-[#FFD700] flex items-center justify-center shrink-0">
                                <Star size={24} />
                            </div>
                            <div>
                                <h3 className="font-headline-secondary text-2xl text-on-surface mb-2">4. Completing & Rating</h3>
                                <p className="text-on-surface-variant font-body mb-4">
                                    After the work is done, mark the job as completed in your dashboard. You will be prompted to leave a rating and review for the worker. This helps maintain the quality of our community!
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-12 text-center">
                    <Link to="/workgiver/dashboard" className="bg-primary text-on-primary px-8 py-3 rounded-full font-bold uppercase hover:scale-105 transition-transform btn-glow inline-block">
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
}
