export type Modality = 'X-RAY' | 'MRI' | 'CT';
export type StudyStatus = 'PENDING' | 'REPORTED';

export interface Study {
    id: string;
    patientName: string;
    modality: Modality;
    status: StudyStatus;
    createdAt: string;
}

export interface User {
    email: string;
    name: string;
    role: 'FDE' | 'RADIOLOGIST';
}