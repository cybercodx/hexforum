import { AppLayout } from '@/components/layout/AppLayout';
import { MOCK_THREADS, MOCK_POSTS, MOCK_USERS } from '@shared/mock-data';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { ThumbsUp, ThumbsDown, MessageSquare, Code, Eye, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
export function ThreadPage() {
  const { id } = useParams();
  // In a real app, you would fetch this data
  const thread = MOCK_THREADS.find(t => t.id === id);
  const posts = MOCK_POSTS.filter(p => p.threadId === id);
  if (!thread) {
    return (
      <AppLayout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8 md:py-10 lg:py-12 text-center">
            <h1 className="text-2xl font-bold">Thread not found</h1>
          </div>
        </div>
      </AppLayout>
    );
  }
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <header className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{thread.title}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
              <span>Started by {thread.author.name}</span>
              <span>{format(new Date(thread.createdTs), 'MMM d, yyyy')}</span>
              <div className="flex gap-2">
                {thread.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
              </div>
            </div>
          </header>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-9 space-y-6">
              {/* Original Post */}
              <Card>
                <CardHeader className="flex flex-row items-start gap-4 p-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={thread.author.avatarUrl} />
                    <AvatarFallback>{thread.author.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{thread.author.name}</p>
                        <p className="text-xs text-muted-foreground">{thread.author.title}</p>
                      </div>
                      <p className="text-xs text-muted-foreground">{format(new Date(thread.createdTs), 'PPpp')}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0 prose dark:prose-invert max-w-none">
                  {thread.body}
                </CardContent>
              </Card>
              {/* Replies */}
              {posts.map(post => (
                <Card key={post.id}>
                  <CardHeader className="flex flex-row items-start gap-4 p-4">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={post.author.avatarUrl} />
                      <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{post.author.name}</p>
                          <p className="text-xs text-muted-foreground">{post.author.title}</p>
                        </div>
                        <p className="text-xs text-muted-foreground">{format(new Date(post.createdTs), 'PPpp')}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 prose dark:prose-invert max-w-none">
                    {post.body}
                  </CardContent>
                </Card>
              ))}
              {/* Composer */}
              <Card>
                <CardHeader>
                  <h3 className="text-lg font-semibold">Post a reply</h3>
                </CardHeader>
                <CardContent>
                  <Textarea placeholder="Type your reply here..." rows={5} />
                  <div className="mt-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon"><Code className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                    </div>
                    <Button>Submit Reply</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
            {/* Sidebar */}
            <aside className="lg:col-span-3 space-y-6">
              <Card>
                <CardHeader>
                  <h3 className="text-lg font-semibold">AI Summary</h3>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  This is a mock AI summary. The discussion covers advanced techniques for bypassing modern security mitigations...
                </CardContent>
              </Card>
            </aside>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}