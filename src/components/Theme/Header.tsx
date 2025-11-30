import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame, Search, PlusCircle, Menu, User as UserIcon, Settings, Shield, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { ThemeToggle } from '@/components/ThemeToggle';
export function Header() {
  const [searchValue, setSearchValue] = useState('');
  const navigate = useNavigate();
  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchValue.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchValue.trim())}`);
    }
  };
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
              <Flame className="h-7 w-7 text-orange-500" />
              <span className="text-xl font-bold">HexForum</span>
            </Link>
          </div>
          <div className="flex-1 flex justify-center px-4 lg:px-8">
            <div className="w-full max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search threads..."
                  className="pl-9"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyDown={handleSearch}
                />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2">
              <Button asChild>
                <Link to="/compose"><PlusCircle className="mr-2 h-4 w-4" /> Create Thread</Link>
              </Button>
              <UserMenu />
            </div>
            <ThemeToggle className="relative top-0 right-0" />
            <div className="md:hidden">
              <MobileMenu />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
function UserMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src="https://i.pravatar.cc/150?u=u1" alt="Cipher" />
            <AvatarFallback>C</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">Cipher</p>
            <p className="text-xs leading-none text-muted-foreground">
              cipher@hexforum.dev
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link to="/profile/u1"><UserIcon className="mr-2 h-4 w-4" />Profile</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/settings"><Settings className="mr-2 h-4 w-4" />Settings</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/admin"><Shield className="mr-2 h-4 w-4" />Admin</Link></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem><LogOut className="mr-2 h-4 w-4" />Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
function MobileMenu() {
    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                    <span className="sr-only">Toggle Menu</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full max-w-xs">
                <div className="flex flex-col h-full">
                    <div className="p-4 border-b">
                        <UserMenu />
                    </div>
                    <nav className="flex-1 p-4 space-y-2">
                        <Button variant="ghost" className="w-full justify-start" asChild><Link to="/">Home</Link></Button>
                        <Button variant="ghost" className="w-full justify-start" asChild><Link to="/boards">Boards</Link></Button>
                        <Button variant="ghost" className="w-full justify-start" asChild><Link to="/profile/u1">Profile</Link></Button>
                        <Button variant="ghost" className="w-full justify-start" asChild><Link to="/settings">Settings</Link></Button>
                        <Button variant="ghost" className="w-full justify-start" asChild><Link to="/admin">Admin</Link></Button>
                    </nav>
                    <div className="p-4 mt-auto">
                        <Button className="w-full" asChild>
                            <Link to="/compose"><PlusCircle className="mr-2 h-4 w-4" /> Create Thread</Link>
                        </Button>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}