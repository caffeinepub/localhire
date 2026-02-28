import { JobType } from "@/backend.d";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
  Clock,
  DollarSign,
  MapPin,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";

const PAGE_SIZE = 9;

type FilterTab = "all" | JobType;

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: JobType.partTime, label: "Part-Time" },
  { key: JobType.internship, label: "Internship" },
  { key: JobType.fullTime, label: "Full-Time" },
  { key: JobType.freelance, label: "Freelance" },
];

export function BrowseJobs() {
  const { data: jobs, isLoading } = useJobs();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterTab>("all");
  const [page, setPage] = useState(1);

  const filteredJobs = useMemo(() => {
    const activeJobs = jobs?.filter((j) => j.isActive) ?? [];
    return activeJobs.filter((job) => {
      const matchesFilter = filter === "all" || job.jobType === filter;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.companyName.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [jobs, search, filter]);

  const totalPages = Math.ceil(filteredJobs.length / PAGE_SIZE);
  const paginatedJobs = filteredJobs.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  function handleFilter(tab: FilterTab) {
    setFilter(tab);
    setPage(1);
  }

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <p className="text-primary text-sm font-medium mb-1 uppercase tracking-wider">
          Opportunities
        </p>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-2">
          Browse Jobs
        </h1>
        <p className="text-muted-foreground">
          {isLoading
            ? "Loading opportunities…"
            : `${filteredJobs.length} opportunit${filteredJobs.length === 1 ? "y" : "ies"} available`}
        </p>
      </motion.div>

      {/* Search + Filters */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="mb-8 space-y-4"
      >
        {/* Search */}
        <div className="relative max-w-lg">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search jobs, companies, locations…"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10 bg-card border-border/60 focus-visible:ring-primary/50 placeholder:text-muted-foreground/60"
          />
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground shrink-0" />
          {FILTER_TABS.map((tab) => (
            <button
              type="button"
              key={tab.key}
              onClick={() => handleFilter(tab.key)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                filter === tab.key
                  ? "bg-primary/15 text-primary border-primary/40"
                  : "bg-card text-muted-foreground border-border/60 hover:text-foreground hover:border-border"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Job Grid */}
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
              <Skeleton className="h-16 w-full bg-muted" />
              <Skeleton className="h-8 w-full bg-muted" />
            </div>
          ))}
        </div>
      ) : paginatedJobs.length === 0 ? (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glow-card bg-card rounded-xl p-16 text-center"
          >
            <Briefcase className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="font-display font-semibold text-lg text-foreground mb-2">
              No Jobs Found
            </h3>
            <p className="text-muted-foreground mb-6">
              {search
                ? `No results for "${search}". Try a different search or filter.`
                : "No jobs match the current filter. Try selecting a different category."}
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                handleFilter("all");
              }}
              className="border-border/60"
            >
              Clear Filters
            </Button>
          </motion.div>
        </AnimatePresence>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          <AnimatePresence mode="popLayout">
            {paginatedJobs.map((job, idx) => (
              <motion.div
                key={job.id.toString()}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
              >
                <Link to="/jobs/$id" params={{ id: job.id.toString() }}>
                  <Card className="glow-card bg-card border-0 h-full transition-transform duration-200 hover:-translate-y-0.5">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="font-display font-semibold text-foreground text-base leading-tight">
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
                      <div className="space-y-1.5 mb-3">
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
                      <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                        {job.description}
                      </p>
                      <div className="pt-3 border-t border-border flex items-center justify-between">
                        <span className="text-primary text-sm font-medium flex items-center gap-1">
                          View Details <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="border-border/60"
          >
            Previous
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                type="button"
                key={p}
                onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-md text-sm font-medium transition-colors ${
                  page === p
                    ? "bg-primary/15 text-primary border border-primary/40"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="border-border/60"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
