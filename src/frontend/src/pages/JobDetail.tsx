import { ApplicationStatus } from "@/backend.d";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  formatJobType,
  formatTime,
  getJobTypeBadgeClass,
  useApplyToJob,
  useJobById,
  useMyApplications,
} from "@/hooks/useQueries";
import { Link, useParams } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  Globe,
  Loader2,
  MapPin,
  Send,
  ShieldCheck,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

export function JobDetail() {
  const { id } = useParams({ from: "/jobs/$id" });
  const jobId = id ? BigInt(id) : undefined;

  const { data: job, isLoading: jobLoading } = useJobById(jobId);
  const { data: myApplications } = useMyApplications();
  const applyMutation = useApplyToJob();

  const { identity, login, isLoggingIn } = useInternetIdentity();
  const isLoggedIn = !!identity;

  const [coverLetter, setCoverLetter] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  // Check if already applied
  const existingApplication = myApplications?.find(
    (a) => a.jobId.toString() === id,
  );

  async function handleApply() {
    if (!coverLetter.trim()) {
      toast.error("Please write a cover letter");
      return;
    }
    if (jobId === undefined) return;

    try {
      await applyMutation.mutateAsync({
        jobId,
        coverLetter: coverLetter.trim(),
      });
      toast.success("Application submitted successfully!");
      setDialogOpen(false);
      setCoverLetter("");
    } catch {
      toast.error("Failed to submit application. Please try again.");
    }
  }

  if (jobLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Skeleton className="h-6 w-32 bg-muted mb-6" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4 bg-muted" />
          <Skeleton className="h-5 w-1/2 bg-muted" />
          <Skeleton className="h-40 w-full bg-muted" />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          to="/jobs"
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Jobs
        </Link>
        <div className="glow-card bg-card rounded-xl p-16 text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="font-display font-semibold text-xl text-foreground mb-2">
            Job Not Found
          </h2>
          <p className="text-muted-foreground mb-6">
            This job listing may have been removed.
          </p>
          <Button asChild>
            <Link to="/jobs">Browse All Jobs</Link>
          </Button>
        </div>
      </div>
    );
  }

  function getStatusDisplay(status: ApplicationStatus) {
    switch (status) {
      case ApplicationStatus.accepted:
        return { label: "Accepted", className: "status-accepted" };
      case ApplicationStatus.rejected:
        return { label: "Rejected", className: "status-rejected" };
      default:
        return { label: "Pending Review", className: "status-pending" };
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back link */}
      <Link
        to="/jobs"
        className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors text-sm w-fit"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Jobs
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header card */}
          <Card className="glow-card bg-card border-0">
            <CardHeader>
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center shrink-0">
                  <Building2 className="h-7 w-7 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start gap-2 mb-1">
                    <h1 className="font-display font-bold text-2xl text-foreground leading-tight">
                      {job.title}
                    </h1>
                    <Badge
                      className={`text-xs border px-2 py-0.5 shrink-0 ${getJobTypeBadgeClass(job.jobType)}`}
                    >
                      {formatJobType(job.jobType)}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground font-medium">
                    {job.companyName}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-foreground">{job.location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-foreground">{job.salary}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-foreground">
                    Posted {formatTime(job.postedAt)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span
                    className={
                      job.isActive ? "text-primary" : "text-muted-foreground"
                    }
                  >
                    {job.isActive ? "Actively Hiring" : "Closed"}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h2 className="font-display font-semibold text-base text-foreground mb-3">
                  About this Role
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">
                  {job.description}
                </p>
              </div>

              {/* Requirements */}
              {job.requirements && (
                <div>
                  <h2 className="font-display font-semibold text-base text-foreground mb-3">
                    Requirements
                  </h2>
                  <div className="space-y-2">
                    {job.requirements.split("\n").map(
                      (req) =>
                        req.trim() && (
                          <div
                            key={req}
                            className="flex items-start gap-2 text-sm"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                            <span className="text-muted-foreground">
                              {req.trim()}
                            </span>
                          </div>
                        ),
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Company card */}
          <Card className="glow-card bg-card border-0">
            <CardHeader>
              <CardTitle className="font-display text-sm text-muted-foreground uppercase tracking-wider">
                About the Employer
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div>
                <p className="font-semibold text-foreground">
                  {job.companyName}
                </p>
                <div className="flex items-center gap-1.5 mt-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  <span className="text-primary text-xs font-medium">
                    Verified Employer
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Globe className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {job.companyName.toLowerCase().replace(/\s+/g, "")}.com
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Apply card */}
          <Card className="glow-card bg-card border-0">
            <CardContent className="pt-5">
              {!isLoggedIn ? (
                <div className="text-center space-y-3">
                  <p className="text-muted-foreground text-sm">
                    Sign in to apply for this position
                  </p>
                  <Button
                    onClick={login}
                    disabled={isLoggingIn}
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 btn-glow"
                  >
                    {isLoggingIn ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing in…
                      </>
                    ) : (
                      "Sign in to Apply"
                    )}
                  </Button>
                </div>
              ) : existingApplication ? (
                <div className="text-center space-y-3">
                  <CheckCircle2 className="h-10 w-10 text-primary mx-auto" />
                  <div>
                    <p className="font-semibold text-foreground text-sm">
                      Application Submitted
                    </p>
                    <p className="text-muted-foreground text-xs mt-1">
                      Applied on {formatTime(existingApplication.appliedAt)}
                    </p>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${getStatusDisplay(existingApplication.status).className}`}
                  >
                    {getStatusDisplay(existingApplication.status).label}
                  </div>
                  <p className="text-muted-foreground text-xs">
                    Track your application in{" "}
                    <Link
                      to="/student"
                      className="text-primary hover:underline"
                    >
                      your dashboard
                    </Link>
                  </p>
                </div>
              ) : !job.isActive ? (
                <div className="text-center space-y-3">
                  <AlertCircle className="h-8 w-8 text-muted-foreground/40 mx-auto" />
                  <p className="text-muted-foreground text-sm">
                    This position is no longer accepting applications.
                  </p>
                </div>
              ) : (
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 btn-glow font-semibold">
                      <Send className="mr-2 h-4 w-4" />
                      Apply Now
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-card border-border/60 sm:max-w-lg">
                    <DialogHeader>
                      <DialogTitle className="font-display font-bold">
                        Apply for {job.title}
                      </DialogTitle>
                      <DialogDescription className="text-muted-foreground">
                        Write a compelling cover letter to introduce yourself to{" "}
                        {job.companyName}.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                      <Label
                        htmlFor="coverLetter"
                        className="text-foreground font-medium"
                      >
                        Cover Letter <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        id="coverLetter"
                        placeholder="Tell the employer why you're a great fit for this role. Mention relevant skills, experience, and what excites you about this opportunity…"
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        className="min-h-36 bg-background border-border/60 focus-visible:ring-primary/50 text-sm resize-none"
                        autoComplete="off"
                      />
                      <p className="text-muted-foreground text-xs">
                        {coverLetter.length} characters — aim for at least 150
                        characters
                      </p>
                    </div>
                    <DialogFooter>
                      <Button
                        variant="ghost"
                        onClick={() => setDialogOpen(false)}
                        disabled={applyMutation.isPending}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleApply}
                        disabled={
                          applyMutation.isPending ||
                          coverLetter.trim().length < 10
                        }
                        className="bg-primary text-primary-foreground hover:bg-primary/90 btn-glow"
                      >
                        {applyMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Submitting…
                          </>
                        ) : (
                          <>
                            <Send className="mr-2 h-4 w-4" />
                            Submit Application
                          </>
                        )}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </CardContent>
          </Card>

          {/* Share / tip */}
          <p className="text-muted-foreground text-xs text-center px-4">
            Applications are reviewed by employers directly. Expect a response
            within 5–7 business days.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
