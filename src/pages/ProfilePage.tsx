import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AppLayout } from '@/components/layout/AppLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { ThreadCard } from '@/components/forum/ThreadCard';
import { api } from '@/lib/api-client';
import type { User, Thread } from '@shared/types';
import { Star, ShieldCheck, MessageSquare, Eye } from 'lucide-react';
export function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ['user', id],
    queryFn: () => api(`/api/users/${id}`),
    enabled: !!id,
  });
  const { data: threadsData, isLoading: threadsLoading } = useQuery<{ items: Thread[] }>({
    queryKey: ['user-threads', id],
    // This endpoint doesn't exist yet, so we'll filter mock data client-side for now.
    queryFn: async () => {
        const allThreads = await api<{ items: Thread[] }>('/api/threads');
        return { items: allThreads.items.filter(t => t.author.id === id) };
    },
    enabled: !!id,
  });
  if (userLoading) {
    return <AppLayout><ProfileSkeleton /></AppLayout>;
  }
  if (!user) {
    return <AppLayout><div className="text-center py-20">User not found.</div></AppLayout>;
  }
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <Card className="mb-8">
            <CardContent className="p-6 flex flex-col sm:flex-row items-center gap-6">
              <Avatar className="h-24 w-24 border-4 border-primary">
                <AvatarImage src={user.avatarUrl} alt={user.name} />
                <AvatarFallback className="text-3xl">{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-3xl font-bold">{user.name}</h1>
                <p className="text-muted-foreground">{user.title}</p>
                <div className="mt-2 flex flex-wrap justify-center sm:justify-start gap-2">
                  {user.badges?.map(badge => <Badge key={badge} variant={badge === 'Moderator' ? 'destructive' : 'secondary'}>{badge}</Badge>)}
                </div>
              </div>
              <div className="w-full sm:w-auto flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 font-semibold text-lg">
                  <Star className="h-5 w-5 text-yellow-400" />
                  <span>{user.reputation || 0} Reputation</span>
                </div>
                <Progress value={((user.reputation || 0) % 1000) / 10} className="w-40" />
              </div>
            </CardContent>
          </Card>
          <Tabs defaultValue="threads">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="threads">Threads</TabsTrigger>
              <TabsTrigger value="posts">Posts</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
            </TabsList>
            <TabsContent value="threads" className="mt-6">
              {threadsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Skeleton className="h-48" /> <Skeleton className="h-48" />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {threadsData?.items.map(thread => <ThreadCard key={thread.id} thread={thread} />)}
                </div>
              )}
            </TabsContent>
            <TabsContent value="posts" className="mt-6 text-center text-muted-foreground py-12">
              <p>Post history coming soon.</p>
            </TabsContent>
            <TabsContent value="activity" className="mt-6 text-center text-muted-foreground py-12">
              <p>Activity feed coming soon.</p>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}
function ProfileSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="py-8 md:py-10 lg:py-12">
        <Card className="mb-8">
          <CardContent className="p-6 flex flex-col sm:flex-row items-center gap-6">
            <Skeleton className="h-24 w-24 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-5 w-32" />
            </div>
            <div className="w-full sm:w-auto space-y-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-2 w-40" />
            </div>
          </CardContent>
        </Card>
        <Skeleton className="h-10 w-full" />
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-48" />
          <Skeleton className="h-48" />
        </div>
      </div>
    </div>
  );
}