'use client';

import { useState, useRef, useEffect } from 'react';
import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import type { Tag } from '@/types/bookmark';

interface TagInputProps {
    selectedTags: Tag[];
    availableTags: Tag[];
    onTagsChange: (tags: Tag[]) => void;
    onCreateTag?: (tagName: string) => Promise<Tag | null>;
}

export function TagInput({ selectedTags, availableTags, onTagsChange, onCreateTag }: TagInputProps) {
    const [input, setInput] = useState('');
    const [suggestions, setSuggestions] = useState<Tag[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (input.trim()) {
            const filtered = availableTags.filter(
                tag =>
                    tag.name.toLowerCase().includes(input.toLowerCase()) &&
                    !selectedTags.find(st => st.id === tag.id)
            );
            setSuggestions(filtered);
            setShowSuggestions(true);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    }, [input, availableTags, selectedTags]);

    const handleAddTag = (tag: Tag) => {
        if (!selectedTags.find(t => t.id === tag.id)) {
            onTagsChange([...selectedTags, tag]);
        }
        setInput('');
        setShowSuggestions(false);
    };

    const handleRemoveTag = (tagId: string) => {
        onTagsChange(selectedTags.filter(t => t.id !== tagId));
    };

    const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && input.trim()) {
            e.preventDefault();

            // Check if exact match exists
            const exactMatch = availableTags.find(
                tag => tag.name.toLowerCase() === input.trim().toLowerCase()
            );

            if (exactMatch) {
                handleAddTag(exactMatch);
            } else if (onCreateTag) {
                // Create new tag
                const newTag = await onCreateTag(input.trim());
                if (newTag) {
                    handleAddTag(newTag);
                }
            }
        } else if (e.key === 'Backspace' && !input && selectedTags.length > 0) {
            // Remove last tag on backspace if input is empty
            handleRemoveTag(selectedTags[selectedTags.length - 1].id);
        }
    };

    return (
        <div className="relative w-full">
            <div className="flex flex-wrap gap-2 p-2 border rounded-lg bg-background min-h-[42px] focus-within:ring-2 focus-within:ring-ring">
                {selectedTags.map(tag => (
                    <Badge
                        key={tag.id}
                        variant="secondary"
                        className="gap-1 pr-1"
                        style={{ backgroundColor: tag.color + '20', color: tag.color, borderColor: tag.color + '40' }}
                    >
                        {tag.name}
                        <button
                            type="button"
                            onClick={() => handleRemoveTag(tag.id)}
                            className="ml-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 p-0.5"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </Badge>
                ))}
                <Input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onFocus={() => input && setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    placeholder={selectedTags.length === 0 ? "Add tags..." : ""}
                    className="flex-1 border-0 shadow-none focus-visible:ring-0 p-0 h-6 min-w-[120px]"
                />
            </div>

            {showSuggestions && suggestions.length > 0 && (
                <div className="absolute z-50 w-full mt-1 bg-popover border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {suggestions.map(tag => (
                        <button
                            key={tag.id}
                            type="button"
                            onClick={() => handleAddTag(tag)}
                            className="w-full px-3 py-2 text-left hover:bg-accent flex items-center gap-2"
                        >
                            <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: tag.color }}
                            />
                            {tag.name}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
