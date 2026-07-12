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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      agg_daily_browsers: {
        Row: {
          browser: string
          day: string
          site_id: string
          visitors: number
          visits: number
        }
        Insert: {
          browser: string
          day: string
          site_id: string
          visitors?: number
          visits?: number
        }
        Update: {
          browser?: string
          day?: string
          site_id?: string
          visitors?: number
          visits?: number
        }
        Relationships: [
          {
            foreignKeyName: "agg_daily_browsers_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      agg_daily_countries: {
        Row: {
          country: string
          day: string
          site_id: string
          visitors: number
          visits: number
        }
        Insert: {
          country: string
          day: string
          site_id: string
          visitors?: number
          visits?: number
        }
        Update: {
          country?: string
          day?: string
          site_id?: string
          visitors?: number
          visits?: number
        }
        Relationships: [
          {
            foreignKeyName: "agg_daily_countries_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      agg_daily_devices: {
        Row: {
          day: string
          device: string
          site_id: string
          visitors: number
          visits: number
        }
        Insert: {
          day: string
          device: string
          site_id: string
          visitors?: number
          visits?: number
        }
        Update: {
          day?: string
          device?: string
          site_id?: string
          visitors?: number
          visits?: number
        }
        Relationships: [
          {
            foreignKeyName: "agg_daily_devices_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      agg_daily_pageviews: {
        Row: {
          day: string
          path: string
          site_id: string
          views: number
          visitors: number
        }
        Insert: {
          day: string
          path: string
          site_id: string
          views?: number
          visitors?: number
        }
        Update: {
          day?: string
          path?: string
          site_id?: string
          views?: number
          visitors?: number
        }
        Relationships: [
          {
            foreignKeyName: "agg_daily_pageviews_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      agg_daily_referrers: {
        Row: {
          day: string
          referrer_host: string
          site_id: string
          source_type: string
          visitors: number
          visits: number
        }
        Insert: {
          day: string
          referrer_host: string
          site_id: string
          source_type?: string
          visitors?: number
          visits?: number
        }
        Update: {
          day?: string
          referrer_host?: string
          site_id?: string
          source_type?: string
          visitors?: number
          visits?: number
        }
        Relationships: [
          {
            foreignKeyName: "agg_daily_referrers_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      agg_daily_utm: {
        Row: {
          day: string
          site_id: string
          utm_campaign: string
          utm_medium: string
          utm_source: string
          visitors: number
          visits: number
        }
        Insert: {
          day: string
          site_id: string
          utm_campaign?: string
          utm_medium?: string
          utm_source?: string
          visitors?: number
          visits?: number
        }
        Update: {
          day?: string
          site_id?: string
          utm_campaign?: string
          utm_medium?: string
          utm_source?: string
          visitors?: number
          visits?: number
        }
        Relationships: [
          {
            foreignKeyName: "agg_daily_utm_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      agg_daily_visitors: {
        Row: {
          day: string
          pageviews: number
          sessions: number
          site_id: string
          visitors: number
        }
        Insert: {
          day: string
          pageviews?: number
          sessions?: number
          site_id: string
          visitors?: number
        }
        Update: {
          day?: string
          pageviews?: number
          sessions?: number
          site_id?: string
          visitors?: number
        }
        Relationships: [
          {
            foreignKeyName: "agg_daily_visitors_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      agg_hourly_traffic: {
        Row: {
          events_count: number
          hour_ts: string
          pageviews: number
          sessions: number
          site_id: string
          visitors: number
        }
        Insert: {
          events_count?: number
          hour_ts: string
          pageviews?: number
          sessions?: number
          site_id: string
          visitors?: number
        }
        Update: {
          events_count?: number
          hour_ts?: string
          pageviews?: number
          sessions?: number
          site_id?: string
          visitors?: number
        }
        Relationships: [
          {
            foreignKeyName: "agg_hourly_traffic_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_sessions: {
        Row: {
          browser: string | null
          browser_version: string | null
          country: string | null
          device: string | null
          duration_sec: number
          ended_at: string | null
          entry_path: string | null
          events_count: number
          exit_path: string | null
          is_bounce: boolean
          is_returning: boolean
          language: string | null
          last_event_at: string
          os: string | null
          pageviews: number
          referrer: string | null
          referrer_host: string | null
          region: string | null
          session_id: string
          site_id: string
          source_type: string | null
          started_at: string
          timezone: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          visitor_id: string
        }
        Insert: {
          browser?: string | null
          browser_version?: string | null
          country?: string | null
          device?: string | null
          duration_sec?: number
          ended_at?: string | null
          entry_path?: string | null
          events_count?: number
          exit_path?: string | null
          is_bounce?: boolean
          is_returning?: boolean
          language?: string | null
          last_event_at: string
          os?: string | null
          pageviews?: number
          referrer?: string | null
          referrer_host?: string | null
          region?: string | null
          session_id: string
          site_id: string
          source_type?: string | null
          started_at: string
          timezone?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          visitor_id: string
        }
        Update: {
          browser?: string | null
          browser_version?: string | null
          country?: string | null
          device?: string | null
          duration_sec?: number
          ended_at?: string | null
          entry_path?: string | null
          events_count?: number
          exit_path?: string | null
          is_bounce?: boolean
          is_returning?: boolean
          language?: string | null
          last_event_at?: string
          os?: string | null
          pageviews?: number
          referrer?: string | null
          referrer_host?: string | null
          region?: string | null
          session_id?: string
          site_id?: string
          source_type?: string | null
          started_at?: string
          timezone?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analytics_sessions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_visitors: {
        Row: {
          browser: string | null
          country: string | null
          device: string | null
          first_seen: string
          last_seen: string
          os: string | null
          site_id: string
          total_events: number
          total_pageviews: number
          total_sessions: number
          visitor_id: string
        }
        Insert: {
          browser?: string | null
          country?: string | null
          device?: string | null
          first_seen: string
          last_seen: string
          os?: string | null
          site_id: string
          total_events?: number
          total_pageviews?: number
          total_sessions?: number
          visitor_id: string
        }
        Update: {
          browser?: string | null
          country?: string | null
          device?: string | null
          first_seen?: string
          last_seen?: string
          os?: string | null
          site_id?: string
          total_events?: number
          total_pageviews?: number
          total_sessions?: number
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analytics_visitors_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      early_access_signups: {
        Row: {
          created_at: string
          email: string
          feature: string | null
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          feature?: string | null
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          feature?: string | null
          id?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          created_at: string
          data: Json | null
          element: string | null
          external_session_id: string | null
          id: string
          metadata: Json | null
          path: string | null
          session_id: string | null
          site_id: string
          timestamp: string
          type: Database["public"]["Enums"]["event_type"]
        }
        Insert: {
          created_at?: string
          data?: Json | null
          element?: string | null
          external_session_id?: string | null
          id?: string
          metadata?: Json | null
          path?: string | null
          session_id?: string | null
          site_id: string
          timestamp?: string
          type: Database["public"]["Enums"]["event_type"]
        }
        Update: {
          created_at?: string
          data?: Json | null
          element?: string | null
          external_session_id?: string | null
          id?: string
          metadata?: Json | null
          path?: string | null
          session_id?: string | null
          site_id?: string
          timestamp?: string
          type?: Database["public"]["Enums"]["event_type"]
        }
        Relationships: [
          {
            foreignKeyName: "events_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      ingestion_dlq: {
        Row: {
          created_at: string
          error: Json | null
          id: string
          payload: Json
          reason: string
          site_id: string | null
          stage: string
        }
        Insert: {
          created_at?: string
          error?: Json | null
          id?: string
          payload: Json
          reason: string
          site_id?: string | null
          stage: string
        }
        Update: {
          created_at?: string
          error?: Json | null
          id?: string
          payload?: Json
          reason?: string
          site_id?: string | null
          stage?: string
        }
        Relationships: []
      }
      ingestion_metrics: {
        Row: {
          accepted: number
          avg_latency_ms: number | null
          bucket_ts: string
          created_at: string
          duplicates: number
          id: string
          received: number
          rejected: number
          site_id: string | null
          validation_errors: number
        }
        Insert: {
          accepted?: number
          avg_latency_ms?: number | null
          bucket_ts: string
          created_at?: string
          duplicates?: number
          id?: string
          received?: number
          rejected?: number
          site_id?: string | null
          validation_errors?: number
        }
        Update: {
          accepted?: number
          avg_latency_ms?: number | null
          bucket_ts?: string
          created_at?: string
          duplicates?: number
          id?: string
          received?: number
          rejected?: number
          site_id?: string | null
          validation_errors?: number
        }
        Relationships: [
          {
            foreignKeyName: "ingestion_metrics_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          role: Database["public"]["Enums"]["team_role"]
          team_id: string
          token: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by: string
          role?: Database["public"]["Enums"]["team_role"]
          team_id: string
          token?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          role?: Database["public"]["Enums"]["team_role"]
          team_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          bucket_key: string
          count: number
          window_start: string
        }
        Insert: {
          bucket_key: string
          count?: number
          window_start: string
        }
        Update: {
          bucket_key?: string
          count?: number
          window_start?: string
        }
        Relationships: []
      }
      raw_events: {
        Row: {
          api_version: string
          browser: string | null
          browser_version: string | null
          country: string | null
          device: string | null
          device_id: string
          environment: string
          event_category: Database["public"]["Enums"]["event_category"]
          event_id: string
          event_name: string
          event_ts: string
          event_type: string
          id: string
          ip_hash: string | null
          language: string | null
          level: string | null
          metadata: Json
          os: string | null
          os_version: string | null
          page_title: string | null
          path: string | null
          properties: Json
          received_at: string
          referrer: string | null
          region: string | null
          schema_version: number
          sdk_name: string | null
          sdk_version: string | null
          session_id: string
          site_id: string
          team_id: string
          timezone: string | null
          url: string | null
          user_agent: string | null
          user_id: string | null
          visitor_id: string
        }
        Insert: {
          api_version?: string
          browser?: string | null
          browser_version?: string | null
          country?: string | null
          device?: string | null
          device_id: string
          environment?: string
          event_category?: Database["public"]["Enums"]["event_category"]
          event_id: string
          event_name: string
          event_ts: string
          event_type: string
          id?: string
          ip_hash?: string | null
          language?: string | null
          level?: string | null
          metadata?: Json
          os?: string | null
          os_version?: string | null
          page_title?: string | null
          path?: string | null
          properties?: Json
          received_at?: string
          referrer?: string | null
          region?: string | null
          schema_version?: number
          sdk_name?: string | null
          sdk_version?: string | null
          session_id: string
          site_id: string
          team_id: string
          timezone?: string | null
          url?: string | null
          user_agent?: string | null
          user_id?: string | null
          visitor_id: string
        }
        Update: {
          api_version?: string
          browser?: string | null
          browser_version?: string | null
          country?: string | null
          device?: string | null
          device_id?: string
          environment?: string
          event_category?: Database["public"]["Enums"]["event_category"]
          event_id?: string
          event_name?: string
          event_ts?: string
          event_type?: string
          id?: string
          ip_hash?: string | null
          language?: string | null
          level?: string | null
          metadata?: Json
          os?: string | null
          os_version?: string | null
          page_title?: string | null
          path?: string | null
          properties?: Json
          received_at?: string
          referrer?: string | null
          region?: string | null
          schema_version?: number
          sdk_name?: string | null
          sdk_version?: string | null
          session_id?: string
          site_id?: string
          team_id?: string
          timezone?: string | null
          url?: string | null
          user_agent?: string | null
          user_id?: string | null
          visitor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "raw_events_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "raw_events_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions: {
        Row: {
          country: string | null
          device_type: string | null
          ended_at: string | null
          id: string
          pageviews: number
          session_id: string
          site_id: string
          started_at: string
          user_agent: string | null
        }
        Insert: {
          country?: string | null
          device_type?: string | null
          ended_at?: string | null
          id?: string
          pageviews?: number
          session_id: string
          site_id: string
          started_at?: string
          user_agent?: string | null
        }
        Update: {
          country?: string | null
          device_type?: string | null
          ended_at?: string | null
          id?: string
          pageviews?: number
          session_id?: string
          site_id?: string
          started_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sessions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "sites"
            referencedColumns: ["id"]
          },
        ]
      }
      sites: {
        Row: {
          created_at: string
          domain: string
          id: string
          name: string
          settings: Json | null
          team_id: string
          tracking_key: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          domain: string
          id?: string
          name: string
          settings?: Json | null
          team_id: string
          tracking_key?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          domain?: string
          id?: string
          name?: string
          settings?: Json | null
          team_id?: string
          tracking_key?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sites_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          id: string
          invited_email: string | null
          joined_at: string
          role: Database["public"]["Enums"]["team_role"]
          team_id: string
          user_id: string
        }
        Insert: {
          id?: string
          invited_email?: string | null
          joined_at?: string
          role?: Database["public"]["Enums"]["team_role"]
          team_id: string
          user_id: string
        }
        Update: {
          id?: string
          invited_email?: string | null
          joined_at?: string
          role?: Database["public"]["Enums"]["team_role"]
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_user_id: string
          plan: Database["public"]["Enums"]["plan_type"]
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          owner_user_id: string
          plan?: Database["public"]["Enums"]["plan_type"]
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_user_id?: string
          plan?: Database["public"]["Enums"]["plan_type"]
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_invitation: { Args: { _token: string }; Returns: string }
      check_rate_limit: {
        Args: { _key: string; _max: number; _window_seconds: number }
        Returns: boolean
      }
      get_invitation_by_token: {
        Args: { _token: string }
        Returns: {
          accepted_at: string
          email: string
          expires_at: string
          id: string
          role: Database["public"]["Enums"]["team_role"]
          team_name: string
        }[]
      }
      has_team_role: {
        Args: {
          _role: Database["public"]["Enums"]["team_role"]
          _team_id: string
          _user_id: string
        }
        Returns: boolean
      }
      is_team_member: {
        Args: { _team_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      event_category:
        | "interaction"
        | "navigation"
        | "performance"
        | "network"
        | "error"
        | "replay"
        | "heatmap"
        | "session"
        | "feature"
        | "system"
        | "custom"
      event_type:
        | "pageview"
        | "click"
        | "form_submit"
        | "error"
        | "network"
        | "custom"
        | "session_start"
      plan_type: "free" | "pro" | "team"
      team_role: "owner" | "admin" | "viewer"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      event_category: [
        "interaction",
        "navigation",
        "performance",
        "network",
        "error",
        "replay",
        "heatmap",
        "session",
        "feature",
        "system",
        "custom",
      ],
      event_type: [
        "pageview",
        "click",
        "form_submit",
        "error",
        "network",
        "custom",
        "session_start",
      ],
      plan_type: ["free", "pro", "team"],
      team_role: ["owner", "admin", "viewer"],
    },
  },
} as const
