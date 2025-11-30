import { useQuery } from '@tanstack/react-query';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { api } from '@/lib/api-client';
import type { ModerationFlag, AnalyticsEvent } from '@shared/types';
import { format, subDays } from 'date-fns';
import { Shield, Activity, Users } from 'lucide-react';
const processAnalyticsData = (events: AnalyticsEvent[] = []) => {
  const dailyData: { [key: string]: { date: string; views: number; posts: number } } = {};
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const date = format(subDays(today, i), 'MMM d');
    dailyData[date] = { date, views: 0, posts: 0 };
  }
  events.forEach(event => {
    const date = format(new Date(event.timestamp), 'MMM d');
    if (dailyData[date]) {
      if (event.type === 'view') dailyData[date].views++;
      if (event.type === 'post') dailyData[date].posts++;
    }
  });
  return Object.values(dailyData);
};
export function AdminDashboardPage() {
  const { data: modData } = useQuery<{ flags: ModerationFlag[] }>({
    queryKey: ['modQueue'],
    queryFn: () => api('/api/moderation/queue'),
  });
  const { data: analyticsData } = useQuery<{ events: AnalyticsEvent[] }>({
    queryKey: ['analyticsSummary'],
    queryFn: () => api('/api/analytics/summary'),
  });
  const chartData = processAnalyticsData(analyticsData?.events);
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12 space-y-8">
          <header>
            <h1 className="text-4xl font-bold tracking-tight">Admin Dashboard</h1>
            <p className="text-muted-foreground">System overview and moderation tools.</p>
          </header>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Pending Flags</CardTitle><Shield className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{modData?.flags.filter(f => f.status === 'pending').length || 0}</div></CardContent></Card>
            <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Total Events (24h)</CardTitle><Activity className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">{analyticsData?.events.length || 0}</div></CardContent></Card>
            <Card><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Active Users</CardTitle><Users className="h-4 w-4 text-muted-foreground" /></CardHeader><CardContent><div className="text-2xl font-bold">4</div><p className="text-xs text-muted-foreground">(Mock Data)</p></CardContent></Card>
          </div>
          <Card>
            <CardHeader><CardTitle>Engagement Overview (Last 7 Days)</CardTitle></CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="views" stroke="#8884d8" />
                  <Line type="monotone" dataKey="posts" stroke="#82ca9d" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Moderation Queue</CardTitle>
              <CardDescription>Review and act on flagged content.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Post ID</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {modData?.flags.map(flag => (
                    <TableRow key={flag.id}>
                      <TableCell className="font-mono">{flag.postId.substring(0, 8)}...</TableCell>
                      <TableCell>{flag.reason}</TableCell>
                      <TableCell><Badge variant={flag.status === 'pending' ? 'destructive' : 'secondary'}>{flag.status}</Badge></TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button variant="outline" size="sm">View Post</Button>
                        <Button size="sm">Resolve</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}