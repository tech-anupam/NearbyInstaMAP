import type { GeneratedEndpoint } from '../types/instagram'

const IG = 'https://www.instagram.com'

export function buildLocationSearchEndpoints(lat: number, lng: number): GeneratedEndpoint[] {
  return [
    {
      label: 'Location Search — Primary',
      url: `${IG}/location_search/?latitude=${lat}&longitude=${lng}&count=30`,
      category: 'search',
      hint: 'Returns nearby Instagram Places as JSON array',
    },
    {
      label: 'Location Search — Nearby Surface',
      url: `${IG}/location_search/?latitude=${lat}&longitude=${lng}&search_surface=nearby_user_location`,
      category: 'search',
      hint: 'Alternative surface — may return different results',
    },
    {
      label: 'Location Search — Discovery Surface',
      url: `${IG}/location_search/?latitude=${lat}&longitude=${lng}&search_surface=blended_search`,
      category: 'search',
      hint: 'Blended search surface for discovery',
    },
    {
      label: 'Top Search — Place Context',
      url: `${IG}/web/search/topsearch/?context=place&query=${lat},${lng}&rank_token=&include_reel=true`,
      category: 'search',
      hint: 'Searches top places by coordinates',
    },
    {
      label: 'Top Search — Hashtag+Place',
      url: `${IG}/web/search/topsearch/?context=blended&query=${lat},${lng}&include_reel=true`,
      category: 'search',
      hint: 'Blended search (accounts + places + hashtags)',
    },
    {
      label: 'Nearby Media — Explore',
      url: `${IG}/api/v1/location_search/?latitude=${lat}&longitude=${lng}`,
      category: 'search',
      hint: 'Mobile API v1 endpoint (requires app login)',
    },
  ]
}

export function buildPlaceEndpoints(placeId: string, slug?: string): GeneratedEndpoint[] {
  const endpoints: GeneratedEndpoint[] = [
    {
      label: `Location Page — ${placeId}`,
      url: `${IG}/explore/locations/${placeId}/`,
      category: 'place',
      hint: 'Open in browser to see top/recent posts',
      placeId,
    },
    {
      label: `Location JSON — ${placeId}`,
      url: `${IG}/explore/locations/${placeId}/?__a=1&max_id=`,
      category: 'place',
      hint: 'JSON data with posts and account owners',
      placeId,
    },
    {
      label: `Location JSON Page 2 — ${placeId}`,
      url: `${IG}/explore/locations/${placeId}/?__a=1&max_id=12`,
      category: 'place',
      hint: 'Second page of location posts',
      placeId,
    },
  ]
  if (slug) {
    endpoints.push({
      label: `Top Search by Slug — ${slug}`,
      url: `${IG}/web/search/topsearch/?context=place&query=${encodeURIComponent(slug)}&rank_token=`,
      category: 'place',
      hint: 'Search by place name/slug',
      placeId,
    })
  }
  return endpoints
}

export function buildAccountEndpoints(username: string): GeneratedEndpoint[] {
  return [
    {
      label: `Profile — @${username}`,
      url: `${IG}/${username}/?__a=1&__d=dis`,
      category: 'account',
      hint: 'Account JSON with follower count, bio, etc.',
    },
  ]
}
