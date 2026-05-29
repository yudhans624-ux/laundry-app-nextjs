'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { formatTanggalWaktu } from '@/lib/utils'

export default function KurirHome() {
  const { data: session } = useSession()
  const [tugas, setTugas] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isActive, setIsActive] = useState(false)

  useEffect(() => {
    fetch('/api/user/profile').then(r=>r.json()).then(d=>setIsActive(d.is_active))
    fetchTugas()

    // Setup GPS tracking
    let watchId: number
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        pos => {
           fetch('/api/kurir/lokasi', {
             method: 'PUT', headers: {'Content-Type':'application/json'},
             body: JSON.stringify({ lat: pos.coords.latitude, lng: pos.coords.longitude })
           })
           // Broadcast to supabase realtime so pelanggan tracking page updates immediately
           tugas.filter(t=>t.status==='menuju_lokasi').forEach(t => {
              supabase.channel(`tugas_${t.pesanan_id}`).send({
                 type: 'broadcast', event: 'kurir_lokasi',
                 payload: { lat: pos.coords.latitude, lng: pos.coords.longitude }
              })
           })
        },
        err => console.error(err),
        { enableHighAccuracy: true }
      )
    }
    return () => { if(watchId) navigator.geolocation.clearWatch(watchId) }
  }, [tugas.length]) // rebind watch when tugas changes

  async function fetchTugas() {
    const res = await fetch('/api/kurir/tugas')
    setTugas(await res.json())
    setLoading(false)
  }

  async function toggleActive() {
    const newVal = !isActive
    await fetch('/api/kurir/lokasi', { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ is_active: newVal }) })
    setIsActive(newVal)
  }

  const aktif = tugas.filter(t => !['selesai','dibatalkan'].includes(t.status))
  const riwayat = tugas.filter(t => ['selesai','dibatalkan'].includes(t.status))

  return (
    <div style={{paddingBottom:'80px'}}>
       <div className="gradient-hero" style={{padding:'24px',borderRadius:'0 0 24px 24px',marginBottom:'24px',color:'white'}}>
         <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
           <div>
             <div style={{fontSize:'12px',opacity:0.9}}>Halo Kurir,</div>
             <div style={{fontSize:'20px',fontWeight:'700'}}>{session?.user?.name}</div>
           </div>
           <button onClick={toggleActive} className={`btn btn-sm ${isActive?'btn-success':'btn-danger'}`} style={{background:isActive?'#10b981':'#ef4444',color:'white',border:'none'}}>
             {isActive ? '🟢 Aktif' : '🔴 Offline'}
           </button>
         </div>
       </div>

       <div style={{padding:'0 24px'}}>
         <h2 style={{fontSize:'16px',fontWeight:'700',marginBottom:'16px'}}>Tugas Saat Ini</h2>
         {loading ? (
            <div className="skeleton" style={{height:'100px',borderRadius:'var(--radius-md)',marginBottom:'24px'}}></div>
         ) : aktif.length > 0 ? (
            <div style={{display:'flex',flexDirection:'column',gap:'12px',marginBottom:'32px'}}>
              {aktif.map(t => (
                <Link key={t.id} href={`/kurir/tugas/${t.id}`} className="card" style={{display:'block',textDecoration:'none',borderLeft:`4px solid ${t.jenis==='pickup'?'var(--primary)':'var(--success)'}`}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'8px'}}>
                    <span className="badge badge-primary">{t.jenis.toUpperCase()}</span>
                    <span className="badge badge-warning" style={{fontSize:'10px'}}>{t.status.replace(/_/g,' ')}</span>
                  </div>
                  <div style={{fontWeight:'700',marginBottom:'4px'}}>{t.pesanan.user.name}</div>
                  <div style={{fontSize:'12px',color:'var(--text-muted)'}}>{t.pesanan.alamat_pickup}</div>
                </Link>
              ))}
            </div>
         ) : (
            <div style={{textAlign:'center',padding:'32px',background:'var(--bg-elevated)',borderRadius:'var(--radius-md)',marginBottom:'32px',color:'var(--text-muted)',fontSize:'13px'}}>
               Tidak ada tugas aktif. {isActive?'Menunggu pesanan masuk...':'Aktifkan status untuk menerima tugas.'}
            </div>
         )}

         <h2 style={{fontSize:'16px',fontWeight:'700',marginBottom:'16px'}}>Riwayat Tugas</h2>
         <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
            {riwayat.slice(0,5).map(t => (
               <div key={t.id} className="card" style={{padding:'16px'}}>
                 <div style={{display:'flex',justifyContent:'space-between',marginBottom:'4px'}}>
                   <span style={{fontWeight:'600'}}>{t.jenis.toUpperCase()}</span>
                   <span className="badge badge-success" style={{fontSize:'10px'}}>{t.status}</span>
                 </div>
                 <div style={{fontSize:'12px',color:'var(--text-muted)'}}>{formatTanggalWaktu(t.updated_at)}</div>
               </div>
            ))}
            {riwayat.length===0 && <div style={{fontSize:'13px',color:'var(--text-muted)'}}>Belum ada riwayat.</div>}
         </div>
       </div>
    </div>
  )
}
