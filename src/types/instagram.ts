export interface IGAccount {
  id: string
  username: string
  full_name?: string
  is_private: boolean
  is_verified?: boolean
  profile_pic_url?: string
  follower_count?: number
  following_count?: number
  media_count?: number
  biography?: string
  external_url?: string
  source_place_id?: string
  source_place_name?: string
}

export interface IGPost {
  id: string
  shortcode?: string
  owner: IGAccount
  like_count?: number
  comment_count?: number
  taken_at?: number
  thumbnail_url?: string
  display_url?: string
  is_video?: boolean
  caption?: string
}

export interface IGPlace {
  id: string
  name: string
  slug?: string
  lat: number
  lng: number
  address?: string
  city?: string
  country?: string
  media_count?: number
  category?: string
  website?: string
  phone?: string
  hours?: string
  description?: string
  thumbnail?: string
  top_posts?: IGPost[]
  recent_posts?: IGPost[]
  accounts?: IGAccount[]
}

export interface SearchQuery {
  lat: number
  lng: number
  radius: number
  timestamp: number
}

export interface GeneratedEndpoint {
  label: string
  url: string
  category: 'search' | 'place' | 'account'
  hint?: string
  placeId?: string
}
