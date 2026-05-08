import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Send, MessageSquare, Lock, Search, Smile, Bell } from 'lucide-react';

export default function Community() {
  const [selectedChannel, setSelectedChannel] = useState('general');
  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [notifications, setNotifications] = useState(true);

  const channels = [
    { id: 'general', name: 'General', unread: 0, role: 'user' },
    { id: 'missions', name: 'Missions', unread: 3, role: 'user' },
    { id: 'research', name: 'Research', unread: 1, role: 'moderator' },
    { id: 'admin', name: 'Admin Only', unread: 0, role: 'admin' },
  ];

  const onlineUsers = [
    { id: 1, name: 'Reid Wiseman', role: 'Commander', status: 'online', color: 'from-cyan-500 to-purple-600' },
    { id: 2, name: 'Dr. Sarah Chen', role: 'Mission Control', status: 'online', color: 'from-green-500 to-cyan-600' },
    { id: 3, name: 'James Rodriguez', role: 'Flight Director', status: 'away', color: 'from-yellow-500 to-orange-600' },
    { id: 4, name: 'Maria Kowalski', role: 'Scientist', status: 'online', color: 'from-purple-500 to-pink-600' },
    { id: 5, name: 'Alex Thompson', role: 'Engineer', status: 'offline', color: 'from-blue-500 to-indigo-600' },
  ];

  const allMessages = [
    { id: 1, author: 'Reid Wiseman', role: 'Commander', timestamp: '14:32', text: 'All systems green for LOI burn. Ready to proceed. 🚀', avatar: 'RW', color: 'from-cyan-500 to-purple-600', channel: 'general' },
    { id: 2, author: 'Dr. Sarah Chen', role: 'Mission Control', timestamp: '14:33', text: 'Confirmed. Trajectory looks nominal. Proceeding with countdown. ✅', avatar: 'SC', color: 'from-green-500 to-cyan-600', channel: 'general' },
    { id: 3, author: 'Reid Wiseman', role: 'Commander', timestamp: '14:35', text: 'T-10 minutes to burn. Crew is prepared. 👨‍🚀', avatar: 'RW', color: 'from-cyan-500 to-purple-600', channel: 'general' },
    { id: 4, author: 'James Rodriguez', role: 'Flight Director', timestamp: '14:40', text: 'Go for LOI. All stations report ready. 📡', avatar: 'JR', color: 'from-yellow-500 to-orange-600', channel: 'general' },
    { id: 5, author: 'Maria Kowalski', role: 'Scientist', timestamp: '15:02', text: 'Lunar orbit insertion successful! Data looks excellent. 🌙', avatar: 'MK', color: 'from-purple-500 to-pink-600', channel: 'missions' },
    { id: 6, author: 'Alex Thompson', role: 'Engineer', timestamp: '15:05', text: 'All telemetry systems nominal. No anomalies detected. ⚙️', avatar: 'AT', color: 'from-blue-500 to-indigo-600', channel: 'missions' },
  ];

  const emojis = ['🚀', '✅', '👨‍🚀', '📡', '🌙', '⚙️', '🎯', '💡', '🔬', '📊', '⭐', '🛰️'];

  const currentChannel = channels.find(c => c.id === selectedChannel);
  const canAccessChannel = (userRole: string) => {
    if (selectedChannel === 'admin') return userRole === 'admin';
    if (selectedChannel === 'research') return userRole === 'moderator' || userRole === 'admin';
    return true;
  };

  // Filter messages by channel and search term
  const filteredMessages = useMemo(() => {
    return allMessages.filter(msg => {
      const channelMatch = msg.channel === selectedChannel;
      const searchMatch = msg.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         msg.author.toLowerCase().includes(searchTerm.toLowerCase());
      return channelMatch && searchMatch;
    });
  }, [selectedChannel, searchTerm]);

  const handleAddEmoji = (emoji: string) => {
    setMessageText(messageText + emoji);
    setShowEmojiPicker(false);
  };

  const handleSendMessage = () => {
    if (messageText.trim()) {
      setMessageText('');
      // Message would be sent to server here
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-background via-card/20 to-background p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold neon-text mb-2 flex items-center gap-3">
              <Users className="w-8 h-8" />
              Community Hub
            </h1>
            <p className="text-muted-foreground">Real-time collaboration and communication</p>
          </div>
          <button
            onClick={() => setNotifications(!notifications)}
            className={`p-3 rounded-lg border transition-all ${
              notifications
                ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400'
                : 'bg-card border-cyan-500/20 text-muted-foreground'
            }`}
          >
            <Bell className="w-5 h-5" />
          </button>
        </div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[600px]">
          {/* Channels Sidebar */}
          <Card className="bg-card/50 border-cyan-500/20 p-4 flex flex-col">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-cyan-400" />
              Channels
            </h2>
            <div className="space-y-2 flex-1 overflow-y-auto">
              {channels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => setSelectedChannel(channel.id)}
                  disabled={!canAccessChannel(channel.role)}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-all flex items-center justify-between ${
                    selectedChannel === channel.id
                      ? 'bg-cyan-500/20 border border-cyan-500/50 text-cyan-400'
                      : 'hover:bg-accent/10 text-muted-foreground hover:text-foreground'
                  } ${!canAccessChannel(channel.role) ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{channel.name}</span>
                    {channel.role !== 'user' && <Lock className="w-3 h-3" />}
                  </div>
                  {channel.unread > 0 && (
                    <Badge variant="destructive" className="text-xs">{channel.unread}</Badge>
                  )}
                </button>
              ))}
            </div>
          </Card>

          {/* Chat Area */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {/* Messages */}
            <Card className="bg-card/50 border-cyan-500/20 p-6 flex-1 flex flex-col overflow-hidden">
              <div className="mb-4 pb-4 border-b border-cyan-500/20">
                <h2 className="text-lg font-bold text-foreground">#{currentChannel?.name}</h2>
                <p className="text-xs text-muted-foreground">Real-time mission updates</p>
              </div>

              {/* Search */}
              <div className="mb-4 relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search messages..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-background border border-cyan-500/20 rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                />
              </div>

              {/* Messages List */}
              <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                {filteredMessages.length > 0 ? (
                  filteredMessages.map((msg) => (
                    <div key={msg.id} className="flex gap-3 group">
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${msg.color} flex items-center justify-center font-semibold text-sm text-white flex-shrink-0`}>
                        {msg.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-sm text-foreground">{msg.author}</p>
                          <Badge variant="outline" className="text-xs">{msg.role}</Badge>
                          <span className="text-xs text-muted-foreground">{msg.timestamp}</span>
                        </div>
                        <p className="text-sm text-foreground break-words">{msg.text}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p>No messages found</p>
                  </div>
                )}
              </div>

              {/* Message Input */}
              <div className="space-y-2">
                {/* Emoji Picker */}
                {showEmojiPicker && (
                  <div className="grid grid-cols-6 gap-2 p-3 bg-background rounded-lg border border-cyan-500/20">
                    {emojis.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => handleAddEmoji(emoji)}
                        className="text-2xl hover:scale-125 transition-transform"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    className="flex-1 px-4 py-2 bg-background border border-cyan-500/20 rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-cyan-500/50 transition-colors text-sm"
                  />
                  <button
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    className="px-3 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/50 rounded-lg text-cyan-400 transition-colors flex items-center gap-2"
                  >
                    <Smile className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleSendMessage}
                    className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/50 rounded-lg text-cyan-400 transition-colors flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          </div>

          {/* Online Users */}
          <Card className="bg-card/50 border-cyan-500/20 p-4 flex flex-col">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-cyan-400" />
              Online ({onlineUsers.filter(u => u.status === 'online').length})
            </h2>
            <div className="space-y-3 flex-1 overflow-y-auto">
              {onlineUsers.map((user) => (
                <div key={user.id} className="p-3 rounded-lg hover:bg-accent/10 transition-colors cursor-pointer">
                  <div className="flex items-start gap-2 mb-2">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${user.color} flex items-center justify-center font-semibold text-xs text-white flex-shrink-0`}>
                      {user.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      user.status === 'online' ? 'bg-green-400' :
                      user.status === 'away' ? 'bg-yellow-400' :
                      'bg-gray-400'
                    }`} />
                    <span className="text-xs text-muted-foreground capitalize">{user.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Features Info */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
          <Card className="bg-card/50 border-cyan-500/20 p-4">
            <h3 className="font-semibold text-foreground mb-2">Role-Based Access</h3>
            <p className="text-sm text-muted-foreground">Channels restricted by clearance level. Admin channels require elevated permissions.</p>
          </Card>
          <Card className="bg-card/50 border-cyan-500/20 p-4">
            <h3 className="font-semibold text-foreground mb-2">Real-Time Presence</h3>
            <p className="text-sm text-muted-foreground">See who's online, away, or offline. Status updates automatically.</p>
          </Card>
          <Card className="bg-card/50 border-cyan-500/20 p-4">
            <h3 className="font-semibold text-foreground mb-2">Message Search</h3>
            <p className="text-sm text-muted-foreground">Search messages by content or author. Find important discussions instantly.</p>
          </Card>
          <Card className="bg-card/50 border-cyan-500/20 p-4">
            <h3 className="font-semibold text-foreground mb-2">Emoji Support</h3>
            <p className="text-sm text-muted-foreground">Express yourself with emoji reactions and formatted messages.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
