import { createClient } from "@supabase/supabase-js";
import { ENV } from "./_core/env";

let supabaseClient: ReturnType<typeof createClient> | null = null;

export function getSupabaseClient() {
  if (!supabaseClient && ENV.supabaseUrl && ENV.supabaseAnonKey) {
    supabaseClient = createClient(ENV.supabaseUrl, ENV.supabaseAnonKey);
  }
  return supabaseClient;
}

export async function getSupabaseAdminClient() {
  // For admin operations, we would use the service role key
  // For now, we'll use the anon key with RLS policies handling permissions
  return getSupabaseClient();
}

export type Database = {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          status: "draft" | "in_progress" | "completed" | "archived";
          thumbnail_url: string | null;
          metadata: Record<string, unknown>;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
          status?: "draft" | "in_progress" | "completed" | "archived";
          thumbnail_url?: string | null;
          metadata?: Record<string, unknown>;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string | null;
          status?: "draft" | "in_progress" | "completed" | "archived";
          thumbnail_url?: string | null;
          metadata?: Record<string, unknown>;
          created_at?: string;
          updated_at?: string;
        };
      };
      assets: {
        Row: {
          id: string;
          project_id: string | null;
          user_id: string;
          name: string;
          type: "video" | "image" | "audio" | "document";
          storage_url: string;
          storage_key: string;
          mime_type: string | null;
          file_size: number | null;
          duration_seconds: number | null;
          width: number | null;
          height: number | null;
          metadata: Record<string, unknown>;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id?: string | null;
          user_id: string;
          name: string;
          type: "video" | "image" | "audio" | "document";
          storage_url: string;
          storage_key: string;
          mime_type?: string | null;
          file_size?: number | null;
          duration_seconds?: number | null;
          width?: number | null;
          height?: number | null;
          metadata?: Record<string, unknown>;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string | null;
          user_id?: string;
          name?: string;
          type?: "video" | "image" | "audio" | "document";
          storage_url?: string;
          storage_key?: string;
          mime_type?: string | null;
          file_size?: number | null;
          duration_seconds?: number | null;
          width?: number | null;
          height?: number | null;
          metadata?: Record<string, unknown>;
          created_at?: string;
          updated_at?: string;
        };
      };
      collections: {
        Row: {
          id: string;
          project_id: string | null;
          user_id: string;
          name: string;
          description: string | null;
          color: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id?: string | null;
          user_id: string;
          name: string;
          description?: string | null;
          color?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string | null;
          user_id?: string;
          name?: string;
          description?: string | null;
          color?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      asset_collections: {
        Row: {
          id: string;
          asset_id: string;
          collection_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          asset_id: string;
          collection_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          asset_id?: string;
          collection_id?: string;
          created_at?: string;
        };
      };
      project_versions: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          version_number: number;
          snapshot: Record<string, unknown>;
          description: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          version_number: number;
          snapshot: Record<string, unknown>;
          description?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          version_number?: number;
          snapshot?: Record<string, unknown>;
          description?: string | null;
          created_at?: string;
        };
      };
    };
  };
};
