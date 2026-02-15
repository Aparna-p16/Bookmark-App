'use client';

import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, ExternalLink, Star, Edit2, StickyNote } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Bookmark } from '@/types/bookmark';

interface BookmarkProps {
    bookmark: Bookmark;
    onDelete: (id: string) => void;
    onToggleFavorite: (id: string, isFavorite: boolean) => void;
    onEdit: (bookmark: Bookmark) => void;
}

export function BookmarkCard({ bookmark, onDelete, onToggleFavorite, onEdit }: BookmarkProps) {
    // Extract domain for favicon
    const getDomain = (url: string) => {
        try {
            return new URL(url).hostname;
        } catch {
            return 'google.com';
        }
    };

    const domain = getDomain(bookmark.url);
    const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            whileHover={{ y: -4 }}
        >
            <Card className="glass-card h-full flex flex-col justify-between overflow-hidden group border-white/10 dark:border-white/5 hover:border-primary/20 dark:hover:border-primary/20">
                <CardContent className="p-5 flex flex-col gap-3">
                    {/* Header with favicon and favorite */}
                    <div className="flex items-start gap-3">
                        <div className="relative shrink-0 overflow-hidden rounded-xl h-12 w-12 bg-white/50 dark:bg-black/20 p-2 flex items-center justify-center ring-1 ring-inset ring-black/5 dark:ring-white/10">
                            <img
                                src={faviconUrl}
                                alt={`${bookmark.title} favicon`}
                                className="h-8 w-8 object-contain"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://www.google.com/s2/favicons?domain=google.com&sz=64`;
                                }}
                            />
                        </div>
                        <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-lg truncate leading-tight mb-1" title={bookmark.title}>
                                {bookmark.title}
                            </h3>
                            <p className="text-sm text-muted-foreground truncate hover:text-primary transition-colors">
                                <a href={bookmark.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
                                    {domain}
                                    <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </a>
                            </p>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onToggleFavorite(bookmark.id, !bookmark.is_favorite)}
                            className="h-8 w-8 shrink-0"
                        >
                            <Star className={`h-4 w-4 ${bookmark.is_favorite ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'}`} />
                        </Button>
                    </div>

                    {/* Tags */}
                    {bookmark.tags && bookmark.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {bookmark.tags.map(tag => (
                                <Badge
                                    key={tag.id}
                                    variant="secondary"
                                    className="text-xs"
                                    style={{ backgroundColor: tag.color + '20', color: tag.color, borderColor: tag.color + '40' }}
                                >
                                    {tag.name}
                                </Badge>
                            ))}
                        </div>
                    )}

                    {/* Notes Preview */}
                    {bookmark.notes && (
                        <div className="flex items-start gap-2 text-sm text-muted-foreground bg-muted/30 dark:bg-muted/10 rounded-lg p-2">
                            <StickyNote className="h-4 w-4 shrink-0 mt-0.5" />
                            <p className="line-clamp-2 text-xs">{bookmark.notes}</p>
                        </div>
                    )}
                </CardContent>

                <CardFooter className="p-3 bg-muted/30 dark:bg-muted/10 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(bookmark)}
                        className="h-8 px-3 rounded-lg"
                    >
                        <Edit2 className="h-4 w-4 mr-2" />
                        Edit
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(bookmark.id)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 px-3 rounded-lg"
                    >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                    </Button>
                </CardFooter>
            </Card>
        </motion.div>
    );
}
