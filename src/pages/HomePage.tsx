import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ThreadCard } from '@/components/forum/ThreadCard';
import { MOCK_BOARDS, MOCK_THREADS } from '@shared/mock-data';
import { ArrowRight, Rss } from 'lucide-react';
import { Link } from 'react-router-dom';
export function HomePage() {
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          {/* Hero Section */}
          <section className="text-center animate-fade-in">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-orange-700">
              HexForum
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              A visually exceptional Cloudflare-edge forum for hackers, pentesters and developers — performant, secure, and AI-augmented.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button size="lg">Explore Boards</Button>
              <Button size="lg" variant="outline">Create Thread</Button>
            </div>
          </section>
          {/* Featured Boards Section */}
          <section className="mt-16 md:mt-24">
            <h2 className="text-3xl font-semibold tracking-tight">Featured Boards</h2>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {MOCK_BOARDS.map((board) => (
                <Card key={board.id} className="hover:border-primary transition-colors">
                  <CardHeader>
                    <CardTitle>{board.name}</CardTitle>
                    <CardDescription>{board.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </section>
          {/* Latest Threads Section */}
          <section className="mt-16 md:mt-24">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-semibold tracking-tight">Latest Threads</h2>
              <Button variant="ghost" asChild>
                <Link to="/threads">
                  View All <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {MOCK_THREADS.slice(0, 4).map((thread) => (
                <ThreadCard key={thread.id} thread={thread} />
              ))}
            </div>
          </section>
        </div>
      </div>
      <footer className="border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-muted-foreground text-sm">
          Built with ❤️ at Cloudflare
        </div>
      </footer>
    </AppLayout>
  );
}