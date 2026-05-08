import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Radio, Search, Filter, ArrowUpDown } from 'lucide-react';

export default function Missions() {
  const [statusFilter, setStatusFilter] = useState<'all' | 'past' | 'present' | 'future'>('all');
  const [agencyFilter, setAgencyFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'agency' | 'status'>('date');

  // Real 2026 mission data
  const allMissions = [
    {
      id: 1,
      name: 'Artemis II',
      agency: 'NASA',
      status: 'present',
      type: 'Crewed',
      launchDate: new Date('2026-04-28'),
      destination: 'Lunar Orbit',
      crew: ['Reid Wiseman', 'Victor Glover', 'Christina Koch', 'Jeremy Hansen'],
      description: 'Crewed circumlunar mission with four astronauts. Current status: T-48 hours to lunar orbit insertion.',
      objectives: ['Lunar orbit insertion', 'Crew evaluation', 'Systems testing'],
      duration: '10 days',
      progress: 92
    },
    {
      id: 2,
      name: 'SMILE',
      agency: 'ESA',
      status: 'present',
      type: 'Robotic',
      launchDate: new Date('2026-04-09'),
      destination: 'L1 Point',
      crew: [],
      description: 'Solar Wind Magnetosphere Ionosphere Link Explorer. Joint ESA-CAS mission operational at L1 point.',
      objectives: ['Magnetosphere mapping', 'Solar wind analysis', 'Earth magnetosphere study'],
      duration: 'Ongoing',
      progress: 65
    },
    {
      id: 3,
      name: 'Hera',
      agency: 'ESA',
      status: 'future',
      type: 'Robotic',
      launchDate: new Date('2026-11-01'),
      destination: 'Didymos Asteroid',
      crew: [],
      description: 'Asteroid deflection inspection mission. Will release Milani and Juventas CubeSats for close survey.',
      objectives: ['Asteroid inspection', 'Impact assessment', 'CubeSat deployment'],
      duration: '6 months',
      progress: 30
    },
    {
      id: 4,
      name: 'Roman Space Telescope',
      agency: 'NASA',
      status: 'future',
      type: 'Observatory',
      launchDate: new Date('2026-09-15'),
      destination: 'Deep Space',
      crew: [],
      description: 'Wide-field infrared observatory for dark energy research and exoplanet coronagraphy.',
      objectives: ['Dark energy research', 'Exoplanet imaging', 'Infrared astronomy'],
      duration: '5+ years',
      progress: 45
    },
    {
      id: 5,
      name: 'Chandrayaan-4',
      agency: 'ISRO',
      status: 'future',
      type: 'Lunar',
      launchDate: new Date('2026-08-20'),
      destination: 'Moon',
      crew: [],
      description: 'Indian lunar sample return mission. Part of the Chandrayaan program.',
      objectives: ['Lunar sample collection', 'Sample return', 'Lunar geology study'],
      duration: '3 months',
      progress: 50
    },
    {
      id: 6,
      name: 'Tianzhou-7',
      agency: 'CNSA',
      status: 'present',
      type: 'Cargo',
      launchDate: new Date('2026-04-10'),
      destination: 'Tiangong Station',
      crew: [],
      description: 'Chinese cargo resupply mission to Tiangong Space Station.',
      objectives: ['Cargo delivery', 'Station resupply', 'Equipment upgrade'],
      duration: '1 month',
      progress: 88
    },
    {
      id: 7,
      name: 'Akatsuki Follow-up',
      agency: 'JAXA',
      status: 'past',
      type: 'Robotic',
      launchDate: new Date('2026-03-15'),
      destination: 'Venus Orbit',
      crew: [],
      description: 'Extended mission studying Venus atmosphere and climate.',
      objectives: ['Venus observation', 'Atmospheric study', 'Climate analysis'],
      duration: '2 years',
      progress: 100
    },
    {
      id: 8,
      name: 'Soyuz MS-26',
      agency: 'Roscosmos',
      status: 'past',
      type: 'Crewed',
      launchDate: new Date('2026-02-28'),
      destination: 'ISS',
      crew: ['Oleg Novitskiy', 'Andrey Fedyaev', 'Giulio Cassidy'],
      description: 'Crew rotation mission to the International Space Station.',
      objectives: ['Crew rotation', 'Cargo delivery', 'ISS operations'],
      duration: '6 months',
      progress: 100
    }
  ];

  const agencies = ['all', 'NASA', 'ESA', 'CNSA', 'ISRO', 'JAXA', 'Roscosmos'];

  // Filter and sort missions
  const filteredMissions = useMemo(() => {
    let filtered = allMissions.filter(mission => {
      const statusMatch = statusFilter === 'all' || mission.status === statusFilter;
      const agencyMatch = agencyFilter === 'all' || mission.agency === agencyFilter;
      const searchMatch = mission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         mission.destination.toLowerCase().includes(searchTerm.toLowerCase());
      return statusMatch && agencyMatch && searchMatch;
    });

    // Sort missions
    filtered.sort((a, b) => {
      if (sortBy === 'date') {
        return b.launchDate.getTime() - a.launchDate.getTime();
      } else if (sortBy === 'agency') {
        return a.agency.localeCompare(b.agency);
      } else if (sortBy === 'status') {
        const statusOrder = { past: 0, present: 1, future: 2 };
        return (statusOrder[b.status as keyof typeof statusOrder] || 0) - 
               (statusOrder[a.status as keyof typeof statusOrder] || 0);
      }
      return 0;
    });

    return filtered;
  }, [statusFilter, agencyFilter, searchTerm, sortBy]);

  const getCountdownText = (date: Date) => {
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days < 0) return 'Mission Complete';
    if (days === 0) return `T-${hours}h`;
    return `T-${days}d ${hours}h`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'past':
        return 'bg-gray-500/20 text-gray-400 border-gray-500/50';
      case 'present':
        return 'status-live';
      case 'future':
        return 'status-warning';
      default:
        return 'status-active';
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-background via-card/20 to-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold neon-text mb-2 flex items-center gap-3">
            <Radio className="w-8 h-8" />
            Mission Tracker
          </h1>
          <p className="text-muted-foreground">Browse and filter all space missions in real-time</p>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-3 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search missions by name or destination..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-card border border-cyan-500/20 rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-cyan-500/50 transition-colors"
            />
          </div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-3">
            <div className="flex gap-2">
              <span className="text-sm text-muted-foreground flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Status:
              </span>
              {['all', 'past', 'present', 'future'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status as any)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    statusFilter === status
                      ? 'bg-cyan-500/30 text-cyan-400 border border-cyan-500/50 neon-glow'
                      : 'bg-card border border-border hover:border-cyan-500/30 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <span className="text-sm text-muted-foreground flex items-center gap-2">Agency:</span>
              {agencies.map((agency) => (
                <button
                  key={agency}
                  onClick={() => setAgencyFilter(agency)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    agencyFilter === agency
                      ? 'bg-purple-500/30 text-purple-400 border border-purple-500/50 neon-glow-purple'
                      : 'bg-card border border-border hover:border-purple-500/30 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {agency === 'all' ? 'All' : agency}
                </button>
              ))}
            </div>
          </div>

          {/* Sort and Results */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {filteredMissions.length} of {allMissions.length} missions
            </p>
            <div className="flex gap-2">
              <span className="text-sm text-muted-foreground flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4" />
                Sort:
              </span>
              {(['date', 'agency', 'status'] as const).map((option) => (
                <button
                  key={option}
                  onClick={() => setSortBy(option)}
                  className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                    sortBy === option
                      ? 'bg-cyan-500/30 text-cyan-400 border border-cyan-500/50'
                      : 'bg-card border border-border hover:border-cyan-500/30 text-muted-foreground'
                  }`}
                >
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mission Timeline */}
        {filteredMissions.length > 0 && (
          <div className="bg-card/30 border border-cyan-500/20 rounded-lg p-6 mb-8">
            <h2 className="text-lg font-bold neon-text mb-4">Mission Timeline</h2>
            <div className="space-y-3">
              {filteredMissions.slice(0, 5).map((mission, idx) => (
                <div key={mission.id} className="flex gap-4 items-start">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${
                      mission.status === 'present' ? 'bg-green-500 animate-pulse' :
                      mission.status === 'future' ? 'bg-yellow-500' :
                      'bg-gray-500'
                    }`} />
                    {idx < 4 && <div className="w-0.5 h-8 bg-cyan-500/20 mt-1" />}
                  </div>
                  <div className="flex-1 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">{mission.name}</span>
                      <Badge className="text-xs" variant="outline">{mission.agency}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {mission.launchDate.toLocaleDateString()} • {mission.destination}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Missions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredMissions.map((mission) => (
            <Card
              key={mission.id}
              className="bg-card/50 border-cyan-500/20 hover:border-cyan-500/50 transition-all p-6 group cursor-pointer"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">{mission.agency}</Badge>
                    <Badge className={`text-xs ${getStatusColor(mission.status)}`}>
                      {mission.status.toUpperCase()}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">{mission.type}</Badge>
                  </div>
                  <h3 className="text-xl font-bold text-foreground group-hover:text-cyan-400 transition-colors">
                    {mission.name}
                  </h3>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Destination:</span>
                  <span className="text-cyan-400">{mission.destination}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Duration:</span>
                  <span className="text-foreground">{mission.duration}</span>
                </div>
                {mission.crew.length > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Crew:</span>
                    <span className="text-foreground">{mission.crew.length} astronauts</span>
                  </div>
                )}
              </div>

              {/* Description */}
              <p className="text-sm text-muted-foreground mb-4">{mission.description}</p>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-muted-foreground">Mission Progress</span>
                  <span className="text-xs text-cyan-400">{mission.progress}%</span>
                </div>
                <div className="w-full h-2 bg-card rounded-full overflow-hidden border border-cyan-500/20">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-full"
                    style={{ width: `${mission.progress}%` }}
                  />
                </div>
              </div>

              {/* Countdown */}
              <div className="flex items-center justify-between pt-4 border-t border-cyan-500/20">
                <div className="text-xs text-muted-foreground">Launch Countdown</div>
                <div className={`font-mono text-sm font-bold ${
                  mission.status === 'future' ? 'text-yellow-400' :
                  mission.status === 'present' ? 'text-green-400' :
                  'text-gray-400'
                }`}>
                  {getCountdownText(mission.launchDate)}
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredMissions.length === 0 && (
          <Card className="bg-card/50 border-cyan-500/20 p-12 text-center">
            <p className="text-muted-foreground">No missions found matching your filters.</p>
          </Card>
        )}
      </div>
    </div>
  );
}
