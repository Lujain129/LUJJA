export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: number
          metadata: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: never
          metadata?: NonNullable<Json>
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: never
          metadata?: NonNullable<Json>
        }
        Relationships: []
      }
      admin_invites: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          invited_by: string | null
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id?: string
          invited_by?: string | null
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          invited_by?: string | null
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          description_ar: string
          description_en: string
          id: string
          name_ar: string
          name_en: string
          published: boolean
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description_ar?: string
          description_en?: string
          id?: string
          name_ar: string
          name_en: string
          published?: boolean
          slug: string
        }
        Update: {
          created_at?: string
          description_ar?: string
          description_en?: string
          id?: string
          name_ar?: string
          name_en?: string
          published?: boolean
          slug?: string
        }
        Relationships: []
      }
      cities: {
        Row: {
          country_id: string
          cover_image_url: string | null
          created_at: string
          created_by: string | null
          description_ar: string
          description_en: string
          id: string
          image_credit: string | null
          name_ar: string
          name_en: string
          published: boolean
          slug: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          country_id: string
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          description_ar: string
          description_en: string
          id?: string
          image_credit?: string | null
          name_ar: string
          name_en: string
          published?: boolean
          slug: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          country_id?: string
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          description_ar?: string
          description_en?: string
          id?: string
          image_credit?: string | null
          name_ar?: string
          name_en?: string
          published?: boolean
          slug?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cities_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      content_revisions: {
        Row: {
          created_at: string
          created_by: string
          entity_id: string
          entity_type: string
          id: string
          payload: NonNullable<Json>
          review_note: string | null
          review_status: string
          reviewed_at: string | null
          reviewed_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          entity_id: string
          entity_type: string
          id?: string
          payload: NonNullable<Json>
          review_note?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          entity_id?: string
          entity_type?: string
          id?: string
          payload?: NonNullable<Json>
          review_note?: string | null
          review_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_revisions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_revisions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_sources: {
        Row: {
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          source_title: string
          source_type: string
          supported_claims_ar: string
          supported_claims_en: string
          url: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          source_title: string
          source_type: string
          supported_claims_ar: string
          supported_claims_en: string
          url: string
          verified_at: string
        }
        Update: {
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          source_title?: string
          source_type?: string
          supported_claims_ar?: string
          supported_claims_en?: string
          url?: string
          verified_at?: string
        }
        Relationships: []
      }
      countries: {
        Row: {
          cover_image_url: string | null
          created_at: string
          created_by: string | null
          cultural_intro_ar: string
          cultural_intro_en: string
          description_ar: string
          description_en: string
          id: string
          image_credit: string | null
          name_ar: string
          name_en: string
          published: boolean
          slug: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          cultural_intro_ar: string
          cultural_intro_en: string
          description_ar: string
          description_en: string
          id?: string
          image_credit?: string | null
          name_ar: string
          name_en: string
          published?: boolean
          slug: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          cultural_intro_ar?: string
          cultural_intro_en?: string
          description_ar?: string
          description_en?: string
          id?: string
          image_credit?: string | null
          name_ar?: string
          name_en?: string
          published?: boolean
          slug?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          landmark_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          landmark_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          landmark_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_landmark_id_fkey"
            columns: ["landmark_id"]
            isOneToOne: false
            referencedRelation: "landmarks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      landmark_images: {
        Row: {
          alt_ar: string
          alt_en: string
          created_at: string
          credit: string
          id: string
          landmark_id: string
          license: string
          sort_order: number
          source_url: string
          url: string
        }
        ComputedFields: never
        Insert: {
          alt_ar: string
          alt_en: string
          created_at?: string
          credit: string
          id?: string
          landmark_id: string
          license: string
          sort_order?: number
          source_url: string
          url: string
        }
        Update: {
          alt_ar?: string
          alt_en?: string
          created_at?: string
          credit?: string
          id?: string
          landmark_id?: string
          license?: string
          sort_order?: number
          source_url?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "landmark_images_landmark_id_fkey"
            columns: ["landmark_id"]
            isOneToOne: false
            referencedRelation: "landmarks"
            referencedColumns: ["id"]
          },
        ]
      }
      landmarks: {
        Row: {
          address_ar: string | null
          address_en: string | null
          architecture_ar: string
          architecture_en: string
          category_id: string
          city_id: string
          cover_image_alt_ar: string | null
          cover_image_alt_en: string | null
          cover_image_url: string | null
          created_at: string
          created_by: string | null
          cultural_significance_ar: string
          cultural_significance_en: string
          experience_type: string
          featured: boolean
          hidden_gem: boolean
          history_ar: string
          history_en: string
          id: string
          image_credit: string | null
          image_license: string | null
          image_source_url: string | null
          intro_ar: string
          intro_en: string
          latitude: number
          longitude: number
          name_ar: string
          name_en: string
          published_at: string | null
          published_by: string | null
          reviewed_by: string | null
          slug: string
          status: Database["public"]["Enums"]["content_status"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          address_ar?: string | null
          address_en?: string | null
          architecture_ar: string
          architecture_en: string
          category_id: string
          city_id: string
          cover_image_alt_ar?: string | null
          cover_image_alt_en?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          cultural_significance_ar: string
          cultural_significance_en: string
          experience_type: string
          featured?: boolean
          hidden_gem?: boolean
          history_ar: string
          history_en: string
          id?: string
          image_credit?: string | null
          image_license?: string | null
          image_source_url?: string | null
          intro_ar: string
          intro_en: string
          latitude: number
          longitude: number
          name_ar: string
          name_en: string
          published_at?: string | null
          published_by?: string | null
          reviewed_by?: string | null
          slug: string
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          address_ar?: string | null
          address_en?: string | null
          architecture_ar?: string
          architecture_en?: string
          category_id?: string
          city_id?: string
          cover_image_alt_ar?: string | null
          cover_image_alt_en?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          cultural_significance_ar?: string
          cultural_significance_en?: string
          experience_type?: string
          featured?: boolean
          hidden_gem?: boolean
          history_ar?: string
          history_en?: string
          id?: string
          image_credit?: string | null
          image_license?: string | null
          image_source_url?: string | null
          intro_ar?: string
          intro_en?: string
          latitude?: number
          longitude?: number
          name_ar?: string
          name_en?: string
          published_at?: string | null
          published_by?: string | null
          reviewed_by?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "landmarks_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "landmarks_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      media_library: {
        Row: {
          alt_ar: string
          alt_en: string
          created_at: string
          credit: string
          id: string
          is_public: boolean
          license: string
          mime_type: string
          public_url: string
          size_bytes: number
          storage_path: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          alt_ar: string
          alt_en: string
          created_at?: string
          credit?: string
          id?: string
          is_public?: boolean
          license?: string
          mime_type: string
          public_url: string
          size_bytes: number
          storage_path: string
          uploaded_by?: string | null
        }
        Update: {
          alt_ar?: string
          alt_en?: string
          created_at?: string
          credit?: string
          id?: string
          is_public?: boolean
          license?: string
          mime_type?: string
          public_url?: string
          size_bytes?: number
          storage_path?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          deletion_requested_at: string | null
          full_name: string
          id: string
          preferred_language: string
          privacy_settings: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deletion_requested_at?: string | null
          full_name: string
          id: string
          preferred_language?: string
          privacy_settings?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          created_at?: string
          deletion_requested_at?: string | null
          full_name?: string
          id?: string
          preferred_language?: string
          privacy_settings?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      saved_stories: {
        Row: {
          created_at: string
          story_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          story_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          story_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_stories_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_stories_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      stories: {
        Row: {
          author_name: string
          category_id: string
          content_ar: string
          content_en: string
          cover_image_alt_ar: string | null
          cover_image_alt_en: string | null
          cover_image_url: string | null
          created_at: string
          created_by: string | null
          excerpt_ar: string
          excerpt_en: string
          featured: boolean
          id: string
          image_credit: string | null
          image_license: string | null
          image_source_url: string | null
          published_at: string | null
          published_by: string | null
          reviewed_by: string | null
          slug: string
          status: Database["public"]["Enums"]["content_status"]
          title_ar: string
          title_en: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          author_name: string
          category_id: string
          content_ar: string
          content_en: string
          cover_image_alt_ar?: string | null
          cover_image_alt_en?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          excerpt_ar: string
          excerpt_en: string
          featured?: boolean
          id?: string
          image_credit?: string | null
          image_license?: string | null
          image_source_url?: string | null
          published_at?: string | null
          published_by?: string | null
          reviewed_by?: string | null
          slug: string
          status?: Database["public"]["Enums"]["content_status"]
          title_ar: string
          title_en: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          author_name?: string
          category_id?: string
          content_ar?: string
          content_en?: string
          cover_image_alt_ar?: string | null
          cover_image_alt_en?: string | null
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          excerpt_ar?: string
          excerpt_en?: string
          featured?: boolean
          id?: string
          image_credit?: string | null
          image_license?: string | null
          image_source_url?: string | null
          published_at?: string | null
          published_by?: string | null
          reviewed_by?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["content_status"]
          title_ar?: string
          title_en?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "stories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "story_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      story_categories: {
        Row: {
          id: string
          kind: string
          name_ar: string
          name_en: string
          published: boolean
          slug: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          kind: string
          name_ar: string
          name_en: string
          published?: boolean
          slug: string
        }
        Update: {
          id?: string
          kind?: string
          name_ar?: string
          name_en?: string
          published?: boolean
          slug?: string
        }
        Relationships: []
      }
      story_images: {
        Row: {
          alt_ar: string
          alt_en: string
          credit: string
          id: string
          license: string
          sort_order: number
          source_url: string
          story_id: string
          url: string
        }
        ComputedFields: never
        Insert: {
          alt_ar: string
          alt_en: string
          credit: string
          id?: string
          license: string
          sort_order?: number
          source_url: string
          story_id: string
          url: string
        }
        Update: {
          alt_ar?: string
          alt_en?: string
          credit?: string
          id?: string
          license?: string
          sort_order?: number
          source_url?: string
          story_id?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_images_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      story_landmarks: {
        Row: {
          landmark_id: string
          story_id: string
        }
        ComputedFields: never
        Insert: {
          landmark_id: string
          story_id: string
        }
        Update: {
          landmark_id?: string
          story_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_landmarks_landmark_id_fkey"
            columns: ["landmark_id"]
            isOneToOne: false
            referencedRelation: "landmarks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_landmarks_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
      }
      tours: {
        Row: {
          availability_ar: string | null
          availability_en: string | null
          booking_url: string
          created_at: string
          created_by: string | null
          description_ar: string
          description_en: string
          duration_ar: string
          duration_en: string
          featured: boolean
          id: string
          landmark_id: string
          language_ar: string
          language_en: string
          last_verified_at: string
          name_ar: string
          name_en: string
          operator_name: string
          price_text_ar: string | null
          price_text_en: string | null
          published_by: string | null
          reviewed_by: string | null
          slug: string
          status: Database["public"]["Enums"]["content_status"]
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          availability_ar?: string | null
          availability_en?: string | null
          booking_url: string
          created_at?: string
          created_by?: string | null
          description_ar: string
          description_en: string
          duration_ar: string
          duration_en: string
          featured?: boolean
          id?: string
          landmark_id: string
          language_ar: string
          language_en: string
          last_verified_at: string
          name_ar: string
          name_en: string
          operator_name: string
          price_text_ar?: string | null
          price_text_en?: string | null
          published_by?: string | null
          reviewed_by?: string | null
          slug: string
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          availability_ar?: string | null
          availability_en?: string | null
          booking_url?: string
          created_at?: string
          created_by?: string | null
          description_ar?: string
          description_en?: string
          duration_ar?: string
          duration_en?: string
          featured?: boolean
          id?: string
          landmark_id?: string
          language_ar?: string
          language_en?: string
          last_verified_at?: string
          name_ar?: string
          name_en?: string
          operator_name?: string
          price_text_ar?: string | null
          price_text_en?: string | null
          published_by?: string | null
          reviewed_by?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["content_status"]
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tours_landmark_id_fkey"
            columns: ["landmark_id"]
            isOneToOne: false
            referencedRelation: "landmarks"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      visitor_info: {
        Row: {
          accessibility_ar: string | null
          accessibility_en: string | null
          landmark_id: string
          official_website: string | null
          opening_hours_ar: string | null
          opening_hours_en: string | null
          suggested_duration_ar: string | null
          suggested_duration_en: string | null
          ticket_price_ar: string | null
          ticket_price_en: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          accessibility_ar?: string | null
          accessibility_en?: string | null
          landmark_id: string
          official_website?: string | null
          opening_hours_ar?: string | null
          opening_hours_en?: string | null
          suggested_duration_ar?: string | null
          suggested_duration_en?: string | null
          ticket_price_ar?: string | null
          ticket_price_en?: string | null
          verified_at?: string | null
        }
        Update: {
          accessibility_ar?: string | null
          accessibility_en?: string | null
          landmark_id?: string
          official_website?: string | null
          opening_hours_ar?: string | null
          opening_hours_en?: string | null
          suggested_duration_ar?: string | null
          suggested_duration_en?: string | null
          ticket_price_ar?: string | null
          ticket_price_en?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "visitor_info_landmark_id_fkey"
            columns: ["landmark_id"]
            isOneToOne: true
            referencedRelation: "landmarks"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_content_revision: {
        Args: { _revision_id: string }
        Returns: string
      }
      claim_admin_invite: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_content_editor: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_verified_member: { Args: Record<PropertyKey, never>; Returns: boolean }
      manage_landmark_photos: {
        Args: { _action: string; _landmark_id: string; _payload?: Json }
        Returns: string
      }
    }
    Enums: {
      app_role: "super_admin" | "editor"
      content_status:
        | "draft"
        | "pending_review"
        | "needs_changes"
        | "published"
        | "archived"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["super_admin", "editor"],
      content_status: [
        "draft",
        "pending_review",
        "needs_changes",
        "published",
        "archived",
      ],
    },
  },
} as const
