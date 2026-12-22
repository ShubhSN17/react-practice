import type { Study } from '../types';

interface StudyCardProps {
    study: Study;
    onToggleStatus: (id: string) => void;
    onDelete: (id: string) => void;
}

export function StudyCard({ study, onToggleStatus, onDelete }: StudyCardProps) {
    const isPending = study.status === 'PENDING';

    return (
        <article className="study-card">
            <div className="study-info">
                <div className="study-title-row">
                    <h3>{study.patientName}</h3>
                    <span className="study-id">{study.id}</span>
                </div>

                <div className="study-meta">
                    <span className="badge badge-modality">{study.modality}</span>
                    <span
                        className={`badge ${isPending ? 'badge-pending' : 'badge-reported'}`}
                    >
                        {study.status}
                    </span>
                    <span className="study-date">Added: {study.createdAt}</span>
                </div>
            </div>

            <div className="study-actions">
                <button
                    type="button"
                    className={isPending ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                    onClick={() => onToggleStatus(study.id)}
                >
                    {isPending ? 'Mark Reported' : 'Reopen'}
                </button>
                <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => onDelete(study.id)}
                >
                    Delete
                </button>
            </div>
        </article>
    );
}