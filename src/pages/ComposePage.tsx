import { AppLayout } from '@/components/layout/AppLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
export function ComposePage() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Thread created successfully!', {
      description: 'Your thread has been posted and is now live.',
    });
    // In a real app, you would navigate away or clear the form
  };
  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-10 lg:py-12">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSubmit}>
              <Card>
                <CardHeader>
                  <CardTitle>Create a new thread</CardTitle>
                  <CardDescription>Share your knowledge and ask questions to the community.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input id="title" placeholder="Enter a descriptive title" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tags">Tags</Label>
                    <Input id="tags" placeholder="e.g., linux, exploitation, c2 (comma-separated)" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="body">Body</Label>
                    <Textarea id="body" placeholder="Write your content here. Markdown is supported." rows={15} required />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="ml-auto">Post Thread</Button>
                </CardFooter>
              </Card>
            </form>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}