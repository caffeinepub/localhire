import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  formatTime,
  useAllEmployers,
  useSeedData,
  useVerifyEmployer,
} from "@/hooks/useQueries";
import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Database,
  Globe,
  Loader2,
  LogIn,
  Mail,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

export function AdminPanel() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: employers, isLoading: employersLoading } = useAllEmployers();
  const verifyEmployer = useVerifyEmployer();
  const seedData = useSeedData();

  const isLoggedIn = !!identity;

  async function handleVerify(
    principal: import("@icp-sdk/core/principal").Principal,
    verify: boolean,
  ) {
    try {
      await verifyEmployer.mutateAsync({ principal, verify });
      toast.success(verify ? "Employer verified!" : "Employer unverified");
    } catch {
      toast.error("Failed to update verification status");
    }
  }

  async function handleSeedData() {
    try {
      const result = await seedData.mutateAsync();
      toast.success(result || "Sample data seeded successfully!");
    } catch {
      toast.error("Failed to seed data");
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="glow-card bg-card rounded-2xl p-12">
          <div className="w-16 h-16 rounded-2xl bg-chart-4/10 border border-chart-4/25 flex items-center justify-center mx-auto mb-6">
            <Shield className="h-8 w-8 text-chart-4" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-3">
            Admin Panel
          </h2>
          <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
            Sign in with an admin account to access the management panel.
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

  const verifiedCount = employers?.filter((e) => e.isVerified).length ?? 0;
  const pendingCount = (employers?.length ?? 0) - verifiedCount;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-lg bg-chart-4/15 border border-chart-4/30 flex items-center justify-center">
            <Shield className="h-4 w-4 text-chart-4" />
          </div>
          <p className="text-chart-4 text-sm font-medium uppercase tracking-wider">
            Administration
          </p>
        </div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-1">
          Admin Panel
        </h1>
        <p className="text-muted-foreground text-sm">
          Manage employer verification and platform data
        </p>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8"
      >
        {[
          {
            label: "Total Employers",
            value: employers?.length ?? 0,
            icon: <Building2 className="h-4 w-4" />,
            color: "text-primary",
          },
          {
            label: "Verified",
            value: verifiedCount,
            icon: <ShieldCheck className="h-4 w-4" />,
            color: "text-chart-1",
          },
          {
            label: "Pending",
            value: pendingCount,
            icon: <ShieldAlert className="h-4 w-4" />,
            color: "text-chart-5",
          },
          {
            label: "Platform",
            value: "Live",
            icon: <Briefcase className="h-4 w-4" />,
            color: "text-chart-2",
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

      <div className="space-y-6">
        {/* Employer Verification */}
        <Card className="glow-card bg-card border-0">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-display text-base flex items-center gap-2">
                <Users className="h-5 w-5 text-chart-4" />
                Employer Verification
              </CardTitle>
              <Badge className="bg-chart-4/15 text-chart-4 border-chart-4/30 text-xs">
                {pendingCount} pending
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {employersLoading ? (
              <div className="space-y-3">
                {["r1", "r2", "r3"].map((k) => (
                  <Skeleton key={k} className="h-14 w-full bg-muted" />
                ))}
              </div>
            ) : !employers?.length ? (
              <div className="py-12 text-center">
                <Building2 className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">
                  No employers registered yet.
                </p>
                <p className="text-muted-foreground text-xs mt-1">
                  Seed sample data below to populate the platform.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto -mx-6 px-6">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/60">
                      <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">
                        Company
                      </TableHead>
                      <TableHead className="text-muted-foreground text-xs uppercase tracking-wider hidden md:table-cell">
                        Contact
                      </TableHead>
                      <TableHead className="text-muted-foreground text-xs uppercase tracking-wider hidden lg:table-cell">
                        Website
                      </TableHead>
                      <TableHead className="text-muted-foreground text-xs uppercase tracking-wider hidden sm:table-cell">
                        Joined
                      </TableHead>
                      <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">
                        Status
                      </TableHead>
                      <TableHead className="text-muted-foreground text-xs uppercase tracking-wider text-right">
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employers.map((employer) => (
                      <TableRow
                        key={employer.principal.toString()}
                        className="border-border/60 hover:bg-accent/30 transition-colors"
                      >
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-chart-2/10 border border-chart-2/20 flex items-center justify-center shrink-0">
                              <Building2 className="h-3.5 w-3.5 text-chart-2" />
                            </div>
                            <div>
                              <p className="font-medium text-foreground text-sm">
                                {employer.companyName}
                              </p>
                              <p className="text-muted-foreground text-xs truncate max-w-32">
                                {employer.description?.slice(0, 40) ||
                                  "No description"}
                                {(employer.description?.length ?? 0) > 40
                                  ? "…"
                                  : ""}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <span className="flex items-center gap-1 text-muted-foreground text-sm">
                            <Mail className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate max-w-36">
                              {employer.contactEmail || "—"}
                            </span>
                          </span>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          {employer.website ? (
                            <a
                              href={employer.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-primary hover:underline text-sm"
                            >
                              <Globe className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate max-w-32">
                                {employer.website.replace(/^https?:\/\//, "")}
                              </span>
                            </a>
                          ) : (
                            <span className="text-muted-foreground text-sm">
                              —
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <span className="flex items-center gap-1 text-muted-foreground text-sm">
                            <Calendar className="h-3.5 w-3.5 shrink-0" />
                            {formatTime(employer.joinedAt)}
                          </span>
                        </TableCell>
                        <TableCell>
                          {employer.isVerified ? (
                            <span className="inline-flex items-center gap-1 status-accepted px-2 py-0.5 rounded-full text-xs font-medium">
                              <CheckCircle2 className="h-3 w-3" /> Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 status-pending px-2 py-0.5 rounded-full text-xs font-medium">
                              <XCircle className="h-3 w-3" /> Pending
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {employer.isVerified ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive hover:bg-destructive/10 text-xs h-7"
                              onClick={() =>
                                handleVerify(employer.principal, false)
                              }
                              disabled={verifyEmployer.isPending}
                            >
                              <XCircle className="h-3.5 w-3.5 mr-1" />
                              Unverify
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-primary hover:text-primary hover:bg-primary/10 text-xs h-7"
                              onClick={() =>
                                handleVerify(employer.principal, true)
                              }
                              disabled={verifyEmployer.isPending}
                            >
                              <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                              Verify
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Seed Data */}
        <Card className="glow-card bg-card border-0">
          <CardHeader>
            <CardTitle className="font-display text-base flex items-center gap-2">
              <Database className="h-5 w-5 text-chart-2" />
              Seed Sample Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="max-w-lg">
                <p className="text-foreground text-sm font-medium mb-1">
                  Populate the platform with demo content
                </p>
                <p className="text-muted-foreground text-sm">
                  Seeds the platform with realistic employer profiles, job
                  listings, and student accounts. Ideal for demos and testing.
                  This can be run multiple times.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    "Sample employers",
                    "Job listings",
                    "Student profiles",
                    "Applications",
                  ].map((item) => (
                    <span
                      key={item}
                      className="flex items-center gap-1 text-xs text-muted-foreground bg-muted/50 border border-border/60 px-2 py-0.5 rounded-full"
                    >
                      <CheckCircle2 className="h-3 w-3 text-primary" />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <Button
                onClick={handleSeedData}
                disabled={seedData.isPending}
                className="bg-chart-2/15 text-chart-2 border border-chart-2/30 hover:bg-chart-2/25 shrink-0"
                variant="outline"
              >
                {seedData.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Seeding…
                  </>
                ) : (
                  <>
                    <Database className="mr-2 h-4 w-4" />
                    Seed Data
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
