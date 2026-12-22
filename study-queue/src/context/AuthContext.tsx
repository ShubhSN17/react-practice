import { createContext, useContext, useState, type ReactNode } from 'react';
import type { User } from '../types';

const AUTH_STORAGE_KEY = 'study_portal_user';

// Mock credentials strictly for learning route protection locally
export const DEMO_CREDENTIALS = {
    email: 'admin@studyqueue.dev',
    password: 'password123',
};

interface LoginResult {
    ok: boolean;
    error?: string;
}

interface AuthContextValue {
    user: User | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => LoginResult;
    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): User | null {
    try {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as Partial<User>;
        if (
            typeof parsed.email === 'string' &&
            typeof parsed.name === 'string' &&
            (parsed.role === 'FDE' || parsed.role === 'RADIOLOGIST')
        ) {
            return {
                email: parsed.email,
                name: parsed.name,
                role: parsed.role,
            };
        }
        return null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
    // Passing readStoredUser without () makes it run ONLY once on first render
    const [user, setUser] = useState<User | null>(readStoredUser);

    function login(email: string, password: string): LoginResult {
        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail || !password) {
            return { ok: false, error: 'Email and password are required.' };
        }

        if (
            normalizedEmail !== DEMO_CREDENTIALS.email ||
            password !== DEMO_CREDENTIALS.password
        ) {
            return { ok: false, error: 'Invalid credentials. Use the demo login below.' };
        }

        const nextUser: User = {
            email: normalizedEmail,
            name: 'Shubham (Demo)',
            role: 'FDE',
        };

        setUser(nextUser);
        try {
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
        } catch {
            // Ignore storage failures in restricted browser sessions
        }

        return { ok: true };
    }

    function logout() {
        setUser(null);
        try {
            localStorage.removeItem(AUTH_STORAGE_KEY);
        } catch {
            // Ignore storage failures
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: user !== null,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used inside <AuthProvider>');
    }
    return context;
}