import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Application,
  ApplicationStatus,
  Employer,
  Job,
  StudentProfile,
} from "../backend.d";
import { JobType, Role } from "../backend.d";
import { useActor } from "./useActor";

// ── Role ──────────────────────────────────────────────
export function useMyRole() {
  const { actor, isFetching } = useActor();
  return useQuery<Role>({
    queryKey: ["myRole"],
    queryFn: async () => {
      if (!actor) return Role.guest;
      return actor.getMyRole();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Jobs ──────────────────────────────────────────────
export function useJobs() {
  const { actor, isFetching } = useActor();
  return useQuery<Job[]>({
    queryKey: ["jobs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getJobs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useJobById(id: bigint | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery<Job | null>({
    queryKey: ["job", id?.toString()],
    queryFn: async () => {
      if (!actor || id === undefined) return null;
      return actor.getJobById(id);
    },
    enabled: !!actor && !isFetching && id !== undefined,
  });
}

export function useMyJobs() {
  const { actor, isFetching } = useActor();
  return useQuery<Job[]>({
    queryKey: ["myJobs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyJobs();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Applications ──────────────────────────────────────
export function useMyApplications() {
  const { actor, isFetching } = useActor();
  return useQuery<Application[]>({
    queryKey: ["myApplications"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyApplications();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useApplicationsForJob(jobId: bigint | undefined) {
  const { actor, isFetching } = useActor();
  return useQuery<Application[]>({
    queryKey: ["applicationsForJob", jobId?.toString()],
    queryFn: async () => {
      if (!actor || jobId === undefined) return [];
      return actor.getApplicationsForJob(jobId);
    },
    enabled: !!actor && !isFetching && jobId !== undefined,
  });
}

// ── Student Profile ───────────────────────────────────
export function useMyStudentProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<StudentProfile | null>({
    queryKey: ["myStudentProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyStudentProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Employer ──────────────────────────────────────────
export function useMyEmployerProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<Employer | null>({
    queryKey: ["myEmployerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getMyEmployerProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllEmployers() {
  const { actor, isFetching } = useActor();
  return useQuery<Employer[]>({
    queryKey: ["allEmployers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllEmployers();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Mutations ─────────────────────────────────────────
export function useApplyToJob() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      jobId,
      coverLetter,
    }: { jobId: bigint; coverLetter: string }) => {
      if (!actor) throw new Error("Not connected");
      return actor.applyToJob(jobId, coverLetter);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["myApplications"] });
    },
  });
}

export function useSaveStudentProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      email: string;
      skills: string;
      resume: string;
      university: string;
      graduationYear: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveStudentProfile(
        data.name,
        data.email,
        data.skills,
        data.resume,
        data.university,
        data.graduationYear,
      );
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["myStudentProfile"] });
    },
  });
}

export function useRegisterEmployer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      companyName: string;
      description: string;
      website: string;
      contactEmail: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.registerEmployer(
        data.companyName,
        data.description,
        data.website,
        data.contactEmail,
      );
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["myEmployerProfile"] });
    },
  });
}

export function usePostJob() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string;
      companyName: string;
      location: string;
      jobType: JobType;
      description: string;
      salary: string;
      requirements: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.postJob(
        data.title,
        data.companyName,
        data.location,
        data.jobType,
        data.description,
        data.salary,
        data.requirements,
      );
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["myJobs"] });
      void qc.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
}

export function useToggleJobActive() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.toggleJobActive(id);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["myJobs"] });
      void qc.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
}

export function useDeleteJob() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteJob(id);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["myJobs"] });
      void qc.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
}

export function useUpdateApplicationStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      applicationId,
      status,
    }: { applicationId: bigint; status: ApplicationStatus }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateApplicationStatus(applicationId, status);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["applicationsForJob"] });
    },
  });
}

export function useVerifyEmployer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      principal,
      verify,
    }: {
      principal: import("@icp-sdk/core/principal").Principal;
      verify: boolean;
    }) => {
      if (!actor) throw new Error("Not connected");
      if (verify) {
        return actor.verifyEmployer(principal);
      }
      return actor.unverifyEmployer(principal);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["allEmployers"] });
    },
  });
}

export function useSeedData() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.seedData();
    },
    onSuccess: () => {
      void qc.invalidateQueries();
    },
  });
}

export function useSetMyRole() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (role: Role) => {
      if (!actor) throw new Error("Not connected");
      return actor.setMyRole(role);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["myRole"] });
    },
  });
}

// ── Helpers ───────────────────────────────────────────
export function formatTime(time: bigint): string {
  return new Date(Number(time / 1_000_000n)).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatJobType(jobType: JobType): string {
  const map: Record<JobType, string> = {
    [JobType.partTime]: "Part-Time",
    [JobType.internship]: "Internship",
    [JobType.freelance]: "Freelance",
    [JobType.fullTime]: "Full-Time",
  };
  return map[jobType] ?? jobType;
}

export function getJobTypeBadgeClass(jobType: JobType): string {
  const map: Record<JobType, string> = {
    [JobType.internship]: "bg-chart-2/15 text-chart-2 border-chart-2/30",
    [JobType.partTime]: "bg-chart-1/15 text-chart-1 border-chart-1/30",
    [JobType.fullTime]: "bg-chart-4/15 text-chart-4 border-chart-4/30",
    [JobType.freelance]: "bg-chart-5/15 text-chart-5 border-chart-5/30",
  };
  return map[jobType] ?? "bg-muted text-muted-foreground";
}
