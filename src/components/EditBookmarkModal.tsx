'use client';

import { useState, useEffect } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { TagInput } from '@/components/TagInput';
import { Star, Folder } from 'lucide-react';
import type { Bookmark, Tag, Collection } from '@/types/bookmark';

interface EditBookmarkModalProps {
    bookmark: Bookmark | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (updates: Partial<Bookmark>, tagIds: string[]) => Promise<void>;
    availableTags: Tag[];
    collections: Collection[];
    onCreateTag: (tagName: string) => Promise<Tag | null>;
}

export function EditBookmarkModal({
    bookmark,
    isOpen,
    onClose,
    onSave,
    availableTags,
    collections,
    onCreateTag,
}: EditBookmarkModalProps) {
    const [title, setTitle] = useState('');
    const [url, setUrl] = useState('');
    const [notes, setNotes] = useState('');
    const [isFavorite, setIsFavorite] = useState(false);
    const [collectionId, setCollectionId] = useState<string | null>(null);
    const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (bookmark) {
            setTitle(bookmark.title);
            setUrl(bookmark.url);
            setNotes(bookmark.notes || '');
            setIsFavorite(bookmark.is_favorite);
            setCollectionId(bookmark.collection_id || null);
            setSelectedTags(bookmark.tags || []);
        }
    }, [bookmark]);

    const handleSave = async () => {
        if (!bookmark) return;

        setIsSaving(true);
        try {
            await onSave(
                {
                    title,
                    url,
                    notes,
                    is_favorite: isFavorite,
                    collection_id: collectionId || undefined,
                },
                selectedTags.map(t => t.id)
            );
            onClose();
        } catch (error) {
            console.error('Error saving bookmark:', error);
        } finally {
            setIsSaving(false);
        }
    };

    if (!bookmark) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Edit Bookmark</DialogTitle>
                    <DialogDescription>
                        Make changes to your bookmark details, tags, and organization.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {/* Title */}
                    <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Bookmark title"
                        />
                    </div>

                    {/* URL */}
                    <div className="space-y-2">
                        <Label htmlFor="url">URL</Label>
                        <Input
                            id="url"
                            type="url"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="https://example.com"
                        />
                    </div>

                    {/* Notes */}
                    <div className="space-y-2">
                        <Label htmlFor="notes">Notes</Label>
                        <Textarea
                            id="notes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Add personal notes about this bookmark..."
                            rows={4}
                        />
                    </div>

                    {/* Tags */}
                    <div className="space-y-2">
                        <Label>Tags</Label>
                        <TagInput
                            selectedTags={selectedTags}
                            availableTags={availableTags}
                            onTagsChange={setSelectedTags}
                            onCreateTag={onCreateTag}
                        />
                    </div>

                    {/* Collection */}
                    <div className="space-y-2">
                        <Label htmlFor="collection">Collection</Label>
                        <div className="flex gap-2">
                            <Folder className="h-4 w-4 mt-2.5 text-muted-foreground" />
                            <select
                                id="collection"
                                value={collectionId || ''}
                                onChange={(e) => setCollectionId(e.target.value || null)}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <option value="">No collection</option>
                                {collections.map(collection => (
                                    <option key={collection.id} value={collection.id}>
                                        {collection.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Favorite Toggle */}
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant={isFavorite ? "default" : "outline"}
                            size="sm"
                            onClick={() => setIsFavorite(!isFavorite)}
                            className="gap-2"
                        >
                            <Star className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
                            {isFavorite ? 'Favorited' : 'Add to Favorites'}
                        </Button>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSaving}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
