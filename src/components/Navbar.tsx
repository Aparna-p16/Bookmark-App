'use client';

import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, Bookmark } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';

export function Navbar() {
    const { user, signOut } = useAuth();

    return (
        <header className="sticky top-0 z-50 w-full glass">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="bg-primary/10 p-2 rounded-xl">
                        <Bookmark className="h-5 w-5 text-primary" />
                    </div>
                    <span className="font-bold text-lg tracking-tight">Bookmarks</span>
                </div>

                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" className="rounded-full">
                        {/* Theme Toggle placeholder */}
                        <span className="sr-only">Toggle theme</span>
                    </Button>

                    {user && (
                        <div className="flex items-center gap-4">
                            <Avatar className="h-8 w-8 ring-2 ring-background border">
                                <AvatarImage src={user.user_metadata.avatar_url} />
                                <AvatarFallback>{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={signOut}
                                className="text-muted-foreground hover:text-foreground"
                            >
                                <LogOut className="h-5 w-5" />
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
