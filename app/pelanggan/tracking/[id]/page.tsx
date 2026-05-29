'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { formatRupiah, formatTanggalWaktu, STATUS_STEPS, STATUS_LABEL } from '@/lib/utils'
import QRCode from 'react-qr-code'
import { supabase } from '@/lib/supabase'

const Map = dynamic(() => import('@/components/LeafletMap'), { ssr: false, loading: ()=><div className="skeleton" style={{width:'100%',height:'100%'}}></div> })

export default function PelangganTracking({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const [id, setId] = useState<string>('')
  const [pesanan, setPesanan] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [file, setFile] = useState<File|null>(null)
  const [uploading, setUploading] = useState(false)
  const [kurirLokasi, setKurirLokasi] = useState<{lat:number, lng:number}|null>(null)

  // Realtime subscribe
  useEffect(() => {
    params.then(p => {
      setId(p.id)
      fetchData(p.id)
      const channel = supabase.channel(`tugas_${p.id}`)
        .on('broadcast', { event: 'kurir_lokasi' }, (payload) => {
          setKurirLokasi({ lat: payload.payload.lat, lng: payload.payload.lng })
        }).subscribe()
      return () => { supabase.removeChannel(channel) }
    })
  }, [params])

  async function fetchData(pesananId: string) {
    const res = await fetch(`/api/pelanggan/pesanan/${pesananId}`)
    if(!res.ok) { alert('Tidak ditemukan'); router.push('/pelanggan/home'); return }
    const data = await res.json()
    setPesanan(data)
    if(data.kurir_tugas?.[0]?.kurir?.lat) {
      setKurirLokasi({ lat: data.kurir_tugas[0].kurir.lat, lng: data.kurir_tugas[0].kurir.lng })
    }
    setLoading(false)
  }

  async function handleUploadBukti(e: React.FormEvent) {
    e.preventDefault()
    if(!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('pesanan_id', id)
    const res = await fetch('/api/pelanggan/upload-bukti', { method: 'POST', body: fd })
    if(res.ok) { alert('Berhasil diupload'); fetchData(id) }
    else { alert('Gagal upload') }
    setUploading(false)
  }

  if (loading) return <div style={{display:'flex',justifyContent:'center',padding:'40px'}}><div className="spinner"></div></div>

  const currStepIdx = STATUS_STEPS.findIndex(s => s.key === pesanan.status)
  const activeTugas = pesanan.kurir_tugas?.[0]
  const showMap = ['menunggu_kurir', 'kurir_menuju_pickup', 'kurir_menuju_antar'].includes(pesanan.status)

  return (
    <div style={{padding:'24px',paddingBottom:'80px'}}>
      <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'24px'}}>
        <button onClick={()=>router.back()} className="btn btn-ghost btn-icon">←</button>
        <h1 style={{fontSize:'20px',fontWeight:'800'}}>Detail Pesanan</h1>
      </div>

      {/* QR Code */}
      <div className="card" style={{display:'flex',flexDirection:'column',alignItems:'center',marginBottom:'24px',textAlign:'center'}}>
        <div style={{background:'white',padding:'12px',borderRadius:'12px',marginBottom:'12px',border:'2px solid var(--border)'}}>
          <QRCode value={pesanan.qr_code} size={150} level="H" />
        </div>
        <div style={{fontFamily:'monospace',fontSize:'14px',fontWeight:'700',color:'var(--primary-light)',letterSpacing:'2px'}}>{pesanan.kode_pesanan}</div>
        <div style={{fontSize:'12px',color:'var(--text-muted)'}}>Tunjukkan QR Code ini ke Kurir saat pickup</div>
      </div>

      {/* Tracking Stepper */}
      <div className="card" style={{marginBottom:'24px'}}>
        <h2 style={{fontSize:'16px',fontWeight:'700',marginBottom:'24px'}}>Status Pesanan</h2>
        <div style={{position:'relative',paddingLeft:'24px'}}>
          <div style={{position:'absolute',left:'7px',top:'10px',bottom:'10px',width:'2px',background:'var(--border)'}} />
          {STATUS_STEPS.map((s, idx) => {
             const isDone = idx <= currStepIdx
             const isActive = idx === currStepIdx
             return (
               <div key={s.key} style={{position:'relative',marginBottom: idx===STATUS_STEPS.length-1?0:'24px'}}>
                 <div style={{position:'absolute',left:'-24px',top:'2px',width:'16px',height:'16px',borderRadius:'50%',background:isDone?'var(--primary)':'var(--bg-elevated)',border:`2px solid ${isDone?'var(--primary)':'var(--border)'}`,zIndex:2}} />
                 <div style={{fontWeight:isActive?'700':'500',color:isDone?'var(--text)':'var(--text-muted)'}}>{s.label}</div>
                 {isActive && <div style={{fontSize:'12px',color:'var(--primary-light)'}}>{STATUS_LABEL[pesanan.status]}</div>}
               </div>
             )
          })}
        </div>
      </div>

      {/* Kurir Map Info */}
      {showMap && activeTugas && (
        <div className="card" style={{marginBottom:'24px'}}>
          <h2 style={{fontSize:'16px',fontWeight:'700',marginBottom:'12px'}}>Kurir yang Bertugas</h2>
          <div style={{display:'flex',alignItems:'center',gap:'12px',marginBottom:'16px'}}>
             <div style={{width:'40px',height:'40px',borderRadius:'50%',background:'var(--primary)',color:'white',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:'700'}}>{activeTugas.kurir.name[0]}</div>
             <div>
               <div style={{fontWeight:'700'}}>{activeTugas.kurir.name}</div>
               <div style={{fontSize:'12px',color:'var(--text-muted)'}}>{activeTugas.kurir.phone}</div>
             </div>
          </div>
          {kurirLokasi ? (
             <div style={{height:'200px',borderRadius:'var(--radius-md)',overflow:'hidden'}}>
               <Map lat={kurirLokasi.lat} lng={kurirLokasi.lng} readOnly={true} />
             </div>
          ) : (
             <div style={{fontSize:'12px',color:'var(--text-muted)',textAlign:'center',padding:'24px',background:'var(--bg-elevated)',borderRadius:'var(--radius-md)'}}>Mencari lokasi kurir...</div>
          )}
        </div>
      )}

      {/* Pembayaran Upload */}
      <div className="card" style={{marginBottom:'24px'}}>
        <h2 style={{fontSize:'16px',fontWeight:'700',marginBottom:'12px'}}>Pembayaran</h2>
        <div style={{display:'flex',justifyContent:'space-between',marginBottom:'8px'}}>
          <span style={{color:'var(--text-muted)'}}>Metode</span>
          <span style={{fontWeight:'600'}}>{pesanan.pembayaran?.metode.toUpperCase()}</span>
        </div>
        <div style={{display:'flex',justifyContent:'space-between',marginBottom:'16px'}}>
          <span style={{color:'var(--text-muted)'}}>Total Bayar</span>
          <span style={{fontWeight:'800',color:'var(--primary-light)',fontSize:'18px'}}>{formatRupiah(pesanan.total_harga)}</span>
        </div>

        {pesanan.pembayaran?.metode === 'transfer' && pesanan.pembayaran?.status === 'menunggu' && (
          <form onSubmit={handleUploadBukti} style={{borderTop:'1px dashed var(--border)',paddingTop:'16px'}}>
            <p style={{fontSize:'12px',color:'var(--text-muted)',marginBottom:'12px'}}>Silakan transfer ke:<br/>BCA 12345678 a.n LaundryKu</p>
            <input type="file" accept="image/*" onChange={e=>setFile(e.target.files?.[0]||null)} required className="form-input" style={{padding:'8px',marginBottom:'12px'}} />
            <button type="submit" disabled={uploading || !file} className="btn btn-primary btn-full">{uploading ? 'Mengupload...' : 'Upload Bukti Transfer'}</button>
          </form>
        )}
        {pesanan.pembayaran?.status === 'menunggu_konfirmasi' && <div className="badge badge-warning">Bukti transfer menunggu konfirmasi admin</div>}
        {pesanan.pembayaran?.status === 'lunas' && <div className="badge badge-success">Lunas</div>}
      </div>

    </div>
  )
}
