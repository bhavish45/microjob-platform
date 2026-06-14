import React from "react";

export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("ErrorBoundary caught an error", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-surface border border-white/10 rounded-xl w-full max-w-2xl p-6 shadow-2xl">
                        <div className="bg-error/10 border border-error text-error rounded-xl p-6 font-body">
                            <h2 className="font-headline-secondary text-2xl mb-2">Something went wrong!</h2>
                            <p className="mb-4 text-on-surface">There was an error rendering the Job Details. Please close this window and try refreshing the page.</p>
                            <pre className="text-xs bg-black/50 p-4 rounded overflow-auto whitespace-pre-wrap">{this.state.error?.toString()}</pre>
                            
                            <button 
                                onClick={() => window.location.reload()} 
                                className="mt-6 bg-error text-white px-6 py-2 rounded-full font-bold uppercase hover:bg-error/80 transition-colors"
                            >
                                Reload Page
                            </button>
                        </div>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}
