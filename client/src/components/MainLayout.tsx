import { ReactNode } from 'react';
import { Starfield } from './Starfield';
import { UTCClock } from './UTCClock';
import { useAuth } from '@/_core/hooks/useAuth';
import { useLocation } from 'wouter';
import { Link } from 'wouter';
import { 
  Satellite, 
  Radio, 
  Globe, 
  BarChart3, 
  Users, 
  BookOpen, 
  User, 
  Menu,
  X,
  LogOut
} from 'lucide-react';
import { useState } from 'react';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navItems = [
    { href: '/', label: 'Dashboard', icon: Satellite },
    { href: '/hologram', label: '3D Hologram', icon: Globe },
    { href: '/missions', label: 'Missions', icon: Radio },
    { href: '/telemetry', label: 'Telemetry', icon: BarChart3 },
    { href: '/community', label: 'Community', icon: Users },
    { href: '/research', label: 'Research', icon: BookOpen },
    { href: '/profile', label: 'Profile', icon: User },
  ];

  const isActive = (href: string) => location === href;

  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-hidden">
      <Starfield />

      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 h-screen bg-card/80 backdrop-blur-md border-r border-border transition-all duration-300 z-40 ${
        sidebarOpen ? 'w-64' : 'w-20'
      }`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <Satellite className="w-6 h-6 text-cyan-400 neon-glow" />
              <span className="font-bold text-lg neon-text">ASTRA</span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-accent/10 rounded-lg transition-colors"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              isActive(href)
                ? 'bg-accent/20 text-cyan-400 border border-cyan-500/50 neon-glow'
                : 'text-muted-foreground hover:bg-accent/10 hover:text-foreground'
            }`}>
              <Icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span className="text-sm font-medium">{label}</span>}
            </Link>
          ))}
        </nav>

        {/* User Profile Section */}
        {user && (
          <div className="border-t border-border p-4 space-y-3">
            {sidebarOpen && (
              <div className="text-xs">
                <p className="text-muted-foreground">Logged in as</p>
                <p className="font-semibold text-cyan-400 truncate">{user.name || user.email}</p>
              </div>
            )}
            <button
              onClick={() => logout()}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors text-sm"
            >
              <LogOut className="w-4 h-4" />
              {sidebarOpen && <span>Logout</span>}
            </button>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Content Area */}
        <div className="relative z-10 min-h-screen flex flex-col">
          <div className="flex-1">
            {children}
          </div>

          {/* Footer */}
          <footer className="border-t border-border bg-card/50 backdrop-blur-sm p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex items-center gap-4">
                <UTCClock />
                <span>LAT: 28.5721° N | LON: 80.6480° W | ALT: 12m</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  SECURE CONNECTION | TLS 1.3
                </span>
                <span>ASTRA v3.0.1 | Build 2026.04.28</span>
              </div>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
