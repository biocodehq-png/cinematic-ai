-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Projects table: Store AI Studio projects
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(50) DEFAULT 'draft', -- draft, in_progress, completed, archived
  thumbnail_url TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Assets table: Store generated media (videos, images, audio)
CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID,
  user_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL, -- video, image, audio, document
  storage_url TEXT NOT NULL,
  storage_key TEXT NOT NULL,
  mime_type VARCHAR(100),
  file_size BIGINT,
  duration_seconds INT, -- for video/audio
  width INT, -- for images/videos
  height INT, -- for images/videos
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Collections table: Organize assets into folders
CREATE TABLE IF NOT EXISTS collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID,
  user_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  color VARCHAR(20), -- for UI color coding
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Asset Collections junction table: Map assets to collections
CREATE TABLE IF NOT EXISTS asset_collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  asset_id UUID NOT NULL,
  collection_id UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
  FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
  UNIQUE(asset_id, collection_id)
);

-- Project Versions table: Track project history
CREATE TABLE IF NOT EXISTS project_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL,
  user_id INT NOT NULL,
  version_number INT NOT NULL,
  snapshot JSONB NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_assets_project_id ON assets(project_id);
CREATE INDEX IF NOT EXISTS idx_assets_user_id ON assets(user_id);
CREATE INDEX IF NOT EXISTS idx_assets_type ON assets(type);
CREATE INDEX IF NOT EXISTS idx_collections_project_id ON collections(project_id);
CREATE INDEX IF NOT EXISTS idx_collections_user_id ON collections(user_id);
CREATE INDEX IF NOT EXISTS idx_asset_collections_asset_id ON asset_collections(asset_id);
CREATE INDEX IF NOT EXISTS idx_asset_collections_collection_id ON asset_collections(collection_id);
CREATE INDEX IF NOT EXISTS idx_project_versions_project_id ON project_versions(project_id);

-- Enable Row Level Security (RLS)
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_versions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for projects: Users can only access their own projects
CREATE POLICY "Users can view their own projects"
  ON projects FOR SELECT
  USING (user_id = (SELECT id FROM users WHERE openId = current_user_id()));

CREATE POLICY "Users can create projects"
  ON projects FOR INSERT
  WITH CHECK (user_id = (SELECT id FROM users WHERE openId = current_user_id()));

CREATE POLICY "Users can update their own projects"
  ON projects FOR UPDATE
  USING (user_id = (SELECT id FROM users WHERE openId = current_user_id()));

CREATE POLICY "Users can delete their own projects"
  ON projects FOR DELETE
  USING (user_id = (SELECT id FROM users WHERE openId = current_user_id()));

-- RLS Policies for assets: Users can only access their own assets
CREATE POLICY "Users can view their own assets"
  ON assets FOR SELECT
  USING (user_id = (SELECT id FROM users WHERE openId = current_user_id()));

CREATE POLICY "Users can create assets"
  ON assets FOR INSERT
  WITH CHECK (user_id = (SELECT id FROM users WHERE openId = current_user_id()));

CREATE POLICY "Users can update their own assets"
  ON assets FOR UPDATE
  USING (user_id = (SELECT id FROM users WHERE openId = current_user_id()));

CREATE POLICY "Users can delete their own assets"
  ON assets FOR DELETE
  USING (user_id = (SELECT id FROM users WHERE openId = current_user_id()));

-- RLS Policies for collections
CREATE POLICY "Users can view their own collections"
  ON collections FOR SELECT
  USING (user_id = (SELECT id FROM users WHERE openId = current_user_id()));

CREATE POLICY "Users can create collections"
  ON collections FOR INSERT
  WITH CHECK (user_id = (SELECT id FROM users WHERE openId = current_user_id()));

CREATE POLICY "Users can update their own collections"
  ON collections FOR UPDATE
  USING (user_id = (SELECT id FROM users WHERE openId = current_user_id()));

CREATE POLICY "Users can delete their own collections"
  ON collections FOR DELETE
  USING (user_id = (SELECT id FROM users WHERE openId = current_user_id()));

-- RLS Policies for asset_collections
CREATE POLICY "Users can view asset collections for their assets"
  ON asset_collections FOR SELECT
  USING (
    asset_id IN (
      SELECT id FROM assets WHERE user_id = (SELECT id FROM users WHERE openId = current_user_id())
    )
  );

CREATE POLICY "Users can manage asset collections for their assets"
  ON asset_collections FOR INSERT
  WITH CHECK (
    asset_id IN (
      SELECT id FROM assets WHERE user_id = (SELECT id FROM users WHERE openId = current_user_id())
    )
  );

CREATE POLICY "Users can delete asset collections for their assets"
  ON asset_collections FOR DELETE
  USING (
    asset_id IN (
      SELECT id FROM assets WHERE user_id = (SELECT id FROM users WHERE openId = current_user_id())
    )
  );

-- RLS Policies for project_versions
CREATE POLICY "Users can view their own project versions"
  ON project_versions FOR SELECT
  USING (user_id = (SELECT id FROM users WHERE openId = current_user_id()));

CREATE POLICY "Users can create project versions"
  ON project_versions FOR INSERT
  WITH CHECK (user_id = (SELECT id FROM users WHERE openId = current_user_id()));
