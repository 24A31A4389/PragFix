import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { IssueType, IssueSeverity, IssueStatus, issueTypeConfig, severityConfig, statusConfig } from '@/types';

interface AnalyticsChartsProps {
  byStatus: Record<IssueStatus, number>;
  bySeverity: Record<IssueSeverity, number>;
  byIssueType: Record<IssueType, number>;
  byLocation: { location: string; count: number }[];
}

const STATUS_COLORS: Record<IssueStatus, string> = {
  submitted: '#3b82f6',
  assigned: '#a855f7',
  in_progress: '#f59e0b',
  fixed: '#22c55e',
};

const SEVERITY_COLORS: Record<IssueSeverity, string> = {
  low: '#22c55e',
  medium: '#eab308',
  high: '#f97316',
  critical: '#ef4444',
};

const TYPE_COLORS: Record<IssueType, string> = {
  equipment: '#3b82f6',
  wastage: '#eab308',
  leak: '#06b6d4',
  hygiene: '#a855f7',
  furniture: '#d97706',
  security: '#ef4444',
};

export function AnalyticsCharts({ byStatus, bySeverity, byIssueType, byLocation }: AnalyticsChartsProps) {
  const statusData = Object.entries(byStatus).map(([key, value]) => ({
    name: statusConfig[key as IssueStatus].label,
    value,
    color: STATUS_COLORS[key as IssueStatus],
  })).filter(d => d.value > 0);

  const severityData = Object.entries(bySeverity).map(([key, value]) => ({
    name: severityConfig[key as IssueSeverity].label,
    value,
    color: SEVERITY_COLORS[key as IssueSeverity],
  })).filter(d => d.value > 0);

  const typeData = Object.entries(byIssueType).map(([key, value]) => ({
    name: issueTypeConfig[key as IssueType].label,
    value,
    color: TYPE_COLORS[key as IssueType],
  })).filter(d => d.value > 0);

  const locationData = byLocation.slice(0, 5).map(loc => ({
    name: loc.location.length > 15 ? loc.location.substring(0, 15) + '...' : loc.location,
    issues: loc.count,
  }));

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload?: { color?: string } }> }) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-card px-3 py-2 shadow-lg">
          <p className="text-sm font-medium">{payload[0].name}: {payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Status Distribution Pie Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Issues by Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Severity Distribution Pie Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Issues by Severity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Issue Types Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Issues by Type</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={typeData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis type="number" className="text-xs" />
                <YAxis type="category" dataKey="name" width={80} className="text-xs" />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {typeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Top Locations Bar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top Problem Locations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            {locationData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={locationData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="name" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="issues" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                No location data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
