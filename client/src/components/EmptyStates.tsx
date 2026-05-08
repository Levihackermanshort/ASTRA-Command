import { Search, MessageSquare, FileText, Zap } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
}

function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="text-cyan-500/50 mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground text-center mb-6 max-w-sm">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="px-4 py-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/50 rounded-lg text-cyan-400 transition-colors text-sm"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

export function NoMissionsEmpty() {
  return (
    <EmptyState
      title="No Missions Found"
      description="Try adjusting your filters or search terms to find missions"
      icon={<Zap className="w-12 h-12" />}
    />
  );
}

export function NoTelemetryEmpty() {
  return (
    <EmptyState
      title="No Data Available"
      description="Telemetry data will appear here when missions are active"
      icon={<Zap className="w-12 h-12" />}
    />
  );
}

export function NoChatMessagesEmpty() {
  return (
    <EmptyState
      title="No Messages Yet"
      description="Start a conversation with your team members"
      icon={<MessageSquare className="w-12 h-12" />}
    />
  );
}

export function NoResearchEmpty() {
  return (
    <EmptyState
      title="No Documents Found"
      description="Try searching with different keywords or browse all categories"
      icon={<FileText className="w-12 h-12" />}
    />
  );
}

export function NoSearchResultsEmpty() {
  return (
    <EmptyState
      title="No Results"
      description="We couldn't find anything matching your search"
      icon={<Search className="w-12 h-12" />}
    />
  );
}
