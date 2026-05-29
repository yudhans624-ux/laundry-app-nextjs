'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { formatRupiah } from '@/lib/utils'

const Map = dynamic(() => import('@/components/LeafletMap'), { ssr: false, loading: ()=><div className="skeleton" style={{width:'100%',height:'100%'}}></div> })

export default function PelangganPesan() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [paket, setPaket] = useState<any[]>([])
  
  // Form State
  const [paketId, setPaketId] = useState('')
  const [estimasiBerat, setEstimasiBerat] = useState('1')
  const [alamatPickup, setAlamatPickup] = useState('')
  const [lat, setLat] = useState(-6.200000)
  const [lng, setLng] = useState(106.816666)
  const [tglPickup, setTglPickup] = useState('')
  const [jamPickup, setJamPickup] = useState('')
  const [catatan, setCatatan] = useState('')
  const [metodeBayar, setMetodeBayar] = useState('cod')

  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/admin/paket-layanan').then(r=>r.json()).then(setPaket)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(p => { setLat(p.coords.latitude); setLng(p.coords.longitude) })
    }
  }, [])

  const selectedPaket = paket.find(p => p.id === paketId)
  const totalHarga = selectedPaket ? selectedPaket.price_per_kg * parseFloat(estimasiBerat||'0') : 0

  async function submitPesanan() {
    setLoading(true)
    const res = await fetch('/api/pelanggan/pesanan', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        paket_id: paketId, estimasi_berat: estimasiBerat,
        alamat_pickup: alamatPickup, lat, lng,
        tanggal_pickup: tglPickup, jam_pickup: jamPickup,
        catatan, metode_pembayaran: metodeBayar
      })
    })
    const data = await res.json()
    if (res.ok) {
      router.push(`/pelanggan/tracking/${data.id}`)
    } else {
      alert(data.message)
      setLoading(false)
    }
  }

  return (
    <div style={{padding:'24px',paddingBottom:'80px'}}>
      <h1 style={{fontSize:'20px',fontWeight:'800',marginBottom:'24px'}}>Buat Pesanan</h1>

      {/* Stepper Indicator */}
      <div style={{display:'flex',gap:'8px',marginBottom:'32px'}}>
        {[1,2,3].map(i => (
          <div key={i} style={{flex:1,height:'4px',borderRadius:'2px',background: step>=i ? 'var(--primary)' : 'var(--border)',transition:'all 0.3s'}} />
        ))}
      </div>

      {step === 1 && (
        <div className="card fade-in">
          <h2 style={{fontSize:'16px',fontWeight:'700',marginBottom:'16px'}}>1. Pilih Layanan</h2>
          <div style={{display:'flex',flexDirection:'column',gap:'12px',marginBottom:'24px'}}>
            {paket.map(p => (
              <div key={p.id} onClick={()=>setPaketId(p.id)} style={{padding:'16px',border:`2px solid ${paketId===p.id?'var(--primary)':'var(--border)'}`,borderRadius:'var(--radius-md)',cursor:'pointer',transition:'all 0.2s',background:paketId===p.id?'rgba(99,102,241,0.05)':'transparent'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'4px'}}>
                  <div style={{fontWeight:'700'}}>{p.name}</div>
                  <div style={{fontWeight:'700',color:'var(--primary-light)'}}>{formatRupiah(p.price_per_kg)}/kg</div>
                </div>
                <div style={{fontSize:'12px',color:'var(--text-muted)'}}>{p.description} (Est. {p.estimation_days} hari)</div>
              </div>
            ))}
          </div>
          <div className="form-group">
            <label className="form-label">Estimasi Berat (Kg)</label>
            <input type="number" min="1" className="form-input" value={estimasiBerat} onChange={e=>setEstimasiBerat(e.target.value)} />
            <div style={{fontSize:'11px',color:'var(--text-muted)',marginTop:'4px'}}>Berat pasti akan ditimbang oleh kurir</div>
          </div>
          <button onClick={()=>setStep(2)} disabled={!paketId || !estimasiBerat} className="btn btn-primary btn-full btn-lg">Lanjut: Lokasi Pickup</button>
        </div>
      )}

      {step === 2 && (
        <div className="card fade-in">
          <h2 style={{fontSize:'16px',fontWeight:'700',marginBottom:'16px'}}>2. Lokasi & Waktu Pickup</h2>
          
          <div className="form-group">
            <label className="form-label">Pilih Titik Lokasi GPS</label>
            <div style={{height:'200px',borderRadius:'var(--radius-md)',overflow:'hidden',marginBottom:'8px'}}>
              <Map lat={lat} lng={lng} onChange={(la,lo)=>{setLat(la); setLng(lo)}} />
            </div>
            <div style={{fontSize:'11px',color:'var(--primary-light)',textAlign:'center'}}>Geser marker atau klik peta untuk atur lokasi</div>
          </div>

          <div className="form-group">
            <label className="form-label">Alamat Lengkap</label>
            <textarea className="form-input" rows={3} placeholder="Nama jalan, RT/RW, patokan..." value={alamatPickup} onChange={e=>setAlamatPickup(e.target.value)} />
          </div>

          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px',marginBottom:'16px'}}>
            <div className="form-group mb-0">
              <label className="form-label">Tanggal</label>
              <input type="date" className="form-input" value={tglPickup} onChange={e=>setTglPickup(e.target.value)} />
            </div>
            <div className="form-group mb-0">
              <label className="form-label">Jam</label>
              <input type="time" className="form-input" value={jamPickup} onChange={e=>setJamPickup(e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Catatan Tambahan (Opsional)</label>
            <input type="text" className="form-input" placeholder="Misal: Baju putih dipisah" value={catatan} onChange={e=>setCatatan(e.target.value)} />
          </div>

          <div style={{display:'flex',gap:'12px'}}>
            <button onClick={()=>setStep(1)} className="btn btn-secondary" style={{flex:1}}>Kembali</button>
            <button onClick={()=>setStep(3)} disabled={!alamatPickup || !tglPickup || !jamPickup} className="btn btn-primary" style={{flex:2}}>Lanjut: Pembayaran</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="card fade-in">
          <h2 style={{fontSize:'16px',fontWeight:'700',marginBottom:'16px'}}>3. Pembayaran & Konfirmasi</h2>
          
          <div style={{background:'var(--bg-elevated)',padding:'16px',borderRadius:'var(--radius-md)',marginBottom:'24px'}}>
            <div style={{fontSize:'12px',color:'var(--text-muted)',marginBottom:'4px'}}>Total Estimasi</div>
            <div style={{fontSize:'28px',fontWeight:'800',color:'var(--primary-light)'}}>{formatRupiah(totalHarga)}</div>
            <div className="divider"></div>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:'13px',marginBottom:'8px'}}>
              <span style={{color:'var(--text-muted)'}}>Layanan</span>
              <span style={{fontWeight:'600'}}>{selectedPaket?.name}</span>
            </div>
            <div style={{display:'flex',justifyContent:'space-between',fontSize:'13px'}}>
              <span style={{color:'var(--text-muted)'}}>Est. Berat</span>
              <span style={{fontWeight:'600'}}>{estimasiBerat} kg</span>
            </div>
          </div>

          <h3 style={{fontSize:'14px',fontWeight:'600',marginBottom:'12px'}}>Pilih Metode Pembayaran</h3>
          <div style={{display:'flex',flexDirection:'column',gap:'12px',marginBottom:'24px'}}>
            {[
              { id:'cod', label:'COD (Bayar tunai ke kurir)' },
              { id:'transfer', label:'Transfer Bank (Upload bukti)' }
            ].map(m => (
              <label key={m.id} style={{display:'flex',alignItems:'center',gap:'12px',padding:'12px',border:`1px solid ${metodeBayar===m.id?'var(--primary)':'var(--border)'}`,borderRadius:'var(--radius-md)',cursor:'pointer'}}>
                <input type="radio" name="metode" checked={metodeBayar===m.id} onChange={()=>setMetodeBayar(m.id)} style={{accentColor:'var(--primary)'}} />
                <span style={{fontSize:'14px',fontWeight:'500'}}>{m.label}</span>
              </label>
            ))}
          </div>

          <div style={{display:'flex',gap:'12px'}}>
            <button onClick={()=>setStep(2)} className="btn btn-secondary" style={{flex:1}}>Kembali</button>
            <button onClick={submitPesanan} disabled={loading} className="btn btn-primary" style={{flex:2}}>
              {loading ? 'Memproses...' : 'Buat Pesanan'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
