import { Role } from "@/backend.d";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useMyRole } from "@/hooks/useQueries";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Briefcase,
  ChevronDown,
  LogOut,
  Menu,
  Settings,
  Shield,
  User,
  X,
} from "lucide-react";
import { useState } from "react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { identity, login, clear, isLoggingIn } = useInternetIdentity();
  const { data: role } = useMyRole();
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoggedIn = !!identity;
  const currentRole = role ?? Role.guest;

  const navLinks = [
    { href: "/" as const, label: "Home" },
    { href: "/jobs" as const, label: "Browse Jobs" },
  ];

  const roleLinks: { href: string; label: string; icon: React.ReactNode }[] =
    [];
  if (currentRole === Role.student) {
    roleLinks.push({
      href: "/student",
      label: "My Dashboard",
      icon: <User className="h-3.5 w-3.5" />,
    });
  } else if (currentRole === Role.employer) {
    roleLinks.push({
      href: "/employer",
      label: "Employer Dashboard",
      icon: <Briefcase className="h-3.5 w-3.5" />,
    });
  } else if (currentRole === Role.admin) {
    roleLinks.push({
      href: "/student",
      label: "Student Dashboard",
      icon: <User className="h-3.5 w-3.5" />,
    });
    roleLinks.push({
      href: "/employer",
      label: "Employer Dashboard",
      icon: <Briefcase className="h-3.5 w-3.5" />,
    });
    roleLinks.push({
      href: "/admin",
      label: "Admin Panel",
      icon: <Shield className="h-3.5 w-3.5" />,
    });
  }

  const allLinks = [
    ...navLinks,
    ...roleLinks.map((l) => ({ href: l.href, label: l.label })),
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border backdrop-blur-md bg-background/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/40 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                <Briefcase className="h-4 w-4 text-primary" />
              </div>
              <span className="font-display font-bold text-lg text-foreground">
                Local<span className="text-primary">Hire</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? "text-foreground bg-accent"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Desktop Right */}
            <div className="hidden md:flex items-center gap-3">
              {/* Role links */}
              {roleLinks.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 border-border/60 text-sm"
                    >
                      <Settings className="h-3.5 w-3.5" />
                      Manage
                      <ChevronDown className="h-3 w-3 opacity-60" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    {roleLinks.map((link) => (
                      <DropdownMenuItem key={link.href} asChild>
                        <Link
                          to={link.href as "/student" | "/employer" | "/admin"}
                          className="flex items-center gap-2"
                        >
                          {link.icon}
                          {link.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {/* Admin role badge */}
              {currentRole === Role.admin && (
                <Badge className="bg-chart-4/20 text-chart-4 border-chart-4/30 text-xs">
                  <Shield className="h-3 w-3 mr-1" />
                  Admin
                </Badge>
              )}

              {isLoggedIn ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="gap-2">
                      <div className="w-6 h-6 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
                        <User className="h-3 w-3 text-primary" />
                      </div>
                      <span className="text-sm text-muted-foreground max-w-24 truncate">
                        {identity?.getPrincipal().toString().slice(0, 8)}…
                      </span>
                      <ChevronDown className="h-3 w-3 opacity-60" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => clear()}
                      className="text-destructive focus:text-destructive cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5 mr-2" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button
                  size="sm"
                  onClick={login}
                  disabled={isLoggingIn}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 btn-glow text-sm"
                >
                  {isLoggingIn ? "Signing in…" : "Sign in"}
                </Button>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button
              type="button"
              className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-md">
            <div className="px-4 py-3 space-y-1">
              {allLinks.map((link) => (
                <Link
                  key={link.href}
                  to={
                    link.href as
                      | "/"
                      | "/jobs"
                      | "/student"
                      | "/employer"
                      | "/admin"
                  }
                  onClick={() => setMobileOpen(false)}
                  className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pathname === link.href
                      ? "text-foreground bg-accent"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="pt-2 border-t border-border">
                {isLoggedIn ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      clear();
                      setMobileOpen(false);
                    }}
                    className="w-full justify-start text-destructive hover:text-destructive"
                  >
                    <LogOut className="h-3.5 w-3.5 mr-2" />
                    Sign out
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => {
                      login();
                      setMobileOpen(false);
                    }}
                    disabled={isLoggingIn}
                    className="w-full bg-primary text-primary-foreground"
                  >
                    {isLoggingIn ? "Signing in…" : "Sign in"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-primary/20 border border-primary/40 flex items-center justify-center">
                <Briefcase className="h-3 w-3 text-primary" />
              </div>
              <span className="font-display font-semibold text-sm">
                Local<span className="text-primary">Hire</span>
              </span>
            </Link>
            <p className="text-muted-foreground text-sm">
              © {new Date().getFullYear()}. Built with ♥ using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                caffeine.ai
              </a>
            </p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <Link
                to="/jobs"
                className="hover:text-foreground transition-colors"
              >
                Browse Jobs
              </Link>
              <Link
                to="/student"
                className="hover:text-foreground transition-colors"
              >
                For Students
              </Link>
              <Link
                to="/employer"
                className="hover:text-foreground transition-colors"
              >
                For Employers
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
