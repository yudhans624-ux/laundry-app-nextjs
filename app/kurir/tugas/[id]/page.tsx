'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { formatRupiah, formatTanggalWaktu } from '@/lib/utils'

const Map = dynamic(() => import('@/components/LeafletMap'), { ssr: false, loading: ()=><div className="skeleton" style={{width:'100%',height:'200px'}}></div> })

export default function KurirTugasDetail({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const [tugas, setTugas] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [file, setFile] = useState<File|null>(null)

  useEffect(() => {
    params.then(p => fetchTugas(p.id))
  }, [params])

  async function fetchTugas(id: string) {
    const res = await fetch(`/api/kurir/tugas/${id}`)
    if(!res.ok) { alert('Tidak ditemukan'); router.back(); return }
    setTugas(await res.json())
    setLoading(false)
  }

  async function handleAction(action: string) {
    if(!confirm('Lanjutkan proses?')) return
    setActionLoading(true)
    const fd = new FormData()
    fd.append('action', action)
    if(file && action==='selesai') fd.append('foto', file)
    
    const res = await fetch(`/api/kurir/tugas/${tugas.id}`, { method: 'PUT', body: fd })
    if(res.ok) fetchTugas(tugas.id)
    else alert('Gagal memproses')
    setActionLoading(false)
  }

  if (loading) return <div style={{display:'flex',justifyContent:'center',padding:'40px'}}><div className="spinner"></div></div>

  const p = tugas.pesanan
  const m = p.pembayaran

  return (
    <div style={{padding:'24px',paddingBottom:'80px'}}>
      <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'24px'}}>
        <button onClick={()=>router.back()} className="btn btn-ghost btn-icon">←</button>
        <h1 style={{fontSize:'20px',fontWeight:'800'}}>Detail Tugas</h1>
      </div>

      <div className="card" style={{marginBottom:'16px'}}>
        <div style={{display:'flex',justifyContent:'space-between',marginBottom:'12px'}}>
          <span className="badge badge-primary">{tugas.jenis.toUpperCase()}</span>
          <span className="badge badge-warning">{tugas.status.replace(/_/g,' ')}</span>
        </div>
        
        <h2 style={{fontSize:'16px',fontWeight:'700',marginBottom:'4px'}}>{p.user.name}</h2>
        <div style={{fontSize:'13px',color:'var(--text-secondary)',marginBottom:'16px'}}>📞 {p.user.phone}</div>
        
        <div style={{fontSize:'13px',fontWeight:'600',marginBottom:'4px'}}>Alamat {tugas.jenis==='pickup'?'Jemput':'Antar'}</div>
        <p style={{fontSize:'13px',color:'var(--text-muted)',marginBottom:'16px'}}>{p.alamat_pickup}</p>

        <div style={{height:'200px',borderRadius:'var(--radius-md)',overflow:'hidden',marginBottom:'16px'}}>
           <Map lat={p.lat} lng={p.lng} readOnly={true} />
        </div>

        <a href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`} target="_blank" className="btn btn-secondary btn-full">
           🗺️ Buka di Google Maps
        </a>
      </div>

      <div className="card" style={{marginBottom:'24px'}}>
        <h3 style={{fontSize:'14px',fontWeight:'700',marginBottom:'12px'}}>Info Pesanan</h3>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:'13px',marginBottom:'4px'}}>
          <span style={{color:'var(--text-muted)'}}>Paket</span>
          <span style={{fontWeight:'600'}}>{p.paket.name}</span>
        </div>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:'13px',marginBottom:'4px'}}>
          <span style={{color:'var(--text-muted)'}}>Metode Bayar</span>
          <span style={{fontWeight:'600'}}>{m.metode.toUpperCase()}</span>
        </div>
        <div style={{display:'flex',justifyContent:'space-between',fontSize:'13px',marginBottom:'16px'}}>
          <span style={{color:'var(--text-muted)'}}>Total Tagihan</span>
          <span style={{fontWeight:'800',color:'var(--primary-light)'}}>{formatRupiah(p.total_harga)}</span>
        </div>
        <div style={{fontSize:'12px',padding:'8px',background:'var(--bg)',borderRadius:'4px',borderLeft:'2px solid var(--border)'}}>
           <strong>Catatan:</strong> {p.catatan||'-'}
        </div>
      </div>

      {/* Action Area */}
      {tugas.status === 'menunggu' && (
        <button onClick={()=>handleAction('mulai')} disabled={actionLoading} className="btn btn-primary btn-full btn-lg">
          Mulai Menuju Lokasi
        </button>
      )}

      {tugas.status === 'menuju_lokasi' && (
        <div className="card" style={{border:'2px solid var(--primary)'}}>
          <h3 style={{fontSize:'14px',fontWeight:'700',marginBottom:'12px'}}>Selesaikan Tugas</h3>
          
          <div className="form-group">
            <label className="form-label">Foto Bukti {tugas.jenis==='pickup'?'Pickup':'Antar'} (Wajib)</label>
            <input type="file" accept="image/*" onChange={e=>setFile(e.target.files?.[0]||null)} className="form-input" style={{padding:'8px'}} />
          </div>

          {tugas.jenis === 'pickup' && m.metode === 'cod' && m.status !== 'lunas' && (
             <div style={{background:'rgba(245,158,11,0.1)',padding:'12px',borderRadius:'8px',marginBottom:'16px',border:'1px solid rgba(245,158,11,0.3)'}}>
               <div style={{fontSize:'13px',fontWeight:'700',color:'#d97706',marginBottom:'4px'}}>Peringatan COD!</div>
               <div style={{fontSize:'12px',color:'#b45309',marginBottom:'12px'}}>Pastikan Anda menerima pembayaran sebesar {formatRupiah(p.total_harga)} dari pelanggan.</div>
               <button onClick={()=>handleAction('tandai_lunas_cod')} disabled={actionLoading} className="btn btn-warning btn-sm btn-full">Tandai Lunas COD</button>
             </div>
          )}

          <button onClick={()=>handleAction('selesai')} disabled={actionLoading || !file} className="btn btn-success btn-full btn-lg">
            Selesaikan Tugas
          </button>
        </div>
      )}

      {tugas.status === 'selesai' && (
         <div className="badge badge-success" style={{display:'flex',justifyContent:'center',padding:'12px'}}>Tugas Selesai</div>
      )}
    </div>
  )
}
