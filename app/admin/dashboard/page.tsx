'use client'
import { useEffect, useState } from 'react'
import { formatRupiah } from '@/lib/utils'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/dashboard').then(r=>r.json()).then(d=>{ setData(d); setLoading(false) })
  }, [])

  if (loading) return (
    <div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:'16px',marginBottom:'24px'}}>
        {[1,2,3,4].map(i=><div key={i} className="skeleton" style={{height:'100px',borderRadius:'var(--radius-lg)'}} />)}
      </div>
    </div>
  )

  const stats = [
    { icon:'📦', label:'Pesanan Hari Ini', value: data?.totalHariIni||0, color:'#6366f1', bg:'rgba(99,102,241,0.15)' },
    { icon:'✅', label:'Selesai Hari Ini', value: data?.selesaiHariIni||0, color:'#10b981', bg:'rgba(16,185,129,0.15)' },
    { icon:'⏳', label:'Menunggu Konfirmasi', value: data?.pendingKonfirmasi||0, color:'#f59e0b', bg:'rgba(245,158,11,0.15)' },
    { icon:'💰', label:'Pendapatan Hari Ini', value: formatRupiah(data?.pendapatanHariIni||0), color:'#0ea5e9', bg:'rgba(14,165,233,0.15)', isText:true },
  ]

  return (
    <div>
      {/* Stats */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:'16px',marginBottom:'28px'}}>
        {stats.map((s,i)=>(
          <div key={i} className="stat-card">
            <div className="stat-icon" style={{background:s.bg}}>
              <span style={{fontSize:'24px'}}>{s.icon}</span>
            </div>
            <div>
              <div className="stat-value" style={{color:s.color,fontSize:s.isText?'18px':'28px'}}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Extra stats */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:'12px',marginBottom:'28px'}}>
        {[
          {icon:'💳',label:'Bukti Transfer Pending',value:data?.buktiPending||0,color:'#f59e0b'},
          {icon:'🏍️',label:'Kurir Aktif',value:data?.totalKurir||0,color:'#10b981'},
        ].map((s,i)=>(
          <div key={i} style={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:'var(--radius-md)',padding:'16px',display:'flex',alignItems:'center',gap:'12px'}}>
            <span style={{fontSize:'20px'}}>{s.icon}</span>
            <div>
              <div style={{fontSize:'20px',fontWeight:'800',color:s.color}}>{s.value}</div>
              <div style={{fontSize:'11px',color:'var(--text-muted)'}}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'24px'}}>
        {/* Grafik Pendapatan */}
        <div className="card" style={{gridColumn:'1/-1'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'20px'}}>
            <div>
              <h3 style={{fontWeight:'700',fontSize:'16px'}}>Grafik Pendapatan 7 Hari</h3>
              <p style={{fontSize:'12px',color:'var(--text-muted)',marginTop:'2px'}}>Pendapatan dari pesanan selesai</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.grafik||[]} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="tanggal" tick={{fill:'#94a3b8',fontSize:11}} axisLine={false} tickLine={false} />
              <YAxis tick={{fill:'#94a3b8',fontSize:11}} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`${v/1000}k`:v} />
              <Tooltip contentStyle={{background:'var(--bg-elevated)',border:'1px solid var(--border)',borderRadius:'8px',color:'white'}}
                formatter={(v:any)=>[formatRupiah(v),'Pendapatan']} />
              <Bar dataKey="pendapatan" fill="url(#barGradient)" radius={[4,4,0,0]} />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" /><stop offset="100%" stopColor="#4f46e5" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pesanan Terbaru */}
        <div className="card" style={{gridColumn:'1/-1'}}>
          <h3 style={{fontWeight:'700',fontSize:'16px',marginBottom:'16px'}}>Pesanan Terbaru</h3>
          <div className="table-wrapper">
            <table className="table">
              <thead><tr>
                <th>Kode</th><th>Pelanggan</th><th>Paket</th><th>Total</th><th>Status</th>
              </tr></thead>
              <tbody>
                {(data?.pesananTerbaru||[]).map((p:any)=>(
                  <tr key={p.id}>
                    <td><span style={{fontFamily:'monospace',fontSize:'12px',color:'var(--primary-light)'}}>{p.kode_pesanan}</span></td>
                    <td>{p.user?.name}</td>
                    <td style={{fontSize:'12px',color:'var(--text-secondary)'}}>{p.paket?.name}</td>
                    <td style={{fontWeight:'600'}}>{formatRupiah(p.total_harga)}</td>
                    <td><span className={`badge badge-${p.status==='selesai'?'success':p.status==='dibatalkan'?'danger':'warning'}`} style={{fontSize:'10px'}}>{p.status.replace(/_/g,' ')}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
