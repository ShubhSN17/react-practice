import { useEffect, useState, type FormEvent } from 'react';
import { StudyCard } from '../components/StudyCard';
import { useAuth } from '../context/AuthContext';
import type { Modality, Study, StudyStatus } from '../types';

const STUDIES_STORAGE_KEY = 'study_portal_items';

const INITIAL_STUDIES: Study[] = [
    {
        id: 'ST-101',
        patientName: 'Aarav Sharma',
        modality: 'MRI',
        status: 'PENDING',
        createdAt: '15/12/2026',
    },
    {
        id: 'ST-102',
        patientName: 'Priya Nair',
        modality: 'CT',
        status: 'REPORTED',
        createdAt: '15/12/2026',
    },
    {
        id: 'ST-103',
        patientName: 'Rohan Kulkarni',
        modality: 'X-RAY',
        status: 'PENDING',
        createdAt: '16/12/2026',
    },
    {
        id: 'ST-104',
        patientName: 'Meera Joshi',
        modality: 'MRI',
        status: 'REPORTED',
        createdAt: '17/12/2026',
    },
];

function loadInitialStudies(): Study[] {
    try {
        const raw = localStorage.getItem(STUDIES_STORAGE_KEY);
        if (!raw) return INITIAL_STUDIES;
        const parsed: unknown = JSON.parse(raw);
        return Array.isArray(parsed) ? (parsed as Study[]) : INITIAL_STUDIES;
    } catch {
        return INITIAL_STUDIES;
    }
}

export function DashboardPage() {
    const { user, logout } = useAuth();

    // Source of truth state
    const [studies, setStudies] = useState<Study[]>(loadInitialStudies);
    const [statusFilter, setStatusFilter] = useState<'ALL' | StudyStatus>('ALL');
    const [searchQuery, setSearchQuery] = useState('');

    // Controlled form state for adding a new study
    const [patientName, setPatientName] = useState('');
    const [modality, setModality] = useState<Modality>('CT');
    const [formError, setFormError] = useState('');

    // Side effect: sync studies to localStorage whenever studies array changes
    useEffect(() => {
        try {
            localStorage.setItem(STUDIES_STORAGE_KEY, JSON.stringify(studies));
        } catch {
            // Ignore storage failures
        }
    }, [studies]);

    // Derived values: calculated on every render instead of duplicated in useState
    const pendingCount = studies.filter((s) => s.status === 'PENDING').length;
    const reportedCount = studies.length - pendingCount;

    const normalizedSearch = searchQuery.trim().toLowerCase();
    const visibleStudies = studies.filter((study) => {
        const matchesStatus =
            statusFilter === 'ALL' || study.status === statusFilter;
        const matchesSearch =
            normalizedSearch === '' ||
            study.patientName.toLowerCase().includes(normalizedSearch) ||
            study.id.toLowerCase().includes(normalizedSearch) ||
            study.modality.toLowerCase().includes(normalizedSearch);
        return matchesStatus && matchesSearch;
    });

    function handleAddStudy(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const trimmedName = patientName.trim();

        if (trimmedName.length < 2) {
            setFormError('Enter a patient name (at least 2 characters).');
            return;
        }

        const maxIdNum = studies.reduce((max, study) => {
            const parsed = Number(study.id.replace('ST-', ''));
            return Number.isNaN(parsed) ? max : Math.max(max, parsed);
        }, 100);

        const newStudy: Study = {
            id: `ST-${maxIdNum + 1}`,
            patientName: trimmedName,
            modality,
            status: 'PENDING',
            createdAt: new Date().toLocaleDateString('en-IN'),
        };

        setStudies((prev) => [newStudy, ...prev]);
        setPatientName('');
        setModality('CT');
        setFormError('');
    }

    function handleToggleStatus(id: string) {
        setStudies((prev) =>
            prev.map((study) =>
                study.id === id
                    ? {
                        ...study,
                        status: study.status === 'PENDING' ? 'REPORTED' : 'PENDING',
                    }
                    : study
            )
        );
    }

    function handleDeleteStudy(id: string) {
        setStudies((prev) => prev.filter((study) => study.id !== id));
    }

    function handleResetDemoData() {
        setStudies(INITIAL_STUDIES);
        setStatusFilter('ALL');
        setSearchQuery('');
        setFormError('');
    }

    return (
        <div className="dashboard">
            <header className="topbar">
                <div>
                    <p className="eyebrow">Protected Route: /dashboard</p>
                    <h1>Study Queue Dashboard</h1>
                </div>

                <div className="topbar-actions">
                    <div className="user-pill">
                        <strong>{user?.name}</strong>
                        <span>{user?.role}</span>
                    </div>
                    <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={logout}
                    >
                        Sign Out
                    </button>
                </div>
            </header>

            <section className="stats-grid" aria-label="Queue metrics">
                <div className="stat-card">
                    <span className="stat-label">Total Studies</span>
                    <strong className="stat-value">{studies.length}</strong>
                </div>
                <div className="stat-card">
                    <span className="stat-label">Pending</span>
                    <strong className="stat-value stat-amber">{pendingCount}</strong>
                </div>
                <div className="stat-card">
                    <span className="stat-label">Reported</span>
                    <strong className="stat-value stat-green">{reportedCount}</strong>
                </div>
            </section>

            <section className="panel">
                <div className="panel-header">
                    <h2>Add New Study</h2>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={handleResetDemoData}
                    >
                        Reset Sample Data
                    </button>
                </div>

                <form onSubmit={handleAddStudy} className="add-form">
                    <input
                        type="text"
                        placeholder="Patient full name..."
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        aria-label="Patient name"
                    />

                    <select
                        value={modality}
                        onChange={(e) => setModality(e.target.value as Modality)}
                        aria-label="Modality"
                    >
                        <option value="CT">CT</option>
                        <option value="MRI">MRI</option>
                        <option value="X-RAY">X-RAY</option>
                    </select>

                    <button type="submit" className="btn btn-primary">
                        Add Study
                    </button>
                </form>

                {formError && <p className="form-error" role="alert">{formError}</p>}
            </section>

            <section className="panel">
                <div className="toolbar">
                    <input
                        type="search"
                        className="search-input"
                        placeholder="Search by patient, ID, or modality..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        aria-label="Search studies"
                    />

                    <div className="filter-group" role="group" aria-label="Status filter">
                        {(['ALL', 'PENDING', 'REPORTED'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={`filter-btn ${statusFilter === option ? 'active' : ''}`}
                                onClick={() => setStatusFilter(option)}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="study-list">
                    {visibleStudies.length === 0 ? (
                        <div className="empty-state">
                            No studies match your current search or filter.
                        </div>
                    ) : (
                        visibleStudies.map((study) => (
                            <StudyCard
                                key={study.id}
                                study={study}
                                onToggleStatus={handleToggleStatus}
                                onDelete={handleDeleteStudy}
                            />
                        ))
                    )}
                </div>
            </section>
        </div>
    );
}