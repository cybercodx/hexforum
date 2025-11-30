import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AppLayout } from '@/components/layout/AppLayout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ThreadCard } from '@/components/forum/ThreadCard';
import { Skeleton } from '@/components/ui/skeleton';
import { api } from '@/lib/api-client';
import type { Thread } from '@shared/types';
import { Search as SearchIcon, SlidersHorizontal } from 'lucide-react';
export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [inputValue, setInputValue] = useState(searchParams.get('q') || '');
  useEffect(() => {
    const handler = setTimeout(() => {
      if (inputValue.trim()) {
        setQuery(inputValue.trim());
        setSearchParams({ q: inputValue.trim() });
      }
    }, 500); // Debounce
    return () => clearTimeout(handler);
  }, [inputValue, setSearchParams]);
  const { data, isLoading, isError } = useQuery<{ results: Thread[] }>({
    queryKey: ['search', query],
    queryFn: () => api(`/api/search?q=${encodeURIComponent(query)}`),
    enabled: !!query,
  });
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <header className="mb-8">
            <h1 className="text-4xl font-bold tracking-tight">Search</h1>
            <div className="mt-4 relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search for threads, topics, or keywords..."
                className="pl-10 text-lg h-12"
              />
            </div>
          </header>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <aside className="md:col-span-3">
              <div className="sticky top-24 space-y-6">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  Filters
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Board</label>
                    <Select>
                      <SelectTrigger><SelectValue placeholder="All Boards" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="b1">Exploit Development</SelectItem>
                        <SelectItem value="b2">Reverse Engineering</SelectItem>
                        <SelectItem value="b3">Red Teaming & C2</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Sort by</label>
                    <Select>
                      <SelectTrigger><SelectValue placeholder="Relevance" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="relevance">Relevance</SelectItem>
                        <SelectItem value="newest">Newest</SelectItem>
                        <SelectItem value="most_replies">Most Replies</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </aside>
            <main className="md:col-span-9">
              {isLoading && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="space-y-4 p-4 border rounded-lg">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <div className="flex gap-2"><Skeleton className="h-5 w-16" /><Skeleton className="h-5 w-20" /></div>
                      <div className="flex justify-between"><Skeleton className="h-4 w-1/4" /><Skeleton className="h-8 w-24" /></div>
                    </div>
                  ))}
                </div>
              )}
              {isError && <p className="text-destructive">Failed to fetch search results.</p>}
              {!isLoading && !isError && (
                data?.results.length ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {data.results.map(thread => <ThreadCard key={thread.id} thread={thread} />)}
                  </div>
                ) : (
                  query && <p>No results found for "{query}".</p>
                )
              )}
            </main>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}