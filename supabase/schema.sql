-- =====================================================
-- STEP 1: Add Missing Columns to Bookmarks Table
-- =====================================================
-- Run this first to add the new columns to your existing bookmarks table

ALTER TABLE bookmarks 
    ADD COLUMN IF NOT EXISTS is_favorite BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS notes TEXT,
    ADD COLUMN IF NOT EXISTS collection_id UUID;

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_bookmarks_is_favorite ON bookmarks(user_id, is_favorite);
CREATE INDEX IF NOT EXISTS idx_bookmarks_collection_id ON bookmarks(collection_id);

-- =====================================================
-- STEP 2: Create Collections Table
-- =====================================================

CREATE TABLE IF NOT EXISTS collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, name)
);

CREATE INDEX IF NOT EXISTS idx_collections_user_id ON collections(user_id);

ALTER TABLE collections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own collections" ON collections;
CREATE POLICY "Users can view their own collections"
    ON collections FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own collections" ON collections;
CREATE POLICY "Users can create their own collections"
    ON collections FOR INSERT
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own collections" ON collections;
CREATE POLICY "Users can update their own collections"
    ON collections FOR UPDATE
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own collections" ON collections;
CREATE POLICY "Users can delete their own collections"
    ON collections FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- STEP 3: Create Tags Table
-- =====================================================

CREATE TABLE IF NOT EXISTS tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    color TEXT DEFAULT '#3b82f6',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, name)
);

CREATE INDEX IF NOT EXISTS idx_tags_user_id ON tags(user_id);

ALTER TABLE tags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own tags" ON tags;
CREATE POLICY "Users can view their own tags"
    ON tags FOR SELECT
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own tags" ON tags;
CREATE POLICY "Users can create their own tags"
    ON tags FOR INSERT
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own tags" ON tags;
CREATE POLICY "Users can update their own tags"
    ON tags FOR UPDATE
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own tags" ON tags;
CREATE POLICY "Users can delete their own tags"
    ON tags FOR DELETE
    USING (auth.uid() = user_id);

-- =====================================================
-- STEP 4: Create Bookmark-Tags Junction Table
-- =====================================================

CREATE TABLE IF NOT EXISTS bookmark_tags (
    bookmark_id UUID NOT NULL REFERENCES bookmarks(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (bookmark_id, tag_id)
);

CREATE INDEX IF NOT EXISTS idx_bookmark_tags_bookmark_id ON bookmark_tags(bookmark_id);
CREATE INDEX IF NOT EXISTS idx_bookmark_tags_tag_id ON bookmark_tags(tag_id);

ALTER TABLE bookmark_tags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view tags for their bookmarks" ON bookmark_tags;
CREATE POLICY "Users can view tags for their bookmarks"
    ON bookmark_tags FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM bookmarks
            WHERE bookmarks.id = bookmark_tags.bookmark_id
            AND bookmarks.user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can add tags to their bookmarks" ON bookmark_tags;
CREATE POLICY "Users can add tags to their bookmarks"
    ON bookmark_tags FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM bookmarks
            WHERE bookmarks.id = bookmark_tags.bookmark_id
            AND bookmarks.user_id = auth.uid()
        )
    );

DROP POLICY IF EXISTS "Users can remove tags from their bookmarks" ON bookmark_tags;
CREATE POLICY "Users can remove tags from their bookmarks"
    ON bookmark_tags FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM bookmarks
            WHERE bookmarks.id = bookmark_tags.bookmark_id
            AND bookmarks.user_id = auth.uid()
        )
    );

-- =====================================================
-- STEP 5: Add Foreign Key Constraint
-- =====================================================
-- Add the foreign key constraint for collection_id (after collections table exists)

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'bookmarks_collection_id_fkey'
    ) THEN
        ALTER TABLE bookmarks 
            ADD CONSTRAINT bookmarks_collection_id_fkey 
            FOREIGN KEY (collection_id) 
            REFERENCES collections(id) 
            ON DELETE SET NULL;
    END IF;
END $$;

-- =====================================================
-- STEP 6: Trigger for Updated At
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_collections_updated_at ON collections;
CREATE TRIGGER update_collections_updated_at
    BEFORE UPDATE ON collections
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
