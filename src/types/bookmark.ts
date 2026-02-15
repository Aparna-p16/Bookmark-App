// Type definitions for the bookmark app

export interface Tag {
    id: string;
    user_id: string;
    name: string;
    color: string;
    created_at: string;
}

export interface Collection {
    id: string;
    user_id: string;
    name: string;
    description?: string;
    created_at: string;
    updated_at: string;
}

export interface Bookmark {
    id: string;
    user_id: string;
    url: string;
    title: string;
    notes?: string;
    is_favorite: boolean;
    collection_id?: string;
    created_at: string;
    // Joined data
    tags?: Tag[];
    collection?: Collection;
}

export interface BookmarkTag {
    bookmark_id: string;
    tag_id: string;
    created_at: string;
}

export interface FilterState {
    searchQuery: string;
    selectedTags: string[];
    selectedCollection: string | null;
    favoritesOnly: boolean;
}
