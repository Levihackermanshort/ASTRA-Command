import { Satellite, Users, Globe, Zap, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function Home() {
  // Real 2026 mission data
  const missions = [
    {
      id: 1,
      name: 'Artemis II',
      agency: 'NASA',
      status: 'LIVE',
      statusColor: 'status-live',
      crew: 'Wiseman, Glover, Koch, Hansen',
      progress: 'T-48 hours to LOI burn',
      destination: 'Lunar Orbit',
      date: 'April 2026'
    },
    {
      id: 2,
      name: 'SMILE',
      agency: 'ESA',
      status: 'ACTIVE',
      statusColor: 'status-active',
      crew: 'Joint ESA-CAS mission',
      progress: 'Operational at L1 Point',
      destination: 'L1 Point',
      date: 'April 9, 2026'
    },
    {
      id: 3,
      name: 'Hera',
      agency: 'ESA',
      status: 'EN ROUTE',
      statusColor: 'status-warning',
      crew: 'Robotic mission',
      progress: 'Releasing Milani and Juventas CubeSats',
      destination: 'Didymos Asteroid',
      date: 'November 2026'
    },
    {
      id: 4,
      name: 'Roman Space Telescope',
      agency: 'NASA',
      status: 'SCHEDULED',
      statusColor: 'status-warning',
      crew: 'Space observatory',
      progress: 'Pre-launch preparations',
      destination: 'Deep Space',
      date: 'September 2026'
    }
  ];

  const stats = [
    { label: 'Active Missions', value: '47', trend: '+3', icon: Satellite },
    { label: 'Crew in Orbit', value: '12', trend: '~', icon: Users },
    { label: 'Satellites Tracked', value: '8,492', trend: '+127', icon: Globe },
    { label: 'NEOs Monitored', value: '2,341', trend: '-12', icon: Zap }
  ];

  const alerts = [
    { type: 'critical', title: 'Solar Flare Warning', message: 'Class X1.2 detected - 14:32 UTC', icon: AlertCircle },
    { type: 'warning', title: 'Artemis II Update', message: 'T-48 hours to lunar insertion', icon: Info },
    { type: 'success', title: 'Hera Nominal', message: 'All systems green - 2.4 AU from Didymos', icon: CheckCircle }
  ];

  const systemHealth = [
    { label: 'Deep Space Network', value: 94, unit: 'Uplink' },
    { label: 'Quantum Link', value: 87, unit: 'Entangled' },
    { label: 'Hologram Array', value: 99, unit: 'Stable' }
  ];

  const personnel = [
    { name: 'Reid Wiseman', role: 'Artemis II - Commander', initials: 'RW', gradient: 'from-cyan-500 to-purple-600' },
    { name: 'Victor Glover', role: 'Artemis II - Pilot', initials: 'VG', gradient: 'from-red-500 to-purple-600' },
    { name: 'Christina Koch', role: 'Artemis II - Specialist', initials: 'CK', gradient: 'from-orange-500 to-yellow-500' },
    { name: 'Jeremy Hansen', role: 'Artemis II - Specialist', initials: 'JH', gradient: 'from-blue-500 to-purple-600' }
  ];

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-background via-card/20 to-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold neon-text mb-2">Mission Control Dashboard</h1>
          <p className="text-muted-foreground">Real-time space operations monitoring and command center</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="bg-card/50 border-cyan-500/20 hover:border-cyan-500/50 transition-all p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm mb-2">{stat.label}</p>
                    <h3 className="text-3xl font-bold text-cyan-400">{stat.value}</h3>
                  </div>
                  <Icon className="w-8 h-8 text-cyan-400/50" />
                </div>
                <div className="mt-4 text-sm text-green-400">{stat.trend} this week</div>
              </Card>
            );
          })}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Mission Timeline */}
          <div className="lg:col-span-2">
            <Card className="bg-card/50 border-cyan-500/20 p-6">
              <h2 className="text-xl font-bold neon-text mb-6 flex items-center gap-2">
                <Satellite className="w-5 h-5" />
                Mission Timeline
              </h2>
              <div className="space-y-4">
                {missions.map((mission) => (
                  <div key={mission.id} className="border-l-2 border-cyan-500/30 pl-4 py-2 hover:border-cyan-500/70 transition-colors">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-xs">{mission.agency}</Badge>
                          <Badge className={`text-xs ${mission.statusColor}`}>{mission.status}</Badge>
                        </div>
                        <h3 className="font-semibold text-foreground">{mission.name}</h3>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">{mission.crew}</p>
                    <p className="text-sm text-cyan-400/70">{mission.progress}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Alerts & Status */}
          <div className="space-y-6">
            {/* Alerts */}
            <Card className="bg-card/50 border-cyan-500/20 p-6">
              <h2 className="text-lg font-bold neon-text mb-4">Alerts</h2>
              <div className="space-y-3">
                {alerts.map((alert, idx) => {
                  const Icon = alert.icon;
                  return (
                    <div key={idx} className={`p-3 rounded-lg border ${
                      alert.type === 'critical' ? 'bg-red-500/10 border-red-500/30' :
                      alert.type === 'warning' ? 'bg-yellow-500/10 border-yellow-500/30' :
                      'bg-green-500/10 border-green-500/30'
                    }`}>
                      <div className="flex items-start gap-2">
                        <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-sm">{alert.title}</p>
                          <p className="text-xs text-muted-foreground">{alert.message}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* System Health */}
            <Card className="bg-card/50 border-cyan-500/20 p-6">
              <h2 className="text-lg font-bold neon-text mb-4">System Health</h2>
              <div className="space-y-4">
                {systemHealth.map((system) => (
                  <div key={system.label}>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-sm font-medium">{system.label}</label>
                      <span className="text-xs text-cyan-400">{system.value}% {system.unit}</span>
                    </div>
                    <div className="w-full h-2 bg-card rounded-full overflow-hidden border border-cyan-500/20">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full"
                        style={{ width: `${system.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        {/* Personnel & Ground Stations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Personnel */}
          <Card className="bg-card/50 border-cyan-500/20 p-6">
            <h2 className="text-lg font-bold neon-text mb-4 flex items-center gap-2">
              <Users className="w-5 h-5" />
              Active Personnel
            </h2>
            <div className="space-y-3">
              {personnel.map((person) => (
                <div key={person.name} className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent/10 transition-colors">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${person.gradient} flex items-center justify-center font-semibold text-sm text-white`}>
                    {person.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{person.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{person.role}</p>
                  </div>
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                </div>
              ))}
            </div>
          </Card>

          {/* Ground Stations */}
          <Card className="bg-card/50 border-cyan-500/20 p-6">
            <h2 className="text-lg font-bold neon-text mb-4">Ground Stations</h2>
            <div className="relative w-full h-48 bg-gradient-to-b from-cyan-500/10 to-transparent rounded-lg border border-cyan-500/20 flex items-center justify-center">
              <div className="text-center">
                <Globe className="w-12 h-12 text-cyan-400/50 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Deep Space Network Status</p>
                <p className="text-xs text-green-400 mt-2">Goldstone, Madrid: Active</p>
                <p className="text-xs text-yellow-400">Canberra, Kiruna: Standby</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
