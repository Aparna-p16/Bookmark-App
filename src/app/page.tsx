'use client';

import { useState, useEffect } from 'react';
import { AuthHero } from '@/components/AuthHero';
import { Navbar } from '@/components/Navbar';
import { BookmarkInput } from '@/components/BookmarkInput';
import { BookmarkGrid } from '@/components/BookmarkGrid';
import { SearchBar } from '@/components/SearchBar';
import { CollectionSidebar } from '@/components/CollectionSidebar';
import { useAuth } from '@/components/AuthProvider';
import { supabase } from '@/lib/supabase/client';
import type { FilterState, Tag, Collection } from '@/types/bookmark';

export default function Home() {
  const { user, isLoading } = useAuth();
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    selectedTags: [],
    selectedCollection: null,
    favoritesOnly: false,
  });
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [bookmarkCounts, setBookmarkCounts] = useState<Record<string, number>>({});

  // Fetch tags and collections
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      // Fetch tags
      const { data: tagsData } = await supabase
        .from('tags')
        .select('*')
        .eq('user_id', user.id)
        .order('name');

      if (tagsData) {
        setAvailableTags(tagsData as Tag[]);
      }

      // Fetch collections
      const { data: collectionsData } = await supabase
        .from('collections')
        .select('*')
        .eq('user_id', user.id)
        .order('name');

      if (collectionsData) {
        setCollections(collectionsData as Collection[]);

        // Fetch bookmark counts for each collection
        const counts: Record<string, number> = {};
        for (const collection of collectionsData) {
          const { count } = await supabase
            .from('bookmarks')
            .select('*', { count: 'exact', head: true })
            .eq('collection_id', collection.id);
          counts[collection.id] = count || 0;
        }
        setBookmarkCounts(counts);
      }
    };

    fetchData();
  }, [user]);

  const handleAddBookmark = async (url: string, title?: string, tags?: Tag[], collectionId?: string, notes?: string) => {
    if (!user) return;

    const finalTitle = title || url;

    const { data, error } = await supabase
      .from('bookmarks')
      .insert({
        user_id: user.id,
        url,
        title: finalTitle,
        notes: notes || null,
        collection_id: collectionId || null,
        is_favorite: false,
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding bookmark:', error.message || error);
      alert(`Failed to add bookmark: ${error.message || 'Unknown error'}. Make sure you've run the database schema in Supabase.`);
      return;
    }

    // Add tags if provided
    if (tags && tags.length > 0 && data) {
      const bookmarkTags = tags.map(tag => ({
        bookmark_id: data.id,
        tag_id: tag.id,
      }));

      await supabase.from('bookmark_tags').insert(bookmarkTags);
    }
  };

  const handleCreateCollection = async (name: string, description?: string) => {
    if (!user) return;

    const { data, error } = await supabase
      .from('collections')
      .insert({ user_id: user.id, name, description })
      .select()
      .single();

    if (error) {
      console.error('Error creating collection:', error.message || error);
      alert(`Failed to create collection: ${error.message || 'Unknown error'}. Make sure you've run the database schema in Supabase.`);
      return;
    }

    setCollections(prev => [...prev, data as Collection]);
  };

  const handleUpdateCollection = async (id: string, name: string, description?: string) => {
    const { error } = await supabase
      .from('collections')
      .update({ name, description })
      .eq('id', id);

    if (error) {
      console.error('Error updating collection:', error);
      return;
    }

    setCollections(prev => prev.map(c => c.id === id ? { ...c, name, description } : c));
  };

  const handleDeleteCollection = async (id: string) => {
    const { error } = await supabase
      .from('collections')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting collection:', error);
      return;
    }

    setCollections(prev => prev.filter(c => c.id !== id));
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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-muted rounded-full mb-4"></div>
          <div className="h-4 w-32 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative selection:bg-primary/20">
      {/* Background gradients */}
      <div className="fixed inset-0 -z-10 h-full w-full bg-background bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] dark:bg-[radial-gradient(#1f1f1f_1px,transparent_1px)]">
        <div className="absolute inset-0 bg-background/50 dark:bg-background/80" />
      </div>

      <Navbar />

      <main className="flex h-[calc(100vh-64px)]">
        {user && (
          <CollectionSidebar
            collections={collections}
            activeCollectionId={filters.selectedCollection}
            onSelectCollection={(id) => setFilters(prev => ({ ...prev, selectedCollection: id }))}
            onCreateCollection={handleCreateCollection}
            onUpdateCollection={handleUpdateCollection}
            onDeleteCollection={handleDeleteCollection}
            bookmarkCounts={bookmarkCounts}
          />
        )}

        <div className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-4 pt-6">
            {user ? (
              <div className="space-y-8 animate-in fade-in duration-700 slide-in-from-bottom-4">
                <div className="text-center py-10 space-y-2">
                  <h2 className="text-3xl font-bold tracking-tight">Your Library</h2>
                  <p className="text-muted-foreground">Manage your bookmarks with ease.</p>
                </div>

                <BookmarkInput
                  onAdd={handleAddBookmark}
                  availableTags={availableTags}
                  collections={collections}
                  onCreateTag={handleCreateTag}
                />

                <SearchBar
                  filters={filters}
                  onFiltersChange={setFilters}
                  availableTags={availableTags}
                  collections={collections}
                />

                <BookmarkGrid filters={filters} />
              </div>
            ) : (
              <AuthHero />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
