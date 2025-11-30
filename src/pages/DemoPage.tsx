import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { MOCK_BOARDS } from '@shared/mock-data';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';
export function DemoPage() {
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <header className="mb-8">
            <h1 className="text-4xl font-bold tracking-tight">Boards</h1>
            <p className="mt-2 text-muted-foreground">
              Browse through the categories to find topics that interest you.
            </p>
          </header>
          <div className="space-y-6">
            {MOCK_BOARDS.map((board) => (
              <Card key={board.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-6">
                    <CardTitle className="text-xl">
                      <Link to={`/boards/${board.id}`} className="hover:underline">{board.name}</Link>
                    </CardTitle>
                    <CardDescription className="mt-1">{board.description}</CardDescription>
                  </div>
                  <div className="md:col-span-2 text-sm text-center">
                    <div>{board.threadCount}</div>
                    <div className="text-muted-foreground">Threads</div>
                  </div>
                  <div className="md:col-span-4 text-sm">
                    {board.latestPost ? (
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={board.latestPost.author.avatarUrl} />
                          <AvatarFallback>{board.latestPost.author.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <Link to={`/threads/${board.latestPost.threadId}`} className="font-semibold hover:underline block truncate">
                            {board.latestPost.threadTitle}
                          </Link>
                          <div className="text-muted-foreground">
                            by {board.latestPost.author.name} • {formatDistanceToNow(new Date(board.latestPost.timestamp), { addSuffix: true })}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-muted-foreground text-center">No posts yet</div>
                    )}
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}