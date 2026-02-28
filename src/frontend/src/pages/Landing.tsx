import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useJobs } from "@/hooks/useQueries";
import {
  formatJobType,
  formatTime,
  getJobTypeBadgeClass,
} from "@/hooks/useQueries";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  GraduationCap,
  MapPin,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

export function Landing() {
  const { data: jobs, isLoading } = useJobs();
  const activeJobs = jobs?.filter((j) => j.isActive) ?? [];
  const featuredJobs = activeJobs.slice(0, 6);

  return (
    <div className="overflow-x-hidden">
      {/* ── Hero ────────────────────────────────────────── */}
      <section className="relative pt-20 pb-24 px-4 sm:px-6 lg:px-8 grid-texture">
        {/* Radial glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 60% at 50% 0%, oklch(0.72 0.17 160 / 0.12) 0%, transparent 70%)",
          }}
        />

        <div className="max-w-7xl mx-auto relative">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="text-center max-w-3xl mx-auto"
          >
            <motion.div variants={fadeInUp}>
              <Badge className="mb-6 px-4 py-1.5 bg-primary/10 text-primary border-primary/30 text-sm font-medium">
                <Zap className="h-3.5 w-3.5 mr-1.5" />
                Connecting students with local opportunities
              </Badge>
            </motion.div>

            <motion.h1
              variants={fadeInUp}
              className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl text-foreground leading-tight mb-6"
            >
              Find Your{" "}
              <span
                className="text-primary relative inline-block"
                style={{
                  textShadow: "0 0 40px oklch(0.72 0.17 160 / 0.4)",
                }}
              >
                First Step
              </span>{" "}
              in Your Career
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-muted-foreground text-lg sm:text-xl mb-10 leading-relaxed max-w-2xl mx-auto"
            >
              LocalHire connects students with verified local employers for
              part-time jobs, internships, and freelance projects. Start
              building your future today.
            </motion.p>

            <motion.div
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Button
                asChild
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 btn-glow font-semibold text-base px-8"
              >
                <Link to="/jobs">
                  Browse Opportunities
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-border/60 text-foreground hover:bg-accent text-base px-8"
              >
                <Link to="/employer">Post a Job</Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl mx-auto"
          >
            {[
              {
                icon: <Briefcase className="h-5 w-5" />,
                value: `${activeJobs.length}+`,
                label: "Active Opportunities",
                color: "text-primary",
              },
              {
                icon: <Building2 className="h-5 w-5" />,
                value: "50+",
                label: "Verified Employers",
                color: "text-chart-2",
              },
              {
                icon: <GraduationCap className="h-5 w-5" />,
                value: "2,000+",
                label: "Student Profiles",
                color: "text-chart-5",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="glow-card bg-card rounded-xl p-5 text-center"
              >
                <div className={`${stat.color} mb-2 flex justify-center`}>
                  {stat.icon}
                </div>
                <div
                  className={`font-display font-bold text-3xl ${stat.color}`}
                >
                  {stat.value}
                </div>
                <div className="text-muted-foreground text-sm mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Featured Jobs ────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex items-end justify-between mb-10"
          >
            <div>
              <p className="text-primary text-sm font-medium mb-2 uppercase tracking-wider">
                Latest Postings
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-foreground">
                Featured Opportunities
              </h2>
            </div>
            <Button
              asChild
              variant="ghost"
              className="text-primary hover:text-primary/80 hidden sm:flex"
            >
              <Link to="/jobs">
                View all <ArrowRight className="ml-1.5 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {["s1", "s2", "s3", "s4", "s5", "s6"].map((sk) => (
                <div
                  key={sk}
                  className="glow-card bg-card rounded-xl p-5 space-y-3"
                >
                  <Skeleton className="h-5 w-3/4 bg-muted" />
                  <Skeleton className="h-4 w-1/2 bg-muted" />
                  <Skeleton className="h-4 w-2/3 bg-muted" />
                  <Skeleton className="h-8 w-full bg-muted" />
                </div>
              ))}
            </div>
          ) : featuredJobs.length === 0 ? (
            <div className="glow-card bg-card rounded-xl p-16 text-center">
              <Briefcase className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
              <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                No Jobs Yet
              </h3>
              <p className="text-muted-foreground mb-6">
                Be the first to post an opportunity or check back soon.
              </p>
              <Button asChild>
                <Link to="/employer">Post a Job</Link>
              </Button>
            </div>
          ) : (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={stagger}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {featuredJobs.map((job) => (
                <motion.div key={job.id.toString()} variants={fadeInUp}>
                  <Link to="/jobs/$id" params={{ id: job.id.toString() }}>
                    <Card className="glow-card bg-card border-0 h-full transition-transform duration-200 hover:-translate-y-0.5">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="font-display font-semibold text-foreground text-base leading-tight truncate">
                              {job.title}
                            </h3>
                            <p className="text-muted-foreground text-sm mt-0.5 truncate">
                              {job.companyName}
                            </p>
                          </div>
                          <Badge
                            className={`shrink-0 text-xs border px-2 py-0.5 ${getJobTypeBadgeClass(job.jobType)}`}
                          >
                            {formatJobType(job.jobType)}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="space-y-1.5 mb-4">
                          <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{job.location}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                            <DollarSign className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{job.salary}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                            <span>Posted {formatTime(job.postedAt)}</span>
                          </div>
                        </div>
                        <p className="text-muted-foreground text-sm line-clamp-2">
                          {job.description}
                        </p>
                        <div className="mt-4 pt-4 border-t border-border">
                          <span className="text-primary text-sm font-medium flex items-center gap-1">
                            View Details <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <Button asChild variant="outline" className="border-border/60">
              <Link to="/jobs">View All Jobs</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────── */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% 50%, oklch(0.65 0.19 230 / 0.05) 0%, transparent 70%)",
          }}
        />
        <div className="max-w-7xl mx-auto relative">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-14"
          >
            <p className="text-primary text-sm font-medium mb-2 uppercase tracking-wider">
              Simple Process
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Whether you&rsquo;re a student looking for work or an employer
              hiring talent, we&rsquo;ve made the process straightforward.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* For Students */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center">
                  <GraduationCap className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-display font-bold text-xl text-foreground">
                  For Students
                </h3>
              </div>
              <div className="space-y-4">
                {[
                  {
                    step: "01",
                    title: "Create Your Profile",
                    desc: "Add your skills, university, graduation year, and a brief resume.",
                  },
                  {
                    step: "02",
                    title: "Discover Opportunities",
                    desc: "Browse local jobs, internships, and freelance gigs filtered by type.",
                  },
                  {
                    step: "03",
                    title: "Apply with Confidence",
                    desc: "Submit applications with a cover letter directly to verified employers.",
                  },
                  {
                    step: "04",
                    title: "Track Your Progress",
                    desc: "Monitor application statuses from your personal dashboard.",
                  },
                ].map((item) => (
                  <div key={item.step} className="flex gap-4">
                    <div className="shrink-0 w-8 h-8 rounded-full bg-primary/10 border border-primary/25 flex items-center justify-center">
                      <span className="text-primary text-xs font-bold">
                        {item.step}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground text-sm mb-0.5">
                        {item.title}
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* For Employers */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-chart-2/15 border border-chart-2/30 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-chart-2" />
                </div>
                <h3 className="font-display font-bold text-xl text-foreground">
                  For Employers
                </h3>
              </div>
              <div className="space-y-4">
                {[
                  {
                    step: "01",
                    title: "Register Your Company",
                    desc: "Create an employer profile and get verified by our admin team.",
                  },
                  {
                    step: "02",
                    title: "Post Opportunities",
                    desc: "List jobs with salary, requirements, and relevant details for students.",
                  },
                  {
                    step: "03",
                    title: "Review Applications",
                    desc: "Browse applicant profiles and cover letters from qualified students.",
                  },
                  {
                    step: "04",
                    title: "Hire Your Team",
                    desc: "Accept or decline applications and build your student team efficiently.",
                  },
                ].map((item) => (
                  <div key={item.step} className="flex gap-4">
                    <div className="shrink-0 w-8 h-8 rounded-full bg-chart-2/10 border border-chart-2/25 flex items-center justify-center">
                      <span className="text-chart-2 text-xs font-bold">
                        {item.step}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground text-sm mb-0.5">
                        {item.title}
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Trust signals ─────────────────────────────────── */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glow-card bg-card rounded-2xl p-8 sm:p-12 text-center"
          >
            <div className="flex justify-center gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="h-5 w-5 text-chart-5 fill-chart-5" />
              ))}
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-foreground mb-4">
              Trusted by Students & Employers Across the City
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
              Join thousands of students who&rsquo;ve launched their careers
              through LocalHire&rsquo;s verified employer network.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 btn-glow font-semibold"
              >
                <Link to="/student">
                  <GraduationCap className="mr-2 h-4 w-4" />
                  I&rsquo;m a Student
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-border/60"
              >
                <Link to="/employer">
                  <Building2 className="mr-2 h-4 w-4" />
                  I&rsquo;m an Employer
                </Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
              {[
                "Verified employers only",
                "Free for students",
                "Real-time application tracking",
                "Decentralized & secure",
              ].map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
