import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface StudentProfile {
    resume: string;
    principal: Principal;
    name: string;
    joinedAt: Time;
    graduationYear: string;
    email: string;
    university: string;
    skills: string;
}
export type Time = bigint;
export interface Job {
    id: bigint;
    title: string;
    postedAt: Time;
    salary: string;
    jobType: JobType;
    description: string;
    isActive: boolean;
    employerId: Principal;
    companyName: string;
    requirements: string;
    location: string;
}
export interface Application {
    id: bigint;
    status: ApplicationStatus;
    studentEmail: string;
    appliedAt: Time;
    studentName: string;
    jobId: bigint;
    studentPrincipal: Principal;
    coverLetter: string;
}
export interface Employer {
    principal: Principal;
    joinedAt: Time;
    description: string;
    website: string;
    isVerified: boolean;
    contactEmail: string;
    companyName: string;
}
export enum ApplicationStatus {
    pending = "pending",
    rejected = "rejected",
    accepted = "accepted"
}
export enum JobType {
    internship = "internship",
    partTime = "partTime",
    fullTime = "fullTime",
    freelance = "freelance"
}
export enum Role {
    admin = "admin",
    employer = "employer",
    guest = "guest",
    student = "student"
}
export interface backendInterface {
    applyToJob(jobId: bigint, coverLetter: string): Promise<bigint>;
    deleteJob(id: bigint): Promise<void>;
    getAllEmployers(): Promise<Array<Employer>>;
    getApplicationsForJob(jobId: bigint): Promise<Array<Application>>;
    getEmployerByPrincipal(p: Principal): Promise<Employer | null>;
    getJobById(id: bigint): Promise<Job | null>;
    getJobs(): Promise<Array<Job>>;
    getMyApplications(): Promise<Array<Application>>;
    getMyEmployerProfile(): Promise<Employer | null>;
    getMyJobs(): Promise<Array<Job>>;
    getMyRole(): Promise<Role>;
    getMyStudentProfile(): Promise<StudentProfile | null>;
    isAdmin(): Promise<boolean>;
    postJob(title: string, companyName: string, location: string, jobType: JobType, description: string, salary: string, requirements: string): Promise<bigint>;
    registerEmployer(companyName: string, description: string, website: string, contactEmail: string): Promise<void>;
    saveStudentProfile(name: string, email: string, skills: string, resume: string, university: string, graduationYear: string): Promise<void>;
    seedData(): Promise<string>;
    setMyRole(newRole: Role): Promise<void>;
    toggleJobActive(id: bigint): Promise<void>;
    unverifyEmployer(p: Principal): Promise<void>;
    updateApplicationStatus(applicationId: bigint, status: ApplicationStatus): Promise<void>;
    verifyEmployer(p: Principal): Promise<void>;
}
