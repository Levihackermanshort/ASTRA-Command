import { Card } from '@/components/ui/card';

export function MissionCardSkeleton() {
  return (
    <Card className="bg-card/50 border-cyan-500/20 p-4 animate-pulse">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-6 w-32 bg-gray-700 rounded" />
          <div className="h-5 w-16 bg-gray-700 rounded-full" />
        </div>
        <div className="h-4 w-full bg-gray-700 rounded" />
        <div className="h-4 w-3/4 bg-gray-700 rounded" />
        <div className="flex gap-2">
          <div className="h-3 w-12 bg-gray-700 rounded-full" />
          <div className="h-3 w-12 bg-gray-700 rounded-full" />
        </div>
      </div>
    </Card>
  );
}

export function TelemetryPanelSkeleton() {
  return (
    <Card className="bg-card/50 border-cyan-500/20 p-4 animate-pulse">
      <div className="space-y-4">
        <div className="h-6 w-40 bg-gray-700 rounded" />
        <div className="space-y-2">
          <div className="h-32 w-full bg-gray-700 rounded" />
        </div>
        <div className="flex gap-2">
          <div className="h-3 w-16 bg-gray-700 rounded" />
          <div className="h-3 w-16 bg-gray-700 rounded" />
        </div>
      </div>
    </Card>
  );
}

export function ChatMessageSkeleton() {
  return (
    <div className="flex gap-3 animate-pulse">
      <div className="w-8 h-8 bg-gray-700 rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="flex gap-2">
          <div className="h-4 w-24 bg-gray-700 rounded" />
          <div className="h-4 w-16 bg-gray-700 rounded" />
        </div>
        <div className="h-4 w-full bg-gray-700 rounded" />
        <div className="h-4 w-3/4 bg-gray-700 rounded" />
      </div>
    </div>
  );
}

export function ResearchDocumentSkeleton() {
  return (
    <Card className="bg-card/50 border-cyan-500/20 p-4 animate-pulse">
      <div className="space-y-3">
        <div className="h-5 w-3/4 bg-gray-700 rounded" />
        <div className="flex gap-2">
          <div className="h-3 w-20 bg-gray-700 rounded-full" />
          <div className="h-3 w-20 bg-gray-700 rounded-full" />
        </div>
        <div className="h-4 w-full bg-gray-700 rounded" />
        <div className="h-4 w-2/3 bg-gray-700 rounded" />
      </div>
    </Card>
  );
}

export function DashboardStatSkeleton() {
  return (
    <Card className="bg-card/50 border-cyan-500/20 p-6 animate-pulse">
      <div className="space-y-3">
        <div className="h-4 w-24 bg-gray-700 rounded" />
        <div className="h-8 w-16 bg-gray-700 rounded" />
        <div className="h-3 w-20 bg-gray-700 rounded" />
      </div>
    </Card>
  );
}

export function PersonnelCardSkeleton() {
  return (
    <div className="flex items-center gap-3 p-3 bg-card/50 rounded-lg border border-cyan-500/20 animate-pulse">
      <div className="w-10 h-10 bg-gray-700 rounded-full" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-24 bg-gray-700 rounded" />
        <div className="h-3 w-16 bg-gray-700 rounded" />
      </div>
      <div className="w-2 h-2 bg-gray-700 rounded-full" />
    </div>
  );
}

export function GroundStationSkeleton() {
  return (
    <div className="p-3 bg-card/50 rounded-lg border border-cyan-500/20 animate-pulse space-y-2">
      <div className="h-4 w-32 bg-gray-700 rounded" />
      <div className="h-3 w-24 bg-gray-700 rounded" />
      <div className="h-2 w-full bg-gray-700 rounded-full" />
    </div>
  );
}
