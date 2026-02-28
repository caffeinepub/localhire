import { ApplicationStatus, Role } from "@/backend.d";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  formatTime,
  useMyApplications,
  useMyRole,
  useMyStudentProfile,
  useSaveStudentProfile,
} from "@/hooks/useQueries";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Loader2,
  LogIn,
  Mail,
  Save,
  User,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export function StudentDashboard() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: role } = useMyRole();
  const { data: profile, isLoading: profileLoading } = useMyStudentProfile();
  const { data: applications, isLoading: applicationsLoading } =
    useMyApplications();
  const saveProfile = useSaveStudentProfile();

  const isLoggedIn = !!identity;
  const isStudent = role === Role.student || role === Role.admin;

  const [form, setForm] = useState({
    name: "",
    email: "",
    university: "",
    graduationYear: "",
    skills: "",
    resume: "",
  });

  // Populate form when profile loads
  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name,
        email: profile.email,
        university: profile.university,
        graduationYear: profile.graduationYear,
        skills: profile.skills,
        resume: profile.resume,
      });
    }
  }, [profile]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Name and email are required");
      return;
    }
    try {
      await saveProfile.mutateAsync(form);
      toast.success("Profile saved successfully!");
    } catch {
      toast.error("Failed to save profile. Please try again.");
    }
  }

  function getStatusInfo(status: ApplicationStatus) {
    switch (status) {
      case ApplicationStatus.accepted:
        return {
          label: "Accepted",
          className: "status-accepted",
          icon: <CheckCircle2 className="h-3.5 w-3.5" />,
        };
      case ApplicationStatus.rejected:
        return {
          label: "Rejected",
          className: "status-rejected",
          icon: <XCircle className="h-3.5 w-3.5" />,
        };
      default:
        return {
          label: "Pending",
          className: "status-pending",
          icon: <Clock className="h-3.5 w-3.5" />,
        };
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="glow-card bg-card rounded-2xl p-12">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/25 flex items-center justify-center mx-auto mb-6">
            <User className="h-8 w-8 text-primary" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-3">
            Student Dashboard
          </h2>
          <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
            Sign in to create your profile and track your job applications.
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
        className="mb-8"
      >
        <p className="text-primary text-sm font-medium mb-1 uppercase tracking-wider">
          Dashboard
        </p>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-1">
          {profile?.name
            ? `Welcome, ${profile.name.split(" ")[0]}`
            : "Student Dashboard"}
        </h1>
        <p className="text-muted-foreground text-sm">
          Manage your profile and track your applications
        </p>
      </motion.div>

      {/* Stats strip */}
      {applications && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4 mb-8"
        >
          {[
            {
              label: "Total Applied",
              value: applications.length,
              icon: <Briefcase className="h-4 w-4" />,
              color: "text-primary",
            },
            {
              label: "Pending",
              value: applications.filter(
                (a) => a.status === ApplicationStatus.pending,
              ).length,
              icon: <Clock className="h-4 w-4" />,
              color: "text-chart-5",
            },
            {
              label: "Accepted",
              value: applications.filter(
                (a) => a.status === ApplicationStatus.accepted,
              ).length,
              icon: <CheckCircle2 className="h-4 w-4" />,
              color: "text-chart-1",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="glow-card bg-card rounded-xl p-4 text-center"
            >
              <div className={`${stat.color} flex justify-center mb-1`}>
                {stat.icon}
              </div>
              <div className={`font-display font-bold text-2xl ${stat.color}`}>
                {stat.value}
              </div>
              <div className="text-muted-foreground text-xs mt-0.5">
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>
      )}

      <Tabs defaultValue="profile">
        <TabsList className="bg-card border border-border/60 mb-6 p-1">
          <TabsTrigger
            value="profile"
            className="gap-2 data-[state=active]:bg-primary/15 data-[state=active]:text-primary"
          >
            <User className="h-3.5 w-3.5" />
            My Profile
          </TabsTrigger>
          <TabsTrigger
            value="applications"
            className="gap-2 data-[state=active]:bg-primary/15 data-[state=active]:text-primary"
          >
            <FileText className="h-3.5 w-3.5" />
            My Applications
            {applications && applications.length > 0 && (
              <span className="ml-1 bg-primary/20 text-primary text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {applications.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card className="glow-card bg-card border-0">
            <CardHeader>
              <CardTitle className="font-display text-base flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                {profile ? "Update Your Profile" : "Create Your Profile"}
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
                <form onSubmit={handleSave} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <Label
                        htmlFor="name"
                        className="text-sm font-medium text-foreground flex items-center gap-1.5"
                      >
                        <User className="h-3.5 w-3.5 text-muted-foreground" />
                        Full Name <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="name"
                        placeholder="Jane Doe"
                        value={form.name}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, name: e.target.value }))
                        }
                        className="bg-background border-border/60 focus-visible:ring-primary/50"
                        required
                        autoComplete="name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="email"
                        className="text-sm font-medium text-foreground flex items-center gap-1.5"
                      >
                        <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                        Email <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="jane@university.edu"
                        value={form.email}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, email: e.target.value }))
                        }
                        className="bg-background border-border/60 focus-visible:ring-primary/50"
                        required
                        autoComplete="email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="university"
                        className="text-sm font-medium text-foreground flex items-center gap-1.5"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                        University
                      </Label>
                      <Input
                        id="university"
                        placeholder="State University"
                        value={form.university}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, university: e.target.value }))
                        }
                        className="bg-background border-border/60 focus-visible:ring-primary/50"
                        autoComplete="organization"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="graduationYear"
                        className="text-sm font-medium text-foreground flex items-center gap-1.5"
                      >
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        Graduation Year
                      </Label>
                      <Input
                        id="graduationYear"
                        placeholder="2026"
                        value={form.graduationYear}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            graduationYear: e.target.value,
                          }))
                        }
                        className="bg-background border-border/60 focus-visible:ring-primary/50"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="skills"
                      className="text-sm font-medium text-foreground"
                    >
                      Skills
                    </Label>
                    <Input
                      id="skills"
                      placeholder="e.g., JavaScript, React, Python, Data Analysis, Communication"
                      value={form.skills}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, skills: e.target.value }))
                      }
                      className="bg-background border-border/60 focus-visible:ring-primary/50"
                    />
                    <p className="text-muted-foreground text-xs">
                      Separate skills with commas
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="resume"
                      className="text-sm font-medium text-foreground"
                    >
                      Resume / Summary
                    </Label>
                    <Textarea
                      id="resume"
                      placeholder="Write a brief professional summary about your background, experience, and career goals…"
                      value={form.resume}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, resume: e.target.value }))
                      }
                      className="min-h-32 bg-background border-border/60 focus-visible:ring-primary/50 text-sm resize-none"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    {!isStudent && (
                      <p className="text-muted-foreground text-xs">
                        Note: Set your role to &quot;Student&quot; in the Admin
                        panel to use full features.
                      </p>
                    )}
                    <Button
                      type="submit"
                      disabled={saveProfile.isPending}
                      className="bg-primary text-primary-foreground hover:bg-primary/90 btn-glow ml-auto"
                    >
                      {saveProfile.isPending ? (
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

        {/* Applications Tab */}
        <TabsContent value="applications">
          <div className="space-y-4">
            {applicationsLoading ? (
              ["a1", "a2", "a3"].map((k) => (
                <div
                  key={k}
                  className="glow-card bg-card rounded-xl p-5 space-y-3"
                >
                  <Skeleton className="h-5 w-2/3 bg-muted" />
                  <Skeleton className="h-4 w-1/3 bg-muted" />
                  <Skeleton className="h-6 w-24 bg-muted" />
                </div>
              ))
            ) : applications?.length === 0 ? (
              <div className="glow-card bg-card rounded-xl p-16 text-center">
                <Briefcase className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                  No Applications Yet
                </h3>
                <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                  Browse available opportunities and submit your first
                  application.
                </p>
                <Button
                  asChild
                  className="bg-primary text-primary-foreground hover:bg-primary/90 btn-glow"
                >
                  <Link to="/jobs">Browse Jobs</Link>
                </Button>
              </div>
            ) : (
              applications?.map((app) => {
                const statusInfo = getStatusInfo(app.status);
                return (
                  <motion.div
                    key={app.id.toString()}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <Card className="glow-card bg-card border-0 hover:border-border/60 transition-all">
                      <CardContent className="pt-5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start gap-3 mb-2">
                              <div className="w-9 h-9 rounded-lg bg-chart-2/10 border border-chart-2/25 flex items-center justify-center shrink-0">
                                <Building2 className="h-4 w-4 text-chart-2" />
                              </div>
                              <div className="min-w-0">
                                <Link
                                  to="/jobs/$id"
                                  params={{ id: app.jobId.toString() }}
                                  className="font-display font-semibold text-foreground hover:text-primary transition-colors text-base leading-tight"
                                >
                                  Job #{app.jobId.toString()}
                                </Link>
                                <div className="flex items-center gap-3 mt-1">
                                  <span className="flex items-center gap-1 text-muted-foreground text-xs">
                                    <Calendar className="h-3 w-3" />
                                    Applied {formatTime(app.appliedAt)}
                                  </span>
                                </div>
                              </div>
                            </div>
                            {app.coverLetter && (
                              <p className="text-muted-foreground text-sm line-clamp-2 ml-12">
                                {app.coverLetter}
                              </p>
                            )}
                          </div>
                          <div
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium shrink-0 ${statusInfo.className}`}
                          >
                            {statusInfo.icon}
                            {statusInfo.label}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
