import { useState } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Lock, Key, Clock, Shield, Copy, Trash2, Plus } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'api' | 'sessions'>('profile');
  const [showNewKeyForm, setShowNewKeyForm] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');

  // Mock API keys
  const apiKeys = [
    { id: 1, name: 'Production API Key', created: '2026-03-15', lastUsed: '2026-04-28 14:32', active: true },
    { id: 2, name: 'Development Key', created: '2026-04-01', lastUsed: '2026-04-27 09:15', active: true },
    { id: 3, name: 'Legacy Integration', created: '2026-02-20', lastUsed: '2026-04-15 16:45', active: false },
  ];

  // Mock sessions
  const sessions = [
    { id: 1, device: 'Chrome on MacOS', ip: '192.168.1.100', created: '2026-04-28 08:00', lastActive: 'Now', current: true },
    { id: 2, device: 'Safari on iPad', ip: '192.168.1.101', created: '2026-04-27 14:30', lastActive: '2026-04-27 18:45', current: false },
    { id: 3, device: 'Firefox on Windows', ip: '203.0.113.45', created: '2026-04-20 10:15', lastActive: '2026-04-24 11:20', current: false },
  ];

  const handleCreateKey = () => {
    if (newKeyName.trim()) {
      setNewKeyName('');
      setShowNewKeyForm(false);
      // API call would go here
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-background via-card/20 to-background p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold neon-text mb-2 flex items-center gap-3">
            <User className="w-8 h-8" />
            Profile Settings
          </h1>
          <p className="text-muted-foreground">Manage your account, security, and API access</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-cyan-500/20">
          {(['profile', 'security', 'api', 'sessions'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-medium transition-all border-b-2 ${
                activeTab === tab
                  ? 'text-cyan-400 border-cyan-500 neon-text'
                  : 'text-muted-foreground border-transparent hover:text-foreground'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <Card className="bg-card/50 border-cyan-500/20 p-8">
              <h2 className="text-2xl font-bold text-foreground mb-6">Account Information</h2>

              <div className="space-y-6">
                {/* Avatar */}
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-2xl font-bold text-white">
                    {user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-1">{user?.name || 'User'}</h3>
                    <p className="text-muted-foreground">{user?.email || 'user@example.com'}</p>
                    <Badge className="mt-2 text-xs">{user?.role === 'admin' ? 'Administrator' : 'User'}</Badge>
                  </div>
                </div>

                {/* User Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-cyan-500/20">
                  <div>
                    <label className="text-sm text-muted-foreground block mb-2">Full Name</label>
                    <input
                      type="text"
                      value={user?.name || ''}
                      disabled
                      className="w-full px-4 py-2 bg-background border border-cyan-500/20 rounded-lg text-foreground disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground block mb-2">Email</label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="w-full px-4 py-2 bg-background border border-cyan-500/20 rounded-lg text-foreground disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground block mb-2">Clearance Level</label>
                    <input
                      type="text"
                      value="Top Secret"
                      disabled
                      className="w-full px-4 py-2 bg-background border border-cyan-500/20 rounded-lg text-foreground disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground block mb-2">Member Since</label>
                    <input
                      type="text"
                      value="March 15, 2026"
                      disabled
                      className="w-full px-4 py-2 bg-background border border-cyan-500/20 rounded-lg text-foreground disabled:opacity-50"
                    />
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <Card className="bg-card/50 border-cyan-500/20 p-8">
              <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
                <Shield className="w-6 h-6 text-cyan-400" />
                Security Settings
              </h2>

              <div className="space-y-6">
                {/* Password */}
                <div className="pb-6 border-b border-cyan-500/20">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-foreground">Password</h3>
                      <p className="text-sm text-muted-foreground">Change your password regularly</p>
                    </div>
                    <button className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/50 rounded-lg text-cyan-400 transition-colors text-sm">
                      Change Password
                    </button>
                  </div>
                </div>

                {/* Two-Factor Authentication */}
                <div className="pb-6 border-b border-cyan-500/20">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-foreground">Two-Factor Authentication</h3>
                      <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
                    </div>
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/50">Enabled</Badge>
                  </div>
                </div>

                {/* Login History */}
                <div>
                  <h3 className="font-semibold text-foreground mb-4">Recent Login Activity</h3>
                  <div className="space-y-3">
                    <div className="p-4 bg-background rounded-lg border border-cyan-500/20">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-foreground">Chrome on MacOS</span>
                        <span className="text-xs text-green-400">Active now</span>
                      </div>
                      <p className="text-xs text-muted-foreground">IP: 192.168.1.100 • April 28, 2026 at 08:00</p>
                    </div>
                    <div className="p-4 bg-background rounded-lg border border-cyan-500/20">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-foreground">Safari on iPad</span>
                        <span className="text-xs text-muted-foreground">2 days ago</span>
                      </div>
                      <p className="text-xs text-muted-foreground">IP: 192.168.1.101 • April 27, 2026 at 14:30</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* API Keys Tab */}
        {activeTab === 'api' && (
          <div className="space-y-6">
            <Card className="bg-card/50 border-cyan-500/20 p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  <Key className="w-6 h-6 text-cyan-400" />
                  API Keys
                </h2>
                <button
                  onClick={() => setShowNewKeyForm(!showNewKeyForm)}
                  className="flex items-center gap-2 px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/50 rounded-lg text-cyan-400 transition-colors text-sm"
                >
                  <Plus className="w-4 h-4" />
                  New Key
                </button>
              </div>

              {/* New Key Form */}
              {showNewKeyForm && (
                <div className="mb-6 p-4 bg-background rounded-lg border border-cyan-500/20">
                  <label className="text-sm text-muted-foreground block mb-2">Key Name</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g., Production API Key"
                      value={newKeyName}
                      onChange={(e) => setNewKeyName(e.target.value)}
                      className="flex-1 px-4 py-2 bg-card border border-cyan-500/20 rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-cyan-500/50"
                    />
                    <button
                      onClick={handleCreateKey}
                      className="px-4 py-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/50 rounded-lg text-green-400 transition-colors text-sm"
                    >
                      Create
                    </button>
                  </div>
                </div>
              )}

              {/* API Keys List */}
              <div className="space-y-3">
                {apiKeys.map((key) => (
                  <div key={key.id} className="p-4 bg-background rounded-lg border border-cyan-500/20 hover:border-cyan-500/50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3 flex-1">
                        <Key className="w-5 h-5 text-cyan-400" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground">{key.name}</h3>
                          <p className="text-xs text-muted-foreground">sk_live_••••••••••••••••</p>
                        </div>
                      </div>
                      <Badge className={key.active ? 'bg-green-500/20 text-green-400 border-green-500/50' : 'bg-gray-500/20 text-gray-400 border-gray-500/50'}>
                        {key.active ? 'Active' : 'Revoked'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                      <span>Created: {key.created}</span>
                      <span>Last used: {key.lastUsed}</span>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded text-cyan-400 transition-colors text-xs">
                        <Copy className="w-3 h-3" />
                        Copy
                      </button>
                      <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded text-red-400 transition-colors text-xs">
                        <Trash2 className="w-3 h-3" />
                        Revoke
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Sessions Tab */}
        {activeTab === 'sessions' && (
          <div className="space-y-6">
            <Card className="bg-card/50 border-cyan-500/20 p-8">
              <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
                <Clock className="w-6 h-6 text-cyan-400" />
                Active Sessions
              </h2>

              <div className="space-y-3">
                {sessions.map((session) => (
                  <div key={session.id} className="p-4 bg-background rounded-lg border border-cyan-500/20">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${session.current ? 'bg-green-400' : 'bg-gray-400'}`} />
                        <div>
                          <h3 className="font-semibold text-foreground">{session.device}</h3>
                          <p className="text-xs text-muted-foreground">IP: {session.ip}</p>
                        </div>
                      </div>
                      {session.current && <Badge className="bg-green-500/20 text-green-400 border-green-500/50 text-xs">Current</Badge>}
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Created: {session.created}</span>
                      <span>Last active: {session.lastActive}</span>
                    </div>
                    {!session.current && (
                      <button className="mt-3 w-full px-3 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded text-red-400 transition-colors text-xs font-medium">
                        Sign Out
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
