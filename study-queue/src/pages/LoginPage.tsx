import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { DEMO_CREDENTIALS, useAuth } from '../context/AuthContext';

interface LocationState {
    from?: {
        pathname: string;
    };
}

export function LoginPage() {
    const { isAuthenticated, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const state = location.state as LocationState | null;
    const redirectPath =
        state?.from?.pathname && state.from.pathname !== '/login'
            ? state.from.pathname
            : '/dashboard';

    // Already logged in? Skip login screen (always placed AFTER all hooks)
    if (isAuthenticated) {
        return <Navigate to={redirectPath} replace />;
    }

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');

        const result = login(email, password);
        if (!result.ok) {
            setError(result.error ?? 'Login failed.');
            return;
        }

        // replace: true removes /login from history so Back button stays in dashboard
        navigate(redirectPath, { replace: true });
    }

    function handleFillDemo() {
        setEmail(DEMO_CREDENTIALS.email);
        setPassword(DEMO_CREDENTIALS.password);
        setError('');
    }

    return (
        <main className="login-page">
            <section className="login-card">
                <div className="login-header">
                    <p className="eyebrow">Public Route: /login</p>
                    <h1>Radiology Study Portal</h1>
                    <p className="subtitle">
                        Sign in to access the protected study queue dashboard.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    <div className="field">
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@studyqueue.dev"
                            autoComplete="username"
                        />
                    </div>

                    <div className="field">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter password"
                            autoComplete="current-password"
                        />
                    </div>

                    {error && <p className="form-error" role="alert">{error}</p>}

                    <button type="submit" className="btn btn-primary btn-full">
                        Sign In
                    </button>
                </form>

                <div className="demo-box">
                    <div>
                        <p className="demo-title">Local Demo Credentials</p>
                        <p className="demo-creds">
                            {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}
                        </p>
                    </div>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={handleFillDemo}
                    >
                        Auto-fill
                    </button>
                </div>
            </section>
        </main>
    );
}