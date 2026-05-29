'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { formatRupiah, formatTanggalWaktu, STATUS_LABEL, STATUS_COLOR } from '@/lib/utils'

export default function PelangganRiwayat() {
  const router = useRouter()
  const [pesanan, setPesanan] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/pelanggan/pesanan').then(r=>r.json()).then(data => {
      setPesanan(data)
      setLoading(false)
    })
  }, [])

  return (
    <div style={{padding:'24px',paddingBottom:'80px'}}>
      <h1 style={{fontSize:'20px',fontWeight:'800',marginBottom:'24px'}}>Riwayat Pesanan</h1>
      
      {loading ? (
        <div style={{display:'flex',justifyContent:'center',padding:'40px'}}><div className="spinner"></div></div>
      ) : pesanan.length > 0 ? (
        <div style={{display:'flex',flexDirection:'column',gap:'16px'}}>
          {pesanan.map(p => (
            <Link key={p.id} href={`/pelanggan/tracking/${p.id}`} className="card" style={{display:'block',textDecoration:'none'}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'12px'}}>
                <span style={{fontFamily:'monospace',fontSize:'12px',fontWeight:'600',color:'var(--primary-light)'}}>{p.kode_pesanan}</span>
                <span className={`badge ${STATUS_COLOR[p.status]}`} style={{fontSize:'10px'}}>{STATUS_LABEL[p.status]}</span>
              </div>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-end'}}>
                <div>
                  <div style={{fontWeight:'700',marginBottom:'4px'}}>{p.paket.name}</div>
                  <div style={{fontSize:'12px',color:'var(--text-muted)'}}>{formatTanggalWaktu(p.created_at)}</div>
                </div>
                <div style={{fontWeight:'800',color:'var(--primary-light)'}}>
                  {formatRupiah(p.total_harga)}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div style={{textAlign:'center',padding:'40px',color:'var(--text-muted)'}}>
          <div style={{fontSize:'48px',marginBottom:'16px'}}>📜</div>
          <p>Belum ada riwayat pesanan.</p>
          <Link href="/pelanggan/pesan" className="btn btn-primary btn-sm" style={{marginTop:'16px',display:'inline-flex'}}>Buat Pesanan</Link>
        </div>
      )}
    </div>
  )
}
