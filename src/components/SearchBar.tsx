'use client';

import { useState } from 'react';
import { Search, X, Star, Folder } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Tag, Collection, FilterState } from '@/types/bookmark';

interface SearchBarProps {
    filters: FilterState;
    onFiltersChange: (filters: FilterState) => void;
    availableTags: Tag[];
    collections: Collection[];
}

export function SearchBar({ filters, onFiltersChange, availableTags, collections }: SearchBarProps) {
    const [showTagFilter, setShowTagFilter] = useState(false);

    const handleSearchChange = (value: string) => {
        onFiltersChange({ ...filters, searchQuery: value });
    };

    const toggleTag = (tagId: string) => {
        const newTags = filters.selectedTags.includes(tagId)
            ? filters.selectedTags.filter(id => id !== tagId)
            : [...filters.selectedTags, tagId];
        onFiltersChange({ ...filters, selectedTags: newTags });
    };

    const toggleFavorites = () => {
        onFiltersChange({ ...filters, favoritesOnly: !filters.favoritesOnly });
    };

    const setCollection = (collectionId: string | null) => {
        onFiltersChange({ ...filters, selectedCollection: collectionId });
    };

    const clearFilters = () => {
        onFiltersChange({
            searchQuery: '',
            selectedTags: [],
            selectedCollection: null,
            favoritesOnly: false,
        });
    };

    const hasActiveFilters = filters.searchQuery || filters.selectedTags.length > 0 ||
        filters.selectedCollection || filters.favoritesOnly;

    return (
        <div className="w-full space-y-3">
            {/* Search Input */}
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="text"
                        placeholder="Search bookmarks..."
                        value={filters.searchQuery}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        className="pl-9 h-11"
                    />
                </div>

                {/* Filter Buttons */}
                <Button
                    variant={filters.favoritesOnly ? "default" : "outline"}
                    size="icon"
                    onClick={toggleFavorites}
                    className="h-11 w-11"
                    title="Filter favorites"
                >
                    <Star className={`h-4 w-4 ${filters.favoritesOnly ? 'fill-current' : ''}`} />
                </Button>

                <Button
                    variant={showTagFilter ? "default" : "outline"}
                    onClick={() => setShowTagFilter(!showTagFilter)}
                    className="h-11"
                >
                    Tags {filters.selectedTags.length > 0 && `(${filters.selectedTags.length})`}
                </Button>

                {hasActiveFilters && (
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={clearFilters}
                        className="h-11 w-11"
                        title="Clear all filters"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                )}
            </div>

            {/* Tag Filter Dropdown */}
            {showTagFilter && (
                <div className="glass rounded-lg p-3 border">
                    <div className="flex flex-wrap gap-2">
                        {availableTags.length === 0 ? (
                            <p className="text-sm text-muted-foreground">No tags yet. Add tags to your bookmarks!</p>
                        ) : (
                            availableTags.map(tag => (
                                <Badge
                                    key={tag.id}
                                    variant={filters.selectedTags.includes(tag.id) ? "default" : "outline"}
                                    className="cursor-pointer"
                                    style={filters.selectedTags.includes(tag.id) ? {
                                        backgroundColor: tag.color,
                                        borderColor: tag.color
                                    } : {
                                        borderColor: tag.color + '60',
                                        color: tag.color
                                    }}
                                    onClick={() => toggleTag(tag.id)}
                                >
                                    {tag.name}
                                </Badge>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* Active Filters Display */}
            {hasActiveFilters && (
                <div className="flex flex-wrap gap-2 items-center">
                    <span className="text-sm text-muted-foreground">Active filters:</span>

                    {filters.favoritesOnly && (
                        <Badge variant="secondary" className="gap-1">
                            <Star className="h-3 w-3 fill-current" />
                            Favorites
                        </Badge>
                    )}

                    {filters.selectedCollection && (
                        <Badge variant="secondary" className="gap-1">
                            <Folder className="h-3 w-3" />
                            {collections.find(c => c.id === filters.selectedCollection)?.name}
                        </Badge>
                    )}

                    {filters.selectedTags.map(tagId => {
                        const tag = availableTags.find(t => t.id === tagId);
                        return tag ? (
                            <Badge
                                key={tag.id}
                                variant="secondary"
                                style={{ backgroundColor: tag.color + '20', color: tag.color }}
                            >
                                {tag.name}
                            </Badge>
                        ) : null;
                    })}
                </div>
            )}
        </div>
    );
}
