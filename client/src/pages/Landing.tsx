import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Zap, Globe, Telescope, Users, Rocket } from 'lucide-react';
import { useLocation } from 'wouter';
import { getLoginUrl } from '@/const';

export default function Landing() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrollY, setScrollY] = useState(0);
  const [, navigate] = useLocation();

  // Animated galaxy canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      opacity: number;
      color: string;
    }> = [];

    // Create particles
    for (let i = 0; i < 200; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2,
        opacity: Math.random() * 0.7 + 0.3,
        color: Math.random() > 0.5 ? '#00d4ff' : '#7b2cbf'
      });
    }

    let animationId: number;

    const animate = () => {
      // Clear with fade effect
      ctx.fillStyle = 'rgba(5, 15, 35, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update and draw particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.opacity += (Math.random() - 0.5) * 0.02;
        p.opacity = Math.max(0.1, Math.min(1, p.opacity));

        // Wrap around
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Draw particle with glow
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      animationId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-[#050f23] via-[#0a1a3a] to-[#000000] overflow-hidden">
      {/* Animated galaxy background */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none"
        style={{ opacity: 1 - scrollY / 1000 }}
      />

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center px-4 overflow-hidden">
        {/* Parallax stars */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            transform: `translateY(${scrollY * 0.5}px)`,
            opacity: 1 - scrollY / 800
          }}
        >
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white"
              style={{
                width: Math.random() * 3 + 'px',
                height: Math.random() * 3 + 'px',
                left: Math.random() * 100 + '%',
                top: Math.random() * 100 + '%',
                opacity: Math.random() * 0.6 + 0.2,
                animation: `twinkle ${Math.random() * 3 + 2}s infinite`
              }}
            />
          ))}
        </div>

        {/* Central glow orb */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative w-96 h-96">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-full blur-2xl" />
          </div>
        </div>

        {/* Hero content */}
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <div className="mb-6 inline-block">
            <div className="px-4 py-2 bg-cyan-500/10 border border-cyan-500/30 rounded-full text-cyan-400 text-sm font-medium backdrop-blur-sm">
              Welcome to ASTRA Mission Control
            </div>
          </div>

          <h1 className="text-6xl md:text-7xl font-bold mb-6 leading-tight">
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent animate-pulse">
              Explore the Galaxy
            </span>
            <br />
            <span className="text-white">Command the Future</span>
          </h1>

          <p className="text-xl text-gray-300 mb-12 max-w-2xl mx-auto leading-relaxed">
            Real-time mission control, interactive 3D hologram visualization, and collaborative space exploration. 
            Monitor 47 active missions, track 8,492 satellites, and command the next generation of spaceflight.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={getLoginUrl()}
              className="group px-8 py-4 bg-gradient-to-r from-cyan-500 to-cyan-400 text-black font-bold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 flex items-center justify-center gap-2"
            >
              Enter Mission Control
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
            <button
              onClick={() => navigate('/telemetry')}
              className="px-8 py-4 bg-white/10 border border-white/20 text-white font-bold rounded-lg hover:bg-white/20 transition-all duration-300 backdrop-blur-sm"
            >
              Open Live Telemetry
            </button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 neon-text">
            Advanced Space Operations
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Telescope,
                title: '3D Hologram',
                description: 'Interactive solar system with ultra-high-resolution procedural planets and real-time orbital mechanics'
              },
              {
                icon: Zap,
                title: 'Live Telemetry',
                description: 'Real-time data streams with customizable instrument panels and advanced data visualization'
              },
              {
                icon: Globe,
                title: 'Mission Tracking',
                description: 'Monitor 47 active missions across NASA, ESA, CNSA, ISRO, JAXA, and Roscosmos'
              },
              {
                icon: Users,
                title: 'Team Collaboration',
                description: 'Multi-user chat with presence indicators, role-based access, and shared annotations'
              },
              {
                icon: Rocket,
                title: 'Mission Timeline',
                description: 'Comprehensive mission database with filtering, search, and countdown timers'
              },
              {
                icon: Globe,
                title: 'Research Database',
                description: 'Scientific papers, documents, and mission archives with advanced search'
              }
            ].map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div
                  key={i}
                  className="group p-6 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 border border-cyan-500/20 rounded-xl hover:border-cyan-500/50 transition-all duration-300 backdrop-blur-sm"
                  style={{
                    transform: `translateY(${Math.sin(scrollY / 100 + i) * 10}px)`
                  }}
                >
                  <Icon className="w-12 h-12 text-cyan-400 mb-4 group-hover:text-purple-400 transition-colors" />
                  <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-gray-400">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative py-24 px-4 border-y border-cyan-500/20">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {[
              { value: '47', label: 'Active Missions' },
              { value: '8,492', label: 'Satellites Tracked' },
              { value: '12', label: 'Crew in Orbit' },
              { value: '2,341', label: 'NEOs Monitored' }
            ].map((stat, i) => (
              <div key={i} className="p-6">
                <div className="text-4xl font-bold neon-text mb-2">{stat.value}</div>
                <div className="text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6 neon-text">
            Ready to Command the Future?
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Join mission control and monitor real-time space operations from anywhere on Earth.
          </p>
          <a
            href={getLoginUrl()}
            className="inline-block px-8 py-4 bg-gradient-to-r from-cyan-500 to-cyan-400 text-black font-bold rounded-lg hover:shadow-lg hover:shadow-cyan-500/50 transition-all duration-300"
          >
            Launch Mission Control
          </a>
        </div>
      </section>

      {/* Global styles for animations */}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}
