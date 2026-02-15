'use client';

import { useEffect, useState } from 'react';
import { BookmarkCard } from '@/components/BookmarkCard';
import { EditBookmarkModal } from '@/components/EditBookmarkModal';
import { supabase } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/components/AuthProvider';
import type { Bookmark, Tag, FilterState } from '@/types/bookmark';

interface BookmarkGridProps {
    filters: FilterState;
}

export function BookmarkGrid({ filters }: BookmarkGridProps) {
    const { user } = useAuth();
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
    const [initialLoading, setInitialLoading] = useState(true);
    const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);
    const [availableTags, setAvailableTags] = useState<Tag[]>([]);

    // Fetch bookmarks with tags
    useEffect(() => {
        if (!user) return;

        const fetchBookmarks = async () => {
            // Fetch bookmarks
            const { data: bookmarksData, error: bookmarksError } = await supabase
                .from('bookmarks')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (bookmarksError) {
                console.error('Error fetching bookmarks:', bookmarksError);
                setInitialLoading(false);
                return;
            }

            // Fetch tags for each bookmark
            const bookmarksWithTags = await Promise.all(
                (bookmarksData || []).map(async (bookmark) => {
                    const { data: tagData } = await supabase
                        .from('bookmark_tags')
                        .select('tag_id, tags(id, name, color)')
                        .eq('bookmark_id', bookmark.id);

                    const tags = tagData?.map((t: any) => t.tags).filter(Boolean) || [];
                    return { ...bookmark, tags } as Bookmark;
                })
            );

            setBookmarks(bookmarksWithTags);
            setInitialLoading(false);
        };

        fetchBookmarks();

        // Subscribe to changes
        const channel = supabase
            .channel('realtime bookmarks')
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'bookmarks',
                filter: `user_id=eq.${user.id}`
            }, async (payload) => {
                if (payload.eventType === 'INSERT') {
                    const newBookmark = payload.new as Bookmark;
                    newBookmark.tags = [];
                    setBookmarks(prev => [newBookmark, ...prev]);
                } else if (payload.eventType === 'DELETE') {
                    setBookmarks(prev => prev.filter(b => b.id !== payload.old.id));
                } else if (payload.eventType === 'UPDATE') {
                    // Refetch tags for updated bookmark
                    const { data: tagData } = await supabase
                        .from('bookmark_tags')
                        .select('tag_id, tags(id, name, color)')
                        .eq('bookmark_id', payload.new.id);

                    const tags = tagData?.map((t: any) => t.tags).filter(Boolean) || [];
                    const updatedBookmark = { ...payload.new, tags } as Bookmark;

                    setBookmarks(prev => prev.map(b => b.id === updatedBookmark.id ? updatedBookmark : b));
                }
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [user]);

    // Fetch available tags
    useEffect(() => {
        if (!user) return;

        const fetchTags = async () => {
            const { data } = await supabase
                .from('tags')
                .select('*')
                .eq('user_id', user.id)
                .order('name');

            if (data) {
                setAvailableTags(data as Tag[]);
            }
        };

        fetchTags();
    }, [user]);

    const handleDelete = async (id: string) => {
        setBookmarks(prev => prev.filter(b => b.id !== id));
        const { error } = await supabase.from('bookmarks').delete().eq('id', id);

        if (error) {
            console.error('Error deleting bookmark:', error);
        }
    };

    const handleToggleFavorite = async (id: string, isFavorite: boolean) => {
        // Optimistic update
        setBookmarks(prev => prev.map(b => b.id === id ? { ...b, is_favorite: isFavorite } : b));

        const { error } = await supabase
            .from('bookmarks')
            .update({ is_favorite: isFavorite })
            .eq('id', id);

        if (error) {
            console.error('Error updating favorite:', error);
        }
    };

    const handleSaveBookmark = async (updates: Partial<Bookmark>, tagIds: string[]) => {
        if (!editingBookmark) return;

        // Update bookmark
        const { error: updateError } = await supabase
            .from('bookmarks')
            .update(updates)
            .eq('id', editingBookmark.id);

        if (updateError) {
            console.error('Error updating bookmark:', updateError);
            return;
        }

        // Update tags - delete old ones and insert new ones
        await supabase
            .from('bookmark_tags')
            .delete()
            .eq('bookmark_id', editingBookmark.id);

        if (tagIds.length > 0) {
            const bookmarkTags = tagIds.map(tagId => ({
                bookmark_id: editingBookmark.id,
                tag_id: tagId,
            }));

            await supabase.from('bookmark_tags').insert(bookmarkTags);
        }

        // Refetch the bookmark with tags
        const { data: tagData } = await supabase
            .from('bookmark_tags')
            .select('tag_id, tags(id, name, color)')
            .eq('bookmark_id', editingBookmark.id);

        const tags = tagData?.map((t: any) => t.tags).filter(Boolean) || [];

        setBookmarks(prev => prev.map(b =>
            b.id === editingBookmark.id
                ? { ...b, ...updates, tags } as Bookmark
                : b
        ));
    };

    const handleCreateTag = async (tagName: string): Promise<Tag | null> => {
        if (!user) return null;

        const { data, error } = await supabase
            .from('tags')
            .insert({ user_id: user.id, name: tagName })
            .select()
            .single();

        if (error) {
            console.error('Error creating tag:', error);
            return null;
        }

        const newTag = data as Tag;
        setAvailableTags(prev => [...prev, newTag]);
        return newTag;
    };

    // Filter bookmarks
    const filteredBookmarks = bookmarks.filter(bookmark => {
        // Search filter
        if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase();
            const matchesTitle = bookmark.title.toLowerCase().includes(query);
            const matchesUrl = bookmark.url.toLowerCase().includes(query);
            const matchesTags = bookmark.tags?.some(tag => tag.name.toLowerCase().includes(query));
            if (!matchesTitle && !matchesUrl && !matchesTags) return false;
        }

        // Favorites filter
        if (filters.favoritesOnly && !bookmark.is_favorite) return false;

        // Collection filter
        if (filters.selectedCollection && bookmark.collection_id !== filters.selectedCollection) return false;

        // Tags filter
        if (filters.selectedTags.length > 0) {
            const bookmarkTagIds = bookmark.tags?.map(t => t.id) || [];
            const hasAllTags = filters.selectedTags.every(tagId => bookmarkTagIds.includes(tagId));
            if (!hasAllTags) return false;
        }

        return true;
    });

    if (initialLoading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-32 rounded-xl bg-muted/50 animate-pulse border border-white/5" />
                ))}
            </div>
        );
    }

    return (
        <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
                <AnimatePresence mode="popLayout">
                    {filteredBookmarks.map((bookmark, index) => (
                        <motion.div
                            key={bookmark.id}
                            layout
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ delay: index * 0.05 }}
                        >
                            <BookmarkCard
                                bookmark={bookmark}
                                onDelete={handleDelete}
                                onToggleFavorite={handleToggleFavorite}
                                onEdit={setEditingBookmark}
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>

                {filteredBookmarks.length === 0 && (
                    <div className="col-span-full text-center py-20">
                        <p className="text-muted-foreground text-lg">
                            {bookmarks.length === 0
                                ? 'No bookmarks yet. Add one above!'
                                : 'No bookmarks match your filters.'}
                        </p>
                    </div>
                )}
            </div>

            <EditBookmarkModal
                bookmark={editingBookmark}
                isOpen={!!editingBookmark}
                onClose={() => setEditingBookmark(null)}
                onSave={handleSaveBookmark}
                availableTags={availableTags}
                collections={[]}
                onCreateTag={handleCreateTag}
            />
        </>
    );
}
