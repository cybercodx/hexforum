import { Link } from 'react-router-dom';
import { MessageSquare, Eye, Thumbtack, Lock, ArrowRight } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Thread } from '@shared/types';
import { cn } from '@/lib/utils';
interface ThreadCardProps {
  thread: Thread;
}
export function ThreadCard({ thread }: ThreadCardProps) {
  return (
    <Card className="hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <CardTitle className="text-lg font-semibold leading-snug">
            <Link to={`/threads/${thread.id}`} className="hover:underline">
              {thread.title}
            </Link>
          </CardTitle>
          <div className="flex items-center gap-2 text-muted-foreground">
            {thread.pinned && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Thumbtack className="h-4 w-4 text-orange-500" />
                  </TooltipTrigger>
                  <TooltipContent>Pinned</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            {thread.locked && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Lock className="h-4 w-4" />
                  </TooltipTrigger>
                  <TooltipContent>Locked</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Avatar className="h-6 w-6">
            <AvatarImage src={thread.author.avatarUrl} alt={thread.author.name} />
            <AvatarFallback>{thread.author.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <span>{thread.author.name}</span>
          <span>•</span>
          <span>{formatDistanceToNow(new Date(thread.createdTs), { addSuffix: true })}</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {thread.tags.map(tag => (
            <Badge key={tag} variant="secondary">{tag}</Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center text-sm text-muted-foreground">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <MessageSquare className="h-4 w-4" />
            <span>{thread.replyCount}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Eye className="h-4 w-4" />
            <span>{thread.viewCount.toLocaleString()}</span>
          </div>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link to={`/threads/${thread.id}`}>
            View <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}