import { Link, useLocation } from 'react-router-dom';
import { Wrench, Lightbulb, Droplet, LogOut, User, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

export function Navbar() {
  const { user, logout, switchRole } = useAuth();
  const location = useLocation();

  const navLinks = [
    { to: '/student', label: 'Student Portal', roles: ['student'] },
    { to: '/admin', label: 'Admin Dashboard', roles: ['admin'] },
    { to: '/staff', label: 'Staff Tasks', roles: ['staff'] },
    { to: '/about', label: 'About', roles: ['student', 'admin', 'staff'] },
  ];

  const visibleLinks = user
    ? navLinks.filter(link => link.roles.includes(user.role))
    : [];

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-lg">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <div className="flex items-center gap-0.5">
            <Wrench className="h-5 w-5 text-primary" />
            <Lightbulb className="h-5 w-5 text-warning" />
            <Droplet className="h-5 w-5 text-accent" />
          </div>
          <span className="text-xl font-bold text-foreground">CampusFix</span>
        </Link>

        {/* Center Navigation */}
        {user && (
          <div className="hidden items-center gap-1 md:flex">
            {visibleLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                  location.pathname === link.to
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="hidden text-left md:block">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs capitalize text-muted-foreground">
                      {user.role}
                      {user.staffRole && ` • ${user.staffRole}`}
                    </p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                  Switch Role (Demo)
                </DropdownMenuLabel>
                <DropdownMenuItem onClick={() => switchRole('student')}>
                  👨‍🎓 Student
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => switchRole('admin')}>
                  👩‍💼 Admin
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => switchRole('staff', 'electrician')}>
                  ⚡ Staff (Electrician)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => switchRole('staff', 'plumber')}>
                  🔧 Staff (Plumber)
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" asChild>
                <Link to="/login">Log in</Link>
              </Button>
              <Button variant="accent" asChild>
                <Link to="/register">Sign up</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
