export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type RecordTag = 'Important' | 'Urgent' | 'Not Urgent'

export interface Database {
  public: {
    Tables: {
      records: {
        Row: {
          id: string
          title: string
          icon: string
          icon_color: string
          created_at: string
          updated_at: string
          record_count: number
          note: string | null
          tag: RecordTag
          position: number
          audio_url: string | null
          audio_filename: string | null
          audio_duration: number | null
          audio_size: number | null
          audio_type: string | null
          transcript: string | null
          transcript_confidence: number | null
          transcript_language: string | null
          summary: string | null
          keywords: string[] | null
          topics: string[] | null
          processing_status: string | null
          processing_progress: number | null
          processing_error: string | null
          recording_method: string | null
          recording_device: string | null
          recording_quality: string | null
        }
        Insert: {
          id?: string
          title: string
          icon: string
          icon_color: string
          created_at?: string
          updated_at?: string
          record_count?: number
          note?: string | null
          tag?: RecordTag
          position?: number
          audio_url?: string | null
          audio_filename?: string | null
          audio_duration?: number | null
          audio_size?: number | null
          audio_type?: string | null
          transcript?: string | null
          transcript_confidence?: number | null
          transcript_language?: string | null
          summary?: string | null
          keywords?: string[] | null
          topics?: string[] | null
          processing_status?: string | null
          processing_progress?: number | null
          processing_error?: string | null
          recording_method?: string | null
          recording_device?: string | null
          recording_quality?: string | null
        }
        Update: {
          id?: string
          title?: string
          icon?: string
          icon_color?: string
          created_at?: string
          updated_at?: string
          record_count?: number
          note?: string | null
          tag?: RecordTag
          position?: number
          audio_url?: string | null
          audio_filename?: string | null
          audio_duration?: number | null
          audio_size?: number | null
          audio_type?: string | null
          transcript?: string | null
          transcript_confidence?: number | null
          transcript_language?: string | null
          summary?: string | null
          keywords?: string[] | null
          topics?: string[] | null
          processing_status?: string | null
          processing_progress?: number | null
          processing_error?: string | null
          recording_method?: string | null
          recording_device?: string | null
          recording_quality?: string | null
        }
      }
      chat_messages: {
        Row: {
          id: string
          record_id: string
          role: 'user' | 'assistant'
          content: string
          timestamp: string
          audio_input: boolean
          original_audio_url: string | null
          speech_confidence: number | null
          model_used: string | null
          token_usage: number | null
          response_time: number | null
          status: 'sending' | 'sent' | 'received' | 'error'
          error_message: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          record_id: string
          role: 'user' | 'assistant'
          content: string
          timestamp?: string
          audio_input?: boolean
          original_audio_url?: string | null
          speech_confidence?: number | null
          model_used?: string | null
          token_usage?: number | null
          response_time?: number | null
          status?: 'sending' | 'sent' | 'received' | 'error'
          error_message?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          record_id?: string
          role?: 'user' | 'assistant'
          content?: string
          timestamp?: string
          audio_input?: boolean
          original_audio_url?: string | null
          speech_confidence?: number | null
          model_used?: string | null
          token_usage?: number | null
          response_time?: number | null
          status?: 'sending' | 'sent' | 'received' | 'error'
          error_message?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      chat_sessions: {
        Row: {
          id: string
          record_id: string
          started_at: string
          last_activity: string
          message_count: number
          total_tokens_used: number
          context_summary: string | null
          session_title: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          record_id: string
          started_at?: string
          last_activity?: string
          message_count?: number
          total_tokens_used?: number
          context_summary?: string | null
          session_title?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          record_id?: string
          started_at?: string
          last_activity?: string
          message_count?: number
          total_tokens_used?: number
          context_summary?: string | null
          session_title?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Convenience type for record operations
export type Record = Database['public']['Tables']['records']['Row']
export type InsertRecord = Database['public']['Tables']['records']['Insert']
export type UpdateRecord = Database['public']['Tables']['records']['Update']

// Convenience types for chat operations
export type ChatMessageRow = Database['public']['Tables']['chat_messages']['Row']
export type InsertChatMessage = Database['public']['Tables']['chat_messages']['Insert']
export type UpdateChatMessage = Database['public']['Tables']['chat_messages']['Update']

export type ChatSessionRow = Database['public']['Tables']['chat_sessions']['Row']
export type InsertChatSession = Database['public']['Tables']['chat_sessions']['Insert']
export type UpdateChatSession = Database['public']['Tables']['chat_sessions']['Update']