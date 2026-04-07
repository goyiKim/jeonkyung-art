// ============================================================
//  jeonkyung-art  |  Types
// ============================================================

// ─── JSON primitive ───────────────────────────────────────────────────────────

export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

// ─── DB Enums ────────────────────────────────────────────────────────────────

export type ExhibitionStatus = 'draft' | 'upcoming' | 'ongoing' | 'ended'

// ─── Award (artworks.awards jsonb 원소) ──────────────────────────────────────

export interface Award {
  title: string
  title_en?: string
  year: number
  organization: string
}

// ============================================================
//  Supabase Database 타입 (typed client용)
//  — Row: DB에서 읽어올 때
//  — Insert: INSERT 시 필요한 필드
//  — Update: UPDATE 시 (모두 optional)
// ============================================================

export interface Database {
  public: {
    Tables: {
      // ── series ───────────────────────────────────────────
      series: {
        Row: {
          id: string
          name: string
          name_en: string | null
          description: string | null
          description_en: string | null
          order_index: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          name_en?: string | null
          description?: string | null
          description_en?: string | null
          order_index?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          name_en?: string | null
          description?: string | null
          description_en?: string | null
          order_index?: number
          updated_at?: string
        }
      }

      // ── artworks ─────────────────────────────────────────
      artworks: {
        Row: {
          id: string
          title: string
          title_en: string | null
          series_id: string | null
          year: number | null
          width: number | null
          height: number | null
          medium: string
          medium_en: string | null
          price: number | null
          price_visible: boolean
          description: string | null
          description_en: string | null
          image_url: string | null
          thumbnail_url: string | null
          is_sold: boolean
          is_published: boolean
          order_index: number
          awards: Json           // 실제 값은 Award[]
          qr_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          title_en?: string | null
          series_id?: string | null
          year?: number | null
          width?: number | null
          height?: number | null
          medium?: string
          medium_en?: string | null
          price?: number | null
          price_visible?: boolean
          description?: string | null
          description_en?: string | null
          image_url?: string | null
          thumbnail_url?: string | null
          is_sold?: boolean
          is_published?: boolean
          order_index?: number
          awards?: Json
          qr_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          title_en?: string | null
          series_id?: string | null
          year?: number | null
          width?: number | null
          height?: number | null
          medium?: string
          medium_en?: string | null
          price?: number | null
          price_visible?: boolean
          description?: string | null
          description_en?: string | null
          image_url?: string | null
          thumbnail_url?: string | null
          is_sold?: boolean
          is_published?: boolean
          order_index?: number
          awards?: Json
          qr_url?: string | null
          updated_at?: string
        }
      }

      // ── exhibitions ───────────────────────────────────────
      exhibitions: {
        Row: {
          id: string
          slug: string
          title: string
          title_en: string | null
          venue: string | null
          venue_en: string | null
          address: string | null
          start_date: string | null
          end_date: string | null
          description: string | null
          description_en: string | null
          status: ExhibitionStatus
          is_public: boolean
          cover_image_url: string | null
          qr_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          slug: string
          title: string
          title_en?: string | null
          venue?: string | null
          venue_en?: string | null
          address?: string | null
          start_date?: string | null
          end_date?: string | null
          description?: string | null
          description_en?: string | null
          status?: ExhibitionStatus
          is_public?: boolean
          cover_image_url?: string | null
          qr_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          slug?: string
          title?: string
          title_en?: string | null
          venue?: string | null
          venue_en?: string | null
          address?: string | null
          start_date?: string | null
          end_date?: string | null
          description?: string | null
          description_en?: string | null
          status?: ExhibitionStatus
          is_public?: boolean
          cover_image_url?: string | null
          qr_url?: string | null
          updated_at?: string
        }
      }

      // ── exhibition_artworks ───────────────────────────────
      exhibition_artworks: {
        Row: {
          id: string
          exhibition_id: string
          artwork_id: string
          display_order: number
          label: string | null
          wall_description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          exhibition_id: string
          artwork_id: string
          display_order?: number
          label?: string | null
          wall_description?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          exhibition_id?: string
          artwork_id?: string
          display_order?: number
          label?: string | null
          wall_description?: string | null
        }
      }
    }

    Enums: {
      exhibition_status: ExhibitionStatus
    }
  }
}

// ─── 테이블 Row 타입 별칭 (편의용) ──────────────────────────────────────────

export type SeriesRow        = Database['public']['Tables']['series']['Row']
export type ArtworkRow       = Database['public']['Tables']['artworks']['Row']
export type ExhibitionRow    = Database['public']['Tables']['exhibitions']['Row']
export type ExhibitionArtworkRow = Database['public']['Tables']['exhibition_artworks']['Row']

export type SeriesInsert        = Database['public']['Tables']['series']['Insert']
export type ArtworkInsert       = Database['public']['Tables']['artworks']['Insert']
export type ExhibitionInsert    = Database['public']['Tables']['exhibitions']['Insert']
export type ExhibitionArtworkInsert = Database['public']['Tables']['exhibition_artworks']['Insert']

export type SeriesUpdate        = Database['public']['Tables']['series']['Update']
export type ArtworkUpdate       = Database['public']['Tables']['artworks']['Update']
export type ExhibitionUpdate    = Database['public']['Tables']['exhibitions']['Update']
export type ExhibitionArtworkUpdate = Database['public']['Tables']['exhibition_artworks']['Update']

// ============================================================
//  비즈니스 레이어 타입
//  — awards 필드를 Json → Award[]로 좁히고
//  — 조인 결과(relations)를 포함한 편의 타입을 제공
// ============================================================

// ─── Series ──────────────────────────────────────────────────────────────────

export type Series = SeriesRow

// ─── Artwork ──────────────────────────────────────────────────────────────────

export type Artwork = Omit<ArtworkRow, 'awards'> & {
  awards: Award[]
}

/** series 조인 포함 */
export type ArtworkWithSeries = Artwork & {
  series: Series | null
}

// ─── ExhibitionArtwork ────────────────────────────────────────────────────────

export type ExhibitionArtwork = ExhibitionArtworkRow

/** artwork 조인 포함 (전시 페이지에서 사용) */
export type ExhibitionArtworkWithArtwork = ExhibitionArtwork & {
  artwork: Artwork
}

/** artwork + series 이중 조인 포함 */
export type ExhibitionArtworkWithArtworkSeries = ExhibitionArtwork & {
  artwork: ArtworkWithSeries
}

// ─── Exhibition ───────────────────────────────────────────────────────────────

export type Exhibition = ExhibitionRow

/** exhibition_artworks + artwork 조인 포함 (전시 상세 페이지에서 사용) */
export type ExhibitionWithArtworks = Exhibition & {
  exhibition_artworks: ExhibitionArtworkWithArtwork[]
}

/** exhibition_artworks + artwork + series 이중 조인 포함 */
export interface ExhibitionWithArtworkSeries extends Exhibition {
  exhibition_artworks: ExhibitionArtworkWithArtworkSeries[]
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export interface AdminProfile {
  id: string
  email: string
  display_name: string | null
  created_at: string
}

// ─── i18n ─────────────────────────────────────────────────────────────────────

export type Locale = 'ko' | 'en'

// ─── Helpers ──────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T | null
  error: string | null
}

/** 전시 상태 표시 레이블 */
export const EXHIBITION_STATUS_LABEL: Record<ExhibitionStatus, { ko: string; en: string }> = {
  draft:    { ko: '초안',   en: 'Draft' },
  upcoming: { ko: '예정',   en: 'Upcoming' },
  ongoing:  { ko: '진행중', en: 'Ongoing' },
  ended:    { ko: '종료',   en: 'Ended' },
}

/** Award 타입 가드 */
export function isAwardArray(value: unknown): value is Award[] {
  return (
    Array.isArray(value) &&
    value.every(
      (v) =>
        typeof v === 'object' &&
        v !== null &&
        !Array.isArray(v) &&
        typeof (v as Record<string, unknown>).title === 'string' &&
        typeof (v as Record<string, unknown>).year === 'number' &&
        typeof (v as Record<string, unknown>).organization === 'string'
    )
  )
}

/** DB Row의 awards(Json)를 Award[]로 안전하게 변환 */
export function parseAwards(value: unknown): Award[] {
  return isAwardArray(value) ? value : []
}
