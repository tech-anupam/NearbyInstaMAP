import { useState, useMemo } from 'react'
import { Search, ExternalLink, Lock, Globe, CheckCircle, Users } from 'lucide-react'
import { useMapStore } from '../../store/useMapStore'
import Fuse from 'fuse.js'
import type { IGAccount } from '../../types/instagram'
import { indianFemaleNames } from '../../lib/indianFemaleNames'

function AccountCard({ a, selected, onClick }: { a: IGAccount; selected: boolean; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className={`px-3 py-2.5 border-b border-white/[0.03] cursor-pointer transition-colors hover:bg-white/[0.03] ${selected ? 'bg-purple-500/10 border-l-2 border-l-purple-500' : ''}`}
    >
      <div className="flex items-center gap-2.5">
        <div className="relative shrink-0">
          {a.profile_pic_url ? (
            <img
              src={a.profile_pic_url}
              alt={a.username}
              className="w-8 h-8 rounded-full object-cover border border-white/10"
              referrerPolicy="no-referrer"
              onError={e => { (e.target as HTMLImageElement).src = '' }}
            />
          ) : (
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
              style={{ background: `hsl(${a.username.charCodeAt(0) * 13 % 360},60%,35%)` }}>
              {a.username[0]?.toUpperCase()}
            </div>
          )}
          <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center border border-[#0a0a14] ${a.is_private ? 'bg-red-500' : 'bg-blue-500'}`}>
            {a.is_private ? <Lock className="w-2 h-2 text-white" /> : <Globe className="w-2 h-2 text-white" />}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold text-white/90 truncate">@{a.username}</span>
            {a.is_verified && <CheckCircle className="w-3 h-3 text-blue-400 shrink-0" />}
          </div>
          {a.full_name && <p className="text-xs text-white/40 truncate">{a.full_name}</p>}
          <div className="flex items-center gap-2 mt-0.5">
            {a.follower_count !== undefined && a.follower_count > 0 && (
              <span className="text-[10.5px] text-white/40">{a.follower_count >= 1000 ? `${(a.follower_count / 1000).toFixed(1)}k` : a.follower_count} followers</span>
            )}
            {a.source_place_name && <span className="text-[10.5px] text-white/30 truncate">@ {a.source_place_name}</span>}
          </div>
        </div>
        <a
          href={`https://www.instagram.com/${a.username}/`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={e => e.stopPropagation()}
          className="text-white/20 hover:text-pink-400 transition-colors shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  )
}

const femaleKeywords = [
  'girl', 'woman', 'women', 'lady', 'she', 'her', 'miss', 'mrs', 'queen', 'princess', 
  'babe', 'doll', 'angel', 'diva', 'femme', 'cute', 'sweet', 'beauty', 'makeup'
]
const femaleEmojis = ['👩', '👧', '💁', '🙋', '🙆', '🙅', '🤷', '👸', '💅', '💃', '👚']

function isFemaleAccount(a: IGAccount): boolean {
  const name = (a.full_name || '').toLowerCase()
  const username = (a.username || '').toLowerCase()
  const bio = (a.biography || '').toLowerCase()
  
  if (femaleEmojis.some(emoji => name.includes(emoji) || username.includes(emoji) || bio.includes(emoji))) {
    return true
  }
  
  const nameTokens = name.split(/[\s._]+/)
  const usernameTokens = username.split(/[\s._]+/)
  if (nameTokens.some(t => indianFemaleNames.has(t)) || usernameTokens.some(t => indianFemaleNames.has(t))) {
    return true
  }

  return femaleKeywords.some(kw => {
    const pattern = new RegExp(`\\b${kw}\\b|${kw}_|_${kw}`, 'i')
    return pattern.test(name) || pattern.test(username) || pattern.test(bio)
  })
}

export default function AccountList() {
  const { accounts, selectedAccount, setSelectedAccount } = useMapStore()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | 'public' | 'private' | 'female'>('all')

  const fuse = useMemo(() => new Fuse(accounts, { keys: ['username', 'full_name', 'source_place_name'], threshold: 0.4 }), [accounts])

  const filtered = useMemo(() => {
    let list = query ? fuse.search(query).map(r => r.item) : accounts
    if (filter === 'public') list = list.filter(a => !a.is_private)
    if (filter === 'private') list = list.filter(a => a.is_private)
    if (filter === 'female') list = list.filter(isFemaleAccount)
    return list
  }, [accounts, query, filter, fuse])

  const publicCount = accounts.filter(a => !a.is_private).length
  const privateCount = accounts.filter(a => a.is_private).length
  const femaleCount = accounts.filter(isFemaleAccount).length

  if (accounts.length === 0) {
    return (
      <div className="p-6 flex flex-col items-center justify-center gap-3 text-center">
        <Users className="w-10 h-10 text-white/40" />
        <p className="text-sm font-semibold text-white/50">No accounts found</p>
        <p className="text-xs text-white/30">Import location JSON to discover nearby accounts</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-white/[0.05] flex flex-col gap-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
          <input
            className="input-glass pl-9 text-sm"
            placeholder={`Search ${accounts.length} accounts...`}
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-1">
          {(['all', 'public', 'private', 'female'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-grow py-1 rounded-lg text-[10px] font-bold transition-colors flex items-center justify-center gap-1 ${filter === f ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white/60'}`}
            >
              {f === 'all' ? (
                <span>All ({accounts.length})</span>
              ) : f === 'public' ? (
                <>
                  <Globe className="w-3 h-3" />
                  <span>Public ({publicCount})</span>
                </>
              ) : f === 'private' ? (
                <>
                  <Lock className="w-3 h-3" />
                  <span>Private ({privateCount})</span>
                </>
              ) : (
                <>
                  <span className="text-[10px]">👩</span>
                  <span>Women ({femaleCount})</span>
                </>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.map(a => (
          <AccountCard
            key={a.username}
            a={a}
            selected={selectedAccount?.username === a.username}
            onClick={() => setSelectedAccount(a)}
          />
        ))}
        {filtered.length === 0 && (
          <div className="p-4 text-center text-xs text-white/30">No accounts match your filter</div>
        )}
      </div>
    </div>
  )
}
