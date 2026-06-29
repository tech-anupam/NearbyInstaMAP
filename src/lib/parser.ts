import type { IGPlace, IGAccount, IGPost } from '../types/instagram'

function parseAccount(raw: Record<string, unknown>): IGAccount {
  return {
    id: String(raw.id || raw.pk || ''),
    username: String(raw.username || ''),
    full_name: String(raw.full_name || raw.fullName || ''),
    is_private: Boolean(raw.is_private),
    is_verified: Boolean(raw.is_verified),
    profile_pic_url: String(raw.profile_pic_url || raw.profile_picture || ''),
    follower_count: Number(raw.follower_count || raw.followed_by_count || 0) || undefined,
    following_count: Number(raw.following_count || 0) || undefined,
    media_count: Number(raw.media_count || 0) || undefined,
    biography: String(raw.biography || raw.bio || ''),
    external_url: String(raw.external_url || ''),
  }
}

function parsePost(raw: Record<string, unknown>): IGPost | null {
  const node = (raw.node || raw) as any
  const owner = node.owner as any
  if (!owner) return null
  return {
    id: String(node.id || ''),
    shortcode: String(node.shortcode || node.code || ''),
    owner: parseAccount(owner),
    like_count: Number(node.like_count || node.edge_liked_by?.count || 0),
    comment_count: Number(node.comment_count || node.edge_media_to_comment?.count || 0),
    taken_at: Number(node.taken_at || node.date || 0),
    thumbnail_url: String(node.thumbnail_url || node.thumbnail_src || ''),
    display_url: String(node.display_url || ''),
    is_video: Boolean(node.is_video || node.__typename === 'GraphVideo'),
    caption: String(
      node.caption?.text ||
      node.edge_media_to_caption?.edges?.[0]?.node?.text ||
      ''
    ),
  }
}

export function parseLocationSearch(raw: unknown): IGPlace[] {
  const places: IGPlace[] = []
  try {
    const data = typeof raw === 'string' ? JSON.parse(raw) : raw
    const venues = (data as Record<string, unknown>).venues as Record<string, unknown>[] | undefined
    const arr = venues || (Array.isArray(data) ? data : [data])
    for (const v of arr) {
      const item = v as Record<string, unknown>
      if (!item.lat && !item.latitude) continue
      places.push({
        id: String(item.external_id || item.pk || item.id || item.facebook_places_id || ''),
        name: String(item.name || item.title || ''),
        slug: String(item.slug || ''),
        lat: Number(item.lat || item.latitude || 0),
        lng: Number(item.lng || item.longitude || 0),
        address: String(item.address || item.location || ''),
        city: String(item.city || ''),
        country: String(item.country_code || item.country || ''),
        media_count: Number(item.media_count || 0),
        category: String(item.category || ''),
        website: String(item.website || ''),
        phone: String(item.phone || ''),
      })
    }
  } catch {}
  return places
}

export function parseLocationPage(raw: unknown): { place: Partial<IGPlace>; accounts: IGAccount[] } {
  const accounts: IGAccount[] = []
  let place: Partial<IGPlace> = {}
  try {
    const data = typeof raw === 'string' ? JSON.parse(raw) : raw
    let d = data as any

    if (d.data && typeof d.data === 'object') {
      const dataObj = d.data as Record<string, unknown>
      for (const k of Object.keys(dataObj)) {
        const val = dataObj[k]
        if (val && typeof val === 'object') {
          const valObj = val as Record<string, unknown>
          if (valObj.native_location_data || valObj.location || valObj.edge_location_to_media || valObj.location_info || valObj.xdt_api__v1__locations__web_info) {
            d = valObj
            break
          }
        }
      }
    }
    if (d.graphql && typeof d.graphql === 'object') {
      d = d.graphql as Record<string, unknown>
    }

    const nld = (d.native_location_data || d.xdt_api__v1__locations__web_info || (d.location_info ? d : null)) as any
    if (nld) {
      const info = (nld.location_info || {}) as Record<string, unknown>
      if (info.id) {
        place = {
          id: String(info.id),
          name: String(info.name || ''),
          lat: Number(info.lat || info.latitude || 0),
          lng: Number(info.lng || info.longitude || 0),
          address: String(info.address || ''),
          city: String(info.city || ''),
          media_count: Number(info.media_count || 0),
        }
      }

      const seen = new Set<string>()
      const addFromSections = (sections: any) => {
        if (!Array.isArray(sections)) return
        for (const sec of sections) {
          const medias = sec?.layout_content?.medias
          if (Array.isArray(medias)) {
            for (const item of medias) {
              const media = item?.media
              if (media?.user) {
                const u = media.user
                const username = String(u.username || '')
                if (username && !seen.has(username)) {
                  seen.add(username)
                  accounts.push({
                    id: String(u.pk || u.id || ''),
                    username,
                    full_name: String(u.full_name || ''),
                    is_private: Boolean(u.is_private),
                    is_verified: Boolean(u.is_verified),
                    profile_pic_url: String(u.profile_pic_url || ''),
                    source_place_id: place.id,
                    source_place_name: place.name
                  })
                }
              }
            }
          }
        }
      }

      addFromSections(nld.ranked?.sections)
      addFromSections(nld.recent?.sections)
      return { place, accounts }
    }

    const loc = (d.graphql?.location || d.location || d.data?.location || d) as any
    if (loc.id) {
      place = {
        id: String(loc.id),
        name: String(loc.name || ''),
        slug: String(loc.slug || ''),
        lat: Number(loc.lat || loc.latitude || 0),
        lng: Number(loc.lng || loc.longitude || 0),
        address: String(loc.address || loc.location || ''),
        city: String(loc.city || ''),
        country: String(loc.country_code || ''),
        media_count: Number(loc.edge_location_to_media?.count || 0),
        category: String(loc.category_name || ''),
        website: String(loc.website || ''),
        phone: String(loc.phone || ''),
        description: String(loc.blurb || ''),
        thumbnail: String(loc.profile_pic_url || ''),
      }
    }

    const seen = new Set<string>()
    const addAccounts = (edges: unknown[]) => {
      for (const edge of edges) {
        const e = edge as Record<string, unknown>
        const node = (e.node || e) as Record<string, unknown>
        const post = parsePost(node)
        if (post?.owner?.username && !seen.has(post.owner.username)) {
          seen.add(post.owner.username)
          accounts.push({ ...post.owner, source_place_id: place.id, source_place_name: place.name })
        }
      }
    }

    const topEdges = (loc.edge_location_to_top_posts?.edges || []) as unknown[]
    const recentEdges = (loc.edge_location_to_media?.edges || []) as unknown[]
    addAccounts(topEdges)
    addAccounts(recentEdges)

    const media = d.items || d.media || []
    if (Array.isArray(media)) {
      for (const item of media) {
        const m = item as Record<string, unknown>
        const user = m.user as Record<string, unknown>
        if (user?.username && !seen.has(String(user.username))) {
          seen.add(String(user.username))
          accounts.push({ ...parseAccount(user), source_place_id: place.id, source_place_name: place.name })
        }
      }
    }
  } catch {}
  return { place, accounts }
}

export function parseTopSearch(raw: unknown): IGPlace[] {
  const places: IGPlace[] = []
  try {
    const data = typeof raw === 'string' ? JSON.parse(raw) : raw
    const d = data as Record<string, unknown>
    const results = (d.places || []) as Record<string, unknown>[]
    for (const r of results) {
      const p = (r.place || r) as Record<string, unknown>
      const loc = (p.location || p) as Record<string, unknown>
      if (!loc.lat && !loc.pk) continue
      places.push({
        id: String(loc.external_id || loc.pk || loc.id || loc.facebook_places_id || ''),
        name: String(loc.name || ''),
        slug: String(loc.slug || ''),
        lat: Number(loc.lat || 0),
        lng: Number(loc.lng || 0),
        address: String(loc.address || ''),
        city: String(loc.city || ''),
        country: String(loc.country_code || ''),
        media_count: Number(loc.media_count || 0),
        category: String(loc.category || ''),
      })
    }
  } catch {}
  return places
}

function extractAllJSON(text: string): any[] {
  const list: any[] = []
  let pos = 0
  while (true) {
    const start = text.indexOf('{', pos)
    if (start === -1) break
    let depth = 0
    let end = -1
    let inString = false
    let escape = false
    for (let i = start; i < text.length; i++) {
      const char = text[i]
      if (escape) {
        escape = false
        continue
      }
      if (char === '\\') {
        escape = true
        continue
      }
      if (char === '"') {
        inString = !inString
        continue
      }
      if (!inString) {
        if (char === '{') {
          depth++
        } else if (char === '}') {
          depth--
          if (depth === 0) {
            end = i
            break
          }
        }
      }
    }
    if (end !== -1) {
      const candidate = text.substring(start, end + 1)
      try {
        const obj = JSON.parse(candidate)
        list.push(obj)
        pos = start + 1
      } catch {
        pos = start + 1
      }
    } else {
      break
    }
  }
  return list
}

export function parseAnyJSON(raw: string): { places: IGPlace[]; accounts: IGAccount[] } {
  let places: IGPlace[] = []
  let accounts: IGAccount[] = []
  try {
    let texts: string[] = [raw]
    if (raw.trim().startsWith('<') || raw.includes('<html') || raw.includes('<script')) {
      texts = []
      const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi
      let match
      while ((match = scriptRegex.exec(raw)) !== null) {
        const scriptText = match[1].trim()
        if (scriptText.includes('location') || scriptText.includes('venues') || scriptText.includes('places') || scriptText.includes('xdt_api__v1__locations__web_info')) {
          texts.push(scriptText)
        }
      }
    }
    for (const text of texts) {
      const candidates = extractAllJSON(text)
      for (const obj of candidates) {
        if (!obj || typeof obj !== 'object') continue
        if (('places' in obj || 'accounts' in obj) && (Array.isArray(obj.places) || Array.isArray(obj.accounts))) {
          const customPlaces = Array.isArray(obj.places) ? parseLocationSearch(obj.places) : []
          const customAccounts = Array.isArray(obj.accounts) ? obj.accounts.map((ac: any) => ({
            id: String(ac.id || ac.pk || ''),
            username: String(ac.username || ''),
            full_name: String(ac.full_name || ac.fullName || ''),
            profile_pic_url: String(ac.profile_pic_url || ''),
            is_private: Boolean(ac.is_private),
            is_verified: Boolean(ac.is_verified),
            follower_count: ac.follower_count,
            following_count: ac.following_count,
            media_count: ac.media_count,
            biography: String(ac.biography || ''),
            external_url: String(ac.external_url || ''),
            source_place_id: ac.source_place_id || (customPlaces[0] ? customPlaces[0].id : undefined),
            source_place_name: ac.source_place_name || (customPlaces[0] ? customPlaces[0].name : undefined)
          })) : []
          return { places: customPlaces, accounts: customAccounts }
        }
        const ls = parseLocationSearch(obj)
        if (ls.length > 0) return { places: ls, accounts }
        const ts = parseTopSearch(obj)
        if (ts.length > 0) return { places: ts, accounts }
        const lp = parseLocationPage(obj)
        if (lp.accounts.length > 0 || lp.place.id) {
          if (lp.place.id && lp.place.lat) places = [lp.place as IGPlace]
          accounts = lp.accounts
          return { places, accounts }
        }
      }
    }
  } catch {}
  return { places, accounts }
}
