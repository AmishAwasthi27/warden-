import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import {
  ChevronRight,
  FileText,
  LayoutDashboard,
  LogOut,
  Plus,
  Search,
  Shield,
  User,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";

interface WardenLayoutProps {
  children: React.ReactNode;
}

export function WardenLayout({ children }: WardenLayoutProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
      {/* Top navigation bar */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="-ml-1 flex h-8 w-8 items-center justify-center rounded-sm text-muted-foreground hover:text-foreground md:hidden"
            >
              {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <Link to="/dashboard" className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-foreground" />
              <span className="text-sm font-medium tracking-tight">Warden</span>
            </Link>
          </div>
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs transition-colors ${
                  isActive(item.href)
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => navigate("/dashboard")}
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Project</span>
            </Button>
            <div className="flex items-center gap-2 border-l border-border/60 pl-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-[10px] font-medium text-foreground">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                onClick={handleSignOut}
              >
                <LogOut className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-black/20"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 z-50 w-56 border-r border-border/60 bg-background p-4">
            <div className="mb-6">
              <Link to="/dashboard" className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-foreground" />
                <span className="text-sm font-medium tracking-tight">Warden</span>
              </Link>
            </div>
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-2 rounded-sm px-3 py-2 text-sm transition-colors ${
                    isActive(item.href)
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                  <ChevronRight className="ml-auto h-3 w-3 text-muted-foreground/40" />
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

// Public layout (no auth, used for landing and public pages)
export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/40">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-foreground" />
            <span className="text-sm font-medium tracking-tight">Warden</span>
          </Link>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Button
                variant="default"
                size="sm"
                className="h-8 rounded-sm text-xs"
                onClick={() => navigate("/dashboard")}
              >
                Dashboard
              </Button>
            ) : (
              <Button
                variant="default"
                size="sm"
                className="h-8 rounded-sm text-xs"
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
