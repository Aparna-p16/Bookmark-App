'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Plus, Link2, Type, Tag as TagIcon, Folder, StickyNote } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { TagInput } from '@/components/TagInput';
import type { Tag, Collection } from '@/types/bookmark';

interface BookmarkInputProps {
    onAdd: (url: string, title?: string, tags?: Tag[], collectionId?: string, notes?: string) => Promise<void>;
    availableTags: Tag[];
    collections: Collection[];
    onCreateTag: (tagName: string) => Promise<Tag | null>;
}

export function BookmarkInput({ onAdd, availableTags, collections, onCreateTag }: BookmarkInputProps) {
    const [url, setUrl] = useState('');
    const [title, setTitle] = useState('');
    const [notes, setNotes] = useState('');
    const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
    const [collectionId, setCollectionId] = useState<string>('');
    const [isExpanded, setIsExpanded] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!url) return;

        setIsLoading(true);
        await onAdd(url, title, selectedTags, collectionId || undefined, notes);
        setIsLoading(false);
        setUrl('');
        setTitle('');
        setNotes('');
        setSelectedTags([]);
        setCollectionId('');
        setIsExpanded(false);
    };

    return (
        <div className="w-full max-w-3xl mx-auto my-8 relative z-20">
            <motion.div
                layout
                className="glass rounded-2xl p-3 shadow-lg ring-1 ring-black/5 dark:ring-white/10"
                initial={{ borderRadius: 32 }}
                animate={{ borderRadius: isExpanded ? 24 : 32 }}
            >
                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                    <div className="flex items-center gap-2 p-1">
                        <div className="pl-3 text-muted-foreground">
                            <Link2 className="h-5 w-5" />
                        </div>
                        <Input
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            onFocus={() => setIsExpanded(true)}
                            placeholder="Paste a link..."
                            className="border-0 shadow-none focus-visible:ring-0 bg-transparent text-lg h-12"
                        />
                        {!isExpanded && (
                            <Button
                                type="submit"
                                size="icon"
                                disabled={!url || isLoading}
                                className="rounded-full h-10 w-10 shrink-0"
                            >
                                <Plus className="h-5 w-5" />
                            </Button>
                        )}
                    </div>

                    <AnimatePresence>
                        {isExpanded && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden space-y-3"
                            >
                                {/* Title */}
                                <div className="flex items-center gap-2 px-1">
                                    <div className="pl-3 text-muted-foreground">
                                        <Type className="h-5 w-5" />
                                    </div>
                                    <Input
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="Title (optional)"
                                        className="border-0 shadow-none focus-visible:ring-0 bg-transparent h-10"
                                    />
                                </div>

                                {/* Tags */}
                                <div className="flex items-start gap-2 px-1">
                                    <div className="pl-3 text-muted-foreground pt-2">
                                        <TagIcon className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1">
                                        <TagInput
                                            selectedTags={selectedTags}
                                            availableTags={availableTags}
                                            onTagsChange={setSelectedTags}
                                            onCreateTag={onCreateTag}
                                        />
                                    </div>
                                </div>

                                {/* Collection */}
                                <div className="flex items-center gap-2 px-1">
                                    <div className="pl-3 text-muted-foreground">
                                        <Folder className="h-5 w-5" />
                                    </div>
                                    <select
                                        value={collectionId}
                                        onChange={(e) => setCollectionId(e.target.value)}
                                        className="flex h-10 w-full rounded-md border-0 bg-transparent px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-0"
                                    >
                                        <option value="">No collection</option>
                                        {collections.map(collection => (
                                            <option key={collection.id} value={collection.id}>
                                                {collection.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Notes */}
                                <div className="flex items-start gap-2 px-1">
                                    <div className="pl-3 text-muted-foreground pt-2">
                                        <StickyNote className="h-5 w-5" />
                                    </div>
                                    <Textarea
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        placeholder="Add notes (optional)"
                                        className="border-0 shadow-none focus-visible:ring-0 bg-transparent min-h-[60px]"
                                        rows={2}
                                    />
                                </div>

                                {/* Submit Button */}
                                <div className="flex justify-end px-1 pt-2 border-t border-border/50">
                                    <Button
                                        type="submit"
                                        disabled={!url || isLoading}
                                        className="rounded-xl px-6"
                                    >
                                        {isLoading ? 'Adding...' : 'Add Bookmark'}
                                    </Button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </form>
            </motion.div>
        </div>
    );
}
