import { ApplicationStatus, JobType } from "@/backend.d";
import type { Job } from "@/backend.d";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  formatJobType,
  formatTime,
  getJobTypeBadgeClass,
  useApplicationsForJob,
  useDeleteJob,
  useMyEmployerProfile,
  useMyJobs,
  usePostJob,
  useRegisterEmployer,
  useToggleJobActive,
  useUpdateApplicationStatus,
} from "@/hooks/useQueries";
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  DollarSign,
  Eye,
  FileText,
  Globe,
  List,
  Loader2,
  LogIn,
  Mail,
  MapPin,
  PlusCircle,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function ApplicantsModal({
  job,
  open,
  onClose,
}: { job: Job; open: boolean; onClose: () => void }) {
  const { data: applications, isLoading } = useApplicationsForJob(
    open ? job.id : undefined,
  );
  const updateStatus = useUpdateApplicationStatus();

  async function handleStatusChange(
    applicationId: bigint,
    status: ApplicationStatus,
  ) {
    try {
      await updateStatus.mutateAsync({ applicationId, status });
      toast.success("Application status updated");
    } catch {
      toast.error("Failed to update status");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border/60 max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display font-bold">
            Applicants — {job.title}
          </DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <div className="space-y-3 py-4">
            {["a1", "a2"].map((k) => (
              <Skeleton key={k} className="h-12 w-full bg-muted" />
            ))}
          </div>
        ) : !applications?.length ? (
          <div className="py-10 text-center">
            <Users className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">
              No applications yet for this position.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/60">
                  <TableHead className="text-muted-foreground">
                    Applicant
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Applied
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="text-muted-foreground">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => (
                  <TableRow
                    key={app.id.toString()}
                    className="border-border/60"
                  >
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground text-sm">
                          {app.studentName}
                        </p>
                        <p className="text-muted-foreground text-xs">
                          {app.studentEmail}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatTime(app.appliedAt)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={app.status} />
                    </TableCell>
                    <TableCell>
                      <Select
                        value={app.status}
                        onValueChange={(val) =>
                          handleStatusChange(app.id, val as ApplicationStatus)
                        }
                        disabled={updateStatus.isPending}
                      >
                        <SelectTrigger className="w-32 h-8 text-xs bg-background border-border/60">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={ApplicationStatus.pending}>
                            Pending
                          </SelectItem>
                          <SelectItem value={ApplicationStatus.accepted}>
                            Accept
                          </SelectItem>
                          <SelectItem value={ApplicationStatus.rejected}>
                            Reject
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  switch (status) {
    case ApplicationStatus.accepted:
      return (
        <span className="inline-flex items-center gap-1 status-accepted px-2 py-0.5 rounded-full text-xs font-medium">
          <CheckCircle2 className="h-3 w-3" /> Accepted
        </span>
      );
    case ApplicationStatus.rejected:
      return (
        <span className="inline-flex items-center gap-1 status-rejected px-2 py-0.5 rounded-full text-xs font-medium">
          <XCircle className="h-3 w-3" /> Rejected
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 status-pending px-2 py-0.5 rounded-full text-xs font-medium">
          <Clock className="h-3 w-3" /> Pending
        </span>
      );
  }
}

export function EmployerDashboard() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: employerProfile, isLoading: profileLoading } =
    useMyEmployerProfile();
  const { data: myJobs, isLoading: jobsLoading } = useMyJobs();
  const registerEmployer = useRegisterEmployer();
  const postJob = usePostJob();
  const toggleJobActive = useToggleJobActive();
  const deleteJob = useDeleteJob();

  const isLoggedIn = !!identity;

  const [profileForm, setProfileForm] = useState({
    companyName: "",
    description: "",
    website: "",
    contactEmail: "",
  });

  const [jobForm, setJobForm] = useState({
    title: "",
    companyName: "",
    location: "",
    jobType: JobType.internship as JobType,
    description: "",
    salary: "",
    requirements: "",
  });

  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applicantsOpen, setApplicantsOpen] = useState(false);

  useEffect(() => {
    if (employerProfile) {
      setProfileForm({
        companyName: employerProfile.companyName,
        description: employerProfile.description,
        website: employerProfile.website,
        contactEmail: employerProfile.contactEmail,
      });
    }
  }, [employerProfile]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!profileForm.companyName.trim()) {
      toast.error("Company name is required");
      return;
    }
    try {
      await registerEmployer.mutateAsync(profileForm);
      toast.success("Employer profile saved!");
    } catch {
      toast.error("Failed to save employer profile.");
    }
  }

  async function handlePostJob(e: React.FormEvent) {
    e.preventDefault();
    if (!jobForm.title.trim() || !jobForm.location.trim()) {
      toast.error("Title and location are required");
      return;
    }
    try {
      await postJob.mutateAsync(jobForm);
      toast.success("Job posted successfully!");
      setJobForm({
        title: "",
        companyName: employerProfile?.companyName ?? "",
        location: "",
        jobType: JobType.internship,
        description: "",
        salary: "",
        requirements: "",
      });
    } catch {
      toast.error("Failed to post job.");
    }
  }

  async function handleToggle(id: bigint) {
    try {
      await toggleJobActive.mutateAsync(id);
      toast.success("Job status updated");
    } catch {
      toast.error("Failed to update job status");
    }
  }

  async function handleDelete(id: bigint) {
    if (!window.confirm("Delete this job listing?")) return;
    try {
      await deleteJob.mutateAsync(id);
      toast.success("Job deleted");
    } catch {
      toast.error("Failed to delete job");
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="glow-card bg-card rounded-2xl p-12">
          <div className="w-16 h-16 rounded-2xl bg-chart-2/10 border border-chart-2/25 flex items-center justify-center mx-auto mb-6">
            <Building2 className="h-8 w-8 text-chart-2" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-3">
            Employer Dashboard
          </h2>
          <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
            Sign in to manage your company profile and post job opportunities.
          </p>
          <Button
            onClick={login}
            disabled={isLoggingIn}
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90 btn-glow"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in…
              </>
            ) : (
              <>
                <LogIn className="mr-2 h-4 w-4" />
                Sign in to Continue
              </>
            )}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 flex items-start justify-between gap-4"
      >
        <div>
          <p className="text-chart-2 text-sm font-medium mb-1 uppercase tracking-wider">
            Employer
          </p>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-1">
            {employerProfile?.companyName ?? "Employer Dashboard"}
          </h1>
          <div className="flex items-center gap-2 mt-1">
            {employerProfile?.isVerified ? (
              <span className="flex items-center gap-1 text-primary text-xs font-medium">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified Employer
              </span>
            ) : (
              <span className="flex items-center gap-1 text-muted-foreground text-xs">
                <ShieldAlert className="h-3.5 w-3.5" /> Pending verification
              </span>
            )}
          </div>
        </div>
        <div className="shrink-0">
          <div className="text-right">
            <span className="text-muted-foreground text-sm">
              {myJobs?.length ?? 0} listings
            </span>
          </div>
        </div>
      </motion.div>

      <Tabs defaultValue="profile">
        <TabsList className="bg-card border border-border/60 mb-6 p-1">
          <TabsTrigger
            value="profile"
            className="gap-2 data-[state=active]:bg-chart-2/15 data-[state=active]:text-chart-2"
          >
            <Building2 className="h-3.5 w-3.5" />
            Profile
          </TabsTrigger>
          <TabsTrigger
            value="post"
            className="gap-2 data-[state=active]:bg-chart-2/15 data-[state=active]:text-chart-2"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Post a Job
          </TabsTrigger>
          <TabsTrigger
            value="listings"
            className="gap-2 data-[state=active]:bg-chart-2/15 data-[state=active]:text-chart-2"
          >
            <List className="h-3.5 w-3.5" />
            My Listings
            {myJobs && myJobs.length > 0 && (
              <span className="ml-1 bg-chart-2/20 text-chart-2 text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {myJobs.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card className="glow-card bg-card border-0">
            <CardHeader>
              <CardTitle className="font-display text-base flex items-center gap-2">
                <Building2 className="h-5 w-5 text-chart-2" />
                {employerProfile
                  ? "Update Company Profile"
                  : "Register Your Company"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {profileLoading ? (
                <div className="space-y-4">
                  {["f1", "f2", "f3", "f4"].map((k) => (
                    <div key={k} className="space-y-2">
                      <Skeleton className="h-4 w-24 bg-muted" />
                      <Skeleton className="h-10 w-full bg-muted" />
                    </div>
                  ))}
                </div>
              ) : (
                <form onSubmit={handleSaveProfile} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <Label
                        htmlFor="companyName"
                        className="text-sm font-medium text-foreground flex items-center gap-1.5"
                      >
                        <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                        Company Name <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="companyName"
                        placeholder="Acme Corporation"
                        value={profileForm.companyName}
                        onChange={(e) =>
                          setProfileForm((f) => ({
                            ...f,
                            companyName: e.target.value,
                          }))
                        }
                        className="bg-background border-border/60 focus-visible:ring-primary/50"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="contactEmail"
                        className="text-sm font-medium text-foreground flex items-center gap-1.5"
                      >
                        <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                        Contact Email
                      </Label>
                      <Input
                        id="contactEmail"
                        type="email"
                        placeholder="hiring@company.com"
                        value={profileForm.contactEmail}
                        onChange={(e) =>
                          setProfileForm((f) => ({
                            ...f,
                            contactEmail: e.target.value,
                          }))
                        }
                        className="bg-background border-border/60 focus-visible:ring-primary/50"
                        autoComplete="email"
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label
                        htmlFor="website"
                        className="text-sm font-medium text-foreground flex items-center gap-1.5"
                      >
                        <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                        Website
                      </Label>
                      <Input
                        id="website"
                        type="url"
                        placeholder="https://www.company.com"
                        value={profileForm.website}
                        onChange={(e) =>
                          setProfileForm((f) => ({
                            ...f,
                            website: e.target.value,
                          }))
                        }
                        className="bg-background border-border/60 focus-visible:ring-primary/50"
                        autoComplete="url"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="description"
                      className="text-sm font-medium text-foreground flex items-center gap-1.5"
                    >
                      <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                      Company Description
                    </Label>
                    <Textarea
                      id="description"
                      placeholder="Tell students about your company, culture, and what makes you a great employer…"
                      value={profileForm.description}
                      onChange={(e) =>
                        setProfileForm((f) => ({
                          ...f,
                          description: e.target.value,
                        }))
                      }
                      className="min-h-28 bg-background border-border/60 focus-visible:ring-primary/50 text-sm resize-none"
                    />
                  </div>
                  <div className="flex justify-end pt-2">
                    <Button
                      type="submit"
                      disabled={registerEmployer.isPending}
                      className="bg-primary text-primary-foreground hover:bg-primary/90 btn-glow"
                    >
                      {registerEmployer.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving…
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Save Profile
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Post Job Tab */}
        <TabsContent value="post">
          <Card className="glow-card bg-card border-0">
            <CardHeader>
              <CardTitle className="font-display text-base flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-chart-2" />
                Post a New Opportunity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePostJob} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2 sm:col-span-2">
                    <Label
                      htmlFor="title"
                      className="text-sm font-medium text-foreground"
                    >
                      Job Title <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="title"
                      placeholder="e.g., Frontend Development Intern"
                      value={jobForm.title}
                      onChange={(e) =>
                        setJobForm((f) => ({ ...f, title: e.target.value }))
                      }
                      className="bg-background border-border/60 focus-visible:ring-primary/50"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="jobCompanyName"
                      className="text-sm font-medium text-foreground flex items-center gap-1.5"
                    >
                      <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                      Company Name
                    </Label>
                    <Input
                      id="jobCompanyName"
                      placeholder="Your company name"
                      value={jobForm.companyName}
                      onChange={(e) =>
                        setJobForm((f) => ({
                          ...f,
                          companyName: e.target.value,
                        }))
                      }
                      className="bg-background border-border/60 focus-visible:ring-primary/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="location"
                      className="text-sm font-medium text-foreground flex items-center gap-1.5"
                    >
                      <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                      Location <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="location"
                      placeholder="e.g., Downtown, Remote"
                      value={jobForm.location}
                      onChange={(e) =>
                        setJobForm((f) => ({ ...f, location: e.target.value }))
                      }
                      className="bg-background border-border/60 focus-visible:ring-primary/50"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="jobType"
                      className="text-sm font-medium text-foreground"
                    >
                      Job Type
                    </Label>
                    <Select
                      value={jobForm.jobType}
                      onValueChange={(val) =>
                        setJobForm((f) => ({ ...f, jobType: val as JobType }))
                      }
                    >
                      <SelectTrigger
                        id="jobType"
                        className="bg-background border-border/60"
                      >
                        <SelectValue />
                        <ChevronDown className="h-4 w-4 opacity-50" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={JobType.internship}>
                          Internship
                        </SelectItem>
                        <SelectItem value={JobType.partTime}>
                          Part-Time
                        </SelectItem>
                        <SelectItem value={JobType.fullTime}>
                          Full-Time
                        </SelectItem>
                        <SelectItem value={JobType.freelance}>
                          Freelance
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label
                      htmlFor="salary"
                      className="text-sm font-medium text-foreground flex items-center gap-1.5"
                    >
                      <DollarSign className="h-3.5 w-3.5 text-muted-foreground" />
                      Salary / Rate
                    </Label>
                    <Input
                      id="salary"
                      placeholder="e.g., $15/hr, $800/month, Unpaid"
                      value={jobForm.salary}
                      onChange={(e) =>
                        setJobForm((f) => ({ ...f, salary: e.target.value }))
                      }
                      className="bg-background border-border/60 focus-visible:ring-primary/50"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="jobDescription"
                    className="text-sm font-medium text-foreground"
                  >
                    Job Description
                  </Label>
                  <Textarea
                    id="jobDescription"
                    placeholder="Describe the role, responsibilities, and what the candidate will be working on…"
                    value={jobForm.description}
                    onChange={(e) =>
                      setJobForm((f) => ({ ...f, description: e.target.value }))
                    }
                    className="min-h-28 bg-background border-border/60 focus-visible:ring-primary/50 text-sm resize-none"
                  />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="requirements"
                    className="text-sm font-medium text-foreground"
                  >
                    Requirements
                  </Label>
                  <Textarea
                    id="requirements"
                    placeholder="List requirements, one per line:&#10;Basic knowledge of JavaScript&#10;Available 20hrs/week&#10;Enrolled in a university program"
                    value={jobForm.requirements}
                    onChange={(e) =>
                      setJobForm((f) => ({
                        ...f,
                        requirements: e.target.value,
                      }))
                    }
                    className="min-h-24 bg-background border-border/60 focus-visible:ring-primary/50 text-sm resize-none"
                  />
                </div>
                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    disabled={postJob.isPending}
                    className="bg-primary text-primary-foreground hover:bg-primary/90 btn-glow"
                  >
                    {postJob.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Posting…
                      </>
                    ) : (
                      <>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Post Job
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Listings Tab */}
        <TabsContent value="listings">
          <div className="space-y-4">
            {jobsLoading ? (
              ["j1", "j2", "j3"].map((k) => (
                <div
                  key={k}
                  className="glow-card bg-card rounded-xl p-5 space-y-3"
                >
                  <Skeleton className="h-5 w-2/3 bg-muted" />
                  <Skeleton className="h-4 w-1/3 bg-muted" />
                  <Skeleton className="h-8 w-40 bg-muted" />
                </div>
              ))
            ) : myJobs?.length === 0 ? (
              <div className="glow-card bg-card rounded-xl p-16 text-center">
                <List className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                  No Listings Yet
                </h3>
                <p className="text-muted-foreground mb-6">
                  Post your first job to start receiving applications from
                  students.
                </p>
              </div>
            ) : (
              myJobs?.map((job) => (
                <motion.div
                  key={job.id.toString()}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <Card className="glow-card bg-card border-0">
                    <CardContent className="pt-5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="font-display font-semibold text-foreground">
                              {job.title}
                            </h3>
                            <Badge
                              className={`text-xs border px-2 py-0.5 ${getJobTypeBadgeClass(job.jobType)}`}
                            >
                              {formatJobType(job.jobType)}
                            </Badge>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full border ${
                                job.isActive
                                  ? "bg-primary/10 text-primary border-primary/30"
                                  : "bg-muted/50 text-muted-foreground border-border/60"
                              }`}
                            >
                              {job.isActive ? "Active" : "Inactive"}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {job.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign className="h-3.5 w-3.5" />
                              {job.salary}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" />
                              Posted {formatTime(job.postedAt)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          {/* Active toggle */}
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground text-xs">
                              Active
                            </span>
                            <Switch
                              checked={job.isActive}
                              onCheckedChange={() => handleToggle(job.id)}
                              disabled={toggleJobActive.isPending}
                              className="data-[state=checked]:bg-primary"
                            />
                          </div>
                          {/* View applicants */}
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5 border-border/60 text-sm"
                            onClick={() => {
                              setSelectedJob(job);
                              setApplicantsOpen(true);
                            }}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Applicants
                          </Button>
                          {/* Delete */}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => handleDelete(job.id)}
                            disabled={deleteJob.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Applicants modal */}
      {selectedJob && (
        <ApplicantsModal
          job={selectedJob}
          open={applicantsOpen}
          onClose={() => {
            setApplicantsOpen(false);
            setSelectedJob(null);
          }}
        />
      )}
    </div>
  );
}
