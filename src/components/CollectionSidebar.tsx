'use client';

import { useState } from 'react';
import { Folder, Plus, MoreVertical, Edit2, Trash2, FolderOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import type { Collection } from '@/types/bookmark';

interface CollectionSidebarProps {
    collections: Collection[];
    activeCollectionId: string | null;
    onSelectCollection: (collectionId: string | null) => void;
    onCreateCollection: (name: string, description?: string) => Promise<void>;
    onUpdateCollection: (id: string, name: string, description?: string) => Promise<void>;
    onDeleteCollection: (id: string) => Promise<void>;
    bookmarkCounts?: Record<string, number>;
}

export function CollectionSidebar({
    collections,
    activeCollectionId,
    onSelectCollection,
    onCreateCollection,
    onUpdateCollection,
    onDeleteCollection,
    bookmarkCounts = {},
}: CollectionSidebarProps) {
    const [isCreating, setIsCreating] = useState(false);
    const [newCollectionName, setNewCollectionName] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editName, setEditName] = useState('');

    const handleCreate = async () => {
        if (newCollectionName.trim()) {
            await onCreateCollection(newCollectionName.trim());
            setNewCollectionName('');
            setIsCreating(false);
        }
    };

    const handleUpdate = async (id: string) => {
        if (editName.trim()) {
            await onUpdateCollection(id, editName.trim());
            setEditingId(null);
            setEditName('');
        }
    };

    const startEdit = (collection: Collection) => {
        setEditingId(collection.id);
        setEditName(collection.name);
    };

    return (
        <div className="w-64 border-r bg-muted/20 p-4 space-y-4 h-full overflow-y-auto">
            <div className="flex items-center justify-between">
                <h2 className="font-semibold text-lg flex items-center gap-2">
                    <Folder className="h-5 w-5" />
                    Collections
                </h2>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsCreating(!isCreating)}
                    className="h-8 w-8"
                >
                    <Plus className="h-4 w-4" />
                </Button>
            </div>

            {/* All Bookmarks */}
            <button
                onClick={() => onSelectCollection(null)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${activeCollectionId === null
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-accent'
                    }`}
            >
                <span className="flex items-center gap-2">
                    <FolderOpen className="h-4 w-4" />
                    All Bookmarks
                </span>
                <span className="text-xs opacity-70">
                    {Object.values(bookmarkCounts).reduce((a, b) => a + b, 0)}
                </span>
            </button>

            {/* Create New Collection */}
            <AnimatePresence>
                {isCreating && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="flex gap-2">
                            <Input
                                value={newCollectionName}
                                onChange={(e) => setNewCollectionName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                                placeholder="Collection name"
                                className="h-8 text-sm"
                                autoFocus
                            />
                            <Button size="sm" onClick={handleCreate} className="h-8">
                                Add
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Collections List */}
            <div className="space-y-1">
                {collections.map(collection => (
                    <div key={collection.id} className="group relative">
                        {editingId === collection.id ? (
                            <div className="flex gap-1">
                                <Input
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleUpdate(collection.id)}
                                    className="h-8 text-sm"
                                    autoFocus
                                />
                                <Button
                                    size="sm"
                                    onClick={() => handleUpdate(collection.id)}
                                    className="h-8"
                                >
                                    Save
                                </Button>
                            </div>
                        ) : (
                            <button
                                onClick={() => onSelectCollection(collection.id)}
                                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors ${activeCollectionId === collection.id
                                        ? 'bg-primary text-primary-foreground'
                                        : 'hover:bg-accent'
                                    }`}
                            >
                                <span className="flex items-center gap-2 truncate">
                                    <Folder className="h-4 w-4 shrink-0" />
                                    <span className="truncate">{collection.name}</span>
                                </span>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs opacity-70">
                                        {bookmarkCounts[collection.id] || 0}
                                    </span>
                                    <div className="opacity-0 group-hover:opacity-100 flex gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                startEdit(collection);
                                            }}
                                            className="h-6 w-6"
                                        >
                                            <Edit2 className="h-3 w-3" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (confirm('Delete this collection? Bookmarks will not be deleted.')) {
                                                    onDeleteCollection(collection.id);
                                                }
                                            }}
                                            className="h-6 w-6 text-destructive"
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </Button>
                                    </div>
                                </div>
                            </button>
                        )}
                    </div>
                ))}
            </div>

            {collections.length === 0 && !isCreating && (
                <p className="text-sm text-muted-foreground text-center py-4">
                    No collections yet. Create one to organize your bookmarks!
                </p>
            )}
        </div>
    );
}
