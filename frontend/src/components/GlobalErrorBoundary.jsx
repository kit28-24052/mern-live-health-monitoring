import React from 'react';

class GlobalErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '2rem', textAlign: 'center', fontFamily: 'sans-serif' }}>
                    <h1>⚠️ Something went wrong</h1>
                    <p>The application encountered a critical error.</p>
                    <div style={{
                        background: '#fee2e2',
                        border: '1px solid #ef4444',
                        color: '#b91c1c',
                        padding: '1rem',
                        borderRadius: '0.5rem',
                        margin: '1rem auto',
                        maxWidth: '600px',
                        textAlign: 'left',
                        overflow: 'auto'
                    }}>
                        <pre>{this.state.error.toString()}</pre>
                    </div>
                    <p><strong>Suggestion:</strong> Check if you have set your <code>GOOGLE_CLIENT_ID</code> in <code>main.jsx</code>.</p>
                    <button
                        onClick={() => window.location.reload()}
                        style={{
                            padding: '0.5rem 1rem',
                            background: '#2563eb',
                            color: 'white',
                            border: 'none',
                            borderRadius: '0.25rem',
                            cursor: 'pointer'
                        }}
                    >
                        Reload Page
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default GlobalErrorBoundary;
