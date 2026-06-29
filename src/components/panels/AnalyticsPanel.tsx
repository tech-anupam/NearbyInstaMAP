import { useMemo } from 'react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useMapStore } from '../../store/useMapStore'
import { BarChart3 } from 'lucide-react'

const COLORS = ['#3b82f6', '#ef4444', '#8b5cf6', '#10b981', '#f59e0b']

export default function AnalyticsPanel() {
  const { places, accounts } = useMapStore()

  const privacyData = useMemo(() => [
    { name: 'Public', value: accounts.filter(a => !a.is_private).length },
    { name: 'Private', value: accounts.filter(a => a.is_private).length },
  ], [accounts])

  const placeData = useMemo(() =>
    [...places]
      .filter(p => p.media_count)
      .sort((a, b) => (b.media_count || 0) - (a.media_count || 0))
      .slice(0, 8)
      .map(p => ({ name: p.name.length > 16 ? p.name.slice(0, 14) + '…' : p.name, posts: p.media_count || 0 }))
  , [places])

  const accountsByPlace = useMemo(() => {
    const map: Record<string, number> = {}
    accounts.forEach(a => { if (a.source_place_name) map[a.source_place_name] = (map[a.source_place_name] || 0) + 1 })
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ name: name.length > 14 ? name.slice(0, 12) + '…' : name, accounts: count }))
  }, [accounts])

  if (places.length === 0 && accounts.length === 0) {
    return (
      <div className="p-6 flex flex-col items-center justify-center gap-3 text-center">
        <BarChart3 className="w-10 h-10 text-white/40" />
        <p className="text-sm font-semibold text-white/50">No data to analyze</p>
        <p className="text-xs text-white/30">Import data to see analytics</p>
      </div>
    )
  }

  const tooltipStyle = { background: 'rgba(10,10,20,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: 'white', fontSize: 11 }

  return (
    <div className="p-4 flex flex-col gap-6 overflow-y-auto">
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Places', value: places.length, color: '#E1306C' },
          { label: 'Accounts', value: accounts.length, color: '#833AB4' },
          { label: 'Public', value: accounts.filter(a => !a.is_private).length, color: '#3b82f6' },
        ].map(s => (
          <div key={s.label} className="glass rounded-xl p-3 text-center">
            <div className="text-2xl font-black" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-white/45 font-semibold mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {accounts.length > 0 && (
        <div>
          <p className="text-[13px] font-black text-white/50 uppercase tracking-wider mb-3">Account Privacy Split</p>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="50%" height={120}>
              <PieChart>
                <Pie data={privacyData} cx="50%" cy="50%" innerRadius={30} outerRadius={55} paddingAngle={3} dataKey="value">
                  <Cell fill="#3b82f6" />
                  <Cell fill="#ef4444" />
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-white/70">Public: <span className="text-white font-black">{privacyData[0].value}</span></span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <span className="text-white/70">Private: <span className="text-white font-black">{privacyData[1].value}</span></span>
              </div>
              <div className="text-xs text-white/45 mt-1 font-semibold">
                {accounts.length > 0 ? `${Math.round((privacyData[0].value / accounts.length) * 100)}% public` : ''}
              </div>
            </div>
          </div>
        </div>
      )}

      {placeData.length > 0 && (
        <div>
          <p className="text-[13px] font-black text-white/50 uppercase tracking-wider mb-3">Top Places by Post Count</p>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={placeData} layout="vertical" margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
              <XAxis type="number" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.5)' }} axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="posts" radius={[0, 4, 4, 0]}>
                {placeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {accountsByPlace.length > 0 && (
        <div>
          <p className="text-[13px] font-black text-white/50 uppercase tracking-wider mb-3">Accounts per Location</p>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={accountsByPlace} layout="vertical" margin={{ left: 0, right: 20, top: 0, bottom: 0 }}>
              <XAxis type="number" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: 'rgba(255,255,255,0.5)' }} axisLine={false} tickLine={false} width={80} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="accounts" fill="#833AB4" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
