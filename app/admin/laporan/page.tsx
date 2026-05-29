'use client'
import { useState, useEffect } from 'react'
import { formatRupiah, formatTanggalWaktu, METODE_LABEL } from '@/lib/utils'

export default function AdminLaporan() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  
  const today = new Date()
  const d30 = new Date()
  d30.setDate(today.getDate()-30)

  const [from, setFrom] = useState(d30.toISOString().split('T')[0])
  const [to, setTo] = useState(today.toISOString().split('T')[0])

  useEffect(() => { fetchLaporan() }, [from, to])

  async function fetchLaporan() {
    setLoading(true)
    const res = await fetch(`/api/admin/laporan?from=${from}T00:00:00.000Z&to=${to}T23:59:59.999Z`)
    setData(await res.json())
    setLoading(false)
  }

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'24px',flexWrap:'wrap',gap:'16px'}}>
        <div>
          <h1 style={{fontSize:'24px',fontWeight:'800'}}>Laporan Pendapatan</h1>
          <p style={{color:'var(--text-muted)',fontSize:'14px'}}>Data dari pesanan yang sudah selesai</p>
        </div>
        <div style={{display:'flex',gap:'12px',alignItems:'center'}}>
          <input type="date" className="form-input" value={from} onChange={e=>setFrom(e.target.value)} />
          <span>-</span>
          <input type="date" className="form-input" value={to} onChange={e=>setTo(e.target.value)} />
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(250px,1fr))',gap:'16px',marginBottom:'24px'}}>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'rgba(16,185,129,0.15)'}}><span style={{fontSize:'24px'}}>💰</span></div>
          <div>
            <div className="stat-value" style={{color:'#10b981',fontSize:'24px'}}>{formatRupiah(data?.totalPendapatan||0)}</div>
            <div className="stat-label">Total Pendapatan</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background:'rgba(99,102,241,0.15)'}}><span style={{fontSize:'24px'}}>📦</span></div>
          <div>
            <div className="stat-value" style={{color:'#6366f1'}}>{data?.totalPesanan||0}</div>
            <div className="stat-label">Total Pesanan Selesai</div>
          </div>
        </div>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 300px',gap:'24px'}}>
        <div className="card" style={{gridColumn:'1/-1'}}>
           <h3 style={{fontWeight:'700',fontSize:'16px',marginBottom:'16px'}}>Rincian Pesanan</h3>
           <div className="table-wrapper">
             <table className="table">
               <thead><tr>
                 <th>Waktu Selesai</th><th>Kode Pesanan</th><th>Pelanggan</th><th>Paket</th><th>Metode Bayar</th><th>Pendapatan</th>
               </tr></thead>
               <tbody>
                 {(data?.pesanan||[]).map((p:any) => (
                   <tr key={p.id}>
                     <td style={{fontSize:'12px',color:'var(--text-muted)'}}>{formatTanggalWaktu(p.updated_at)}</td>
                     <td style={{fontFamily:'monospace',fontSize:'12px',color:'var(--primary-light)'}}>{p.kode_pesanan}</td>
                     <td>{p.user?.name}</td>
                     <td>{p.paket?.name} ({p.berat_aktual}kg)</td>
                     <td>{METODE_LABEL[p.pembayaran?.metode]||p.pembayaran?.metode}</td>
                     <td style={{fontWeight:'600',color:'var(--success)'}}>+{formatRupiah(p.total_harga)}</td>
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
