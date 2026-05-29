'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { formatRupiah } from '@/lib/utils'

export default function PelangganHome() {
  const { data: session } = useSession()
  const [paket, setPaket] = useState<any[]>([])
  const [pesananAktif, setPesananAktif] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/paket-layanan').then(r=>r.json()).then(setPaket)
    fetch('/api/pelanggan/pesanan').then(r=>r.json()).then(data => {
      setPesananAktif(data.filter((p:any) => !['selesai','dibatalkan'].includes(p.status)))
      setLoading(false)
    })
  }, [])

  return (
    <div style={{paddingBottom:'40px'}}>
      {/* Header */}
      <div className="gradient-hero" style={{padding:'24px',borderRadius:'0 0 24px 24px',marginBottom:'24px',color:'white',boxShadow:'var(--shadow-md)'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'24px'}}>
          <div>
            <div style={{fontSize:'12px',opacity:0.9}}>Selamat datang kembali,</div>
            <div style={{fontSize:'20px',fontWeight:'700'}}>{session?.user?.name || 'Pelanggan'}</div>
          </div>
          <div style={{width:'40px',height:'40px',borderRadius:'50%',background:'white',color:'var(--primary)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:'700',fontSize:'16px',boxShadow:'var(--shadow-sm)'}}>
            {session?.user?.name?.[0]?.toUpperCase()||'P'}
          </div>
        </div>

        {/* Promo Banner */}
        <div style={{background:'rgba(255,255,255,0.15)',backdropFilter:'blur(10px)',border:'1px solid rgba(255,255,255,0.2)',padding:'16px',borderRadius:'16px',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
           <div>
             <h3 style={{fontSize:'16px',fontWeight:'700',marginBottom:'4px'}}>Laundry Anti Ribet!</h3>
             <p style={{fontSize:'12px',opacity:0.9}}>Pesan sekarang, kurir kami yang jemput.</p>
           </div>
           <Link href="/pelanggan/pesan" className="btn" style={{background:'white',color:'var(--primary)',border:'none',padding:'8px 16px',fontSize:'13px',fontWeight:'700',borderRadius:'20px'}}>Pesan</Link>
        </div>
      </div>

      <div style={{padding:'0 24px'}}>
        {/* Pesanan Aktif */}
        {loading ? (
          <div className="skeleton" style={{height:'100px',borderRadius:'var(--radius-lg)',marginBottom:'24px'}}></div>
        ) : pesananAktif.length > 0 ? (
          <div style={{marginBottom:'24px'}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'12px'}}>
              <h2 style={{fontSize:'16px',fontWeight:'700'}}>Sedang Berjalan</h2>
              <Link href="/pelanggan/riwayat" style={{fontSize:'12px',color:'var(--primary-light)',fontWeight:'600'}}>Lihat Semua</Link>
            </div>
            {pesananAktif.map(p => (
              <Link key={p.id} href={`/pelanggan/tracking/${p.id}`} className="card" style={{display:'block',textDecoration:'none',marginBottom:'12px',borderLeft:'4px solid var(--primary)'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'8px'}}>
                  <span style={{fontFamily:'monospace',fontSize:'12px',fontWeight:'600',color:'var(--primary-light)'}}>{p.kode_pesanan}</span>
                  <span className="badge badge-warning" style={{fontSize:'10px'}}>{p.status.replace(/_/g,' ')}</span>
                </div>
                <div style={{fontWeight:'600',marginBottom:'4px'}}>{p.paket.name}</div>
                <div style={{fontSize:'12px',color:'var(--text-muted)'}}>{p.estimasi_berat} kg • {formatRupiah(p.total_harga)}</div>
              </Link>
            ))}
          </div>
        ) : null}

        {/* Layanan Kami */}
        <h2 style={{fontSize:'16px',fontWeight:'700',marginBottom:'16px'}}>Layanan Kami</h2>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px'}}>
          {paket.map(p => (
            <div key={p.id} className="card" style={{padding:'16px'}}>
              <div style={{fontSize:'24px',marginBottom:'8px'}}>🧺</div>
              <div style={{fontWeight:'700',fontSize:'14px',marginBottom:'4px'}}>{p.name}</div>
              <div style={{fontSize:'11px',color:'var(--text-muted)',marginBottom:'12px'}}>{p.description}</div>
              <div style={{fontSize:'13px',fontWeight:'700',color:'var(--primary-light)'}}>{formatRupiah(p.price_per_kg)}/kg</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
