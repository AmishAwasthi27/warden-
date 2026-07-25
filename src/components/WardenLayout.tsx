import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/hooks/use-theme";
import {
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Moon,
  Plus,
  Shield,
  Sun,
  Menu,
  X,
} from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router";

interface WardenLayoutProps {
  children: React.ReactNode;
}

export function WardenLayout({ children }: WardenLayoutProps) {
  const { user, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const navItems = [
    {
      href: "/dashboard",
      label: "Projects",
      icon: LayoutDashboard,
    },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-background">
      {/* Glass navigation bar */}
      <header className={`glass-nav sticky top-0 z-50 transition-shadow duration-300 ${scrolled ? 'shadow-[0_4px_12px_oklch(0_0_0/0.06)]' : ''}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="-ml-1 flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors duration-200 md:hidden"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/dashboard" className="flex items-center gap-2.5 group">
              <Shield className="h-6 w-6 text-foreground transition-transform duration-200 group-hover:scale-105" />
              <span className="text-base font-medium tracking-tight">Warden</span>
            </Link>
          </div>
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm transition-all duration-200 ${
                  isActive(item.href)
                    ? "glass-strong text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="h-9 gap-2 rounded-lg text-sm text-muted-foreground hover:text-foreground transition-all duration-200"
              onClick={() => navigate("/dashboard")}
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Project</span>
            </Button>
            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-all duration-200"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <div className="flex items-center gap-3 border-l border-border/20 pl-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-sm font-medium text-foreground transition-all duration-200 hover:bg-secondary/80">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-9 rounded-lg px-2.5 text-sm text-muted-foreground hover:text-foreground transition-all duration-200"
                onClick={handleSignOut}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile sidebar with glass effect */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-black/10 backdrop-blur-sm animate-fade-in"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="glass-strong fixed inset-y-0 left-0 z-50 w-64 border-r animate-fade-in-up p-6">
            <div className="mb-8">
              <Link
                to="/dashboard"
                className="flex items-center gap-2.5"
                onClick={() => setSidebarOpen(false)}
              >
                <Shield className="h-6 w-6 text-foreground" />
                <span className="text-base font-medium tracking-tight">Warden</span>
              </Link>
            </div>
            <nav className="flex flex-col gap-1.5">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-all duration-200 ${
                    isActive(item.href)
                      ? "glass-strong text-foreground font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  {item.label}
                  <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground/40" />
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 animate-fade-in">
        {children}
      </main>
    </div>
  );
}

// Public layout (no auth, used for landing and public pages)
export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className={`glass-nav transition-shadow duration-300 ${
        scrolled ? 'shadow-[0_4px_12px_oklch(0_0_0/0.06)]' : 'shadow-[0_1px_4px_oklch(0_0_0/0.06)]'
      }`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5 group">
            <Shield className="h-6 w-6 text-foreground transition-transform duration-200 group-hover:scale-105" />
            <span className="text-base font-medium tracking-tight">Warden</span>
          </Link>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-all duration-200"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {isAuthenticated ? (
              <Button
                variant="default"
                size="sm"
                className="h-10 rounded-lg px-5 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                onClick={() => navigate("/dashboard")}
              >
                Dashboard
              </Button>
            ) : (
              <Button
                variant="default"
                size="sm"
                className="h-10 rounded-lg px-5 text-sm font-medium shadow-lg shadow-foreground/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
                onClick={() => navigate("/auth")}
              >
                Sign in
              </Button>
            )}
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
