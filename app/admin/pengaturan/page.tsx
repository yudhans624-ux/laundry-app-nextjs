'use client'
import { useState, useEffect } from 'react'
import { formatRupiah } from '@/lib/utils'

export default function AdminPengaturan() {
  const [paket, setPaket] = useState<any[]>([])
  const [rekening, setRekening] = useState<any[]>([])

  useEffect(() => { fetchPaket(); fetchRekening() }, [])

  async function fetchPaket() {
    const res = await fetch('/api/admin/paket-layanan')
    setPaket(await res.json())
  }
  async function fetchRekening() {
    const res = await fetch('/api/admin/rekening-bank')
    setRekening(await res.json())
  }

  async function hapusPaket(id:string) {
    if(!confirm('Nonaktifkan paket?')) return
    await fetch(`/api/admin/paket-layanan?id=${id}`, {method:'DELETE'})
    fetchPaket()
  }
  async function hapusRekening(id:string) {
    if(!confirm('Hapus rekening?')) return
    await fetch(`/api/admin/rekening-bank?id=${id}`, {method:'DELETE'})
    fetchRekening()
  }

  // State form
  const [formPaket, setFormPaket] = useState({ name:'', description:'', price_per_kg:0, estimation_days:1 })
  const [formRekening, setFormRekening] = useState({ nama_bank:'', nomor_rekening:'', atas_nama:'' })

  async function simpanPaket(e:React.FormEvent) {
    e.preventDefault()
    await fetch('/api/admin/paket-layanan', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(formPaket)})
    setFormPaket({ name:'', description:'', price_per_kg:0, estimation_days:1 })
    fetchPaket()
  }
  
  async function simpanRekening(e:React.FormEvent) {
    e.preventDefault()
    await fetch('/api/admin/rekening-bank', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(formRekening)})
    setFormRekening({ nama_bank:'', nomor_rekening:'', atas_nama:'' })
    fetchRekening()
  }

  return (
    <div>
      <h1 style={{fontSize:'24px',fontWeight:'800',marginBottom:'24px'}}>Pengaturan Sistem</h1>

      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(300px,1fr))',gap:'24px'}}>
        
        {/* Paket Layanan */}
        <div className="card">
          <h2 style={{fontSize:'16px',fontWeight:'700',marginBottom:'16px'}}>Daftar Paket Layanan</h2>
          <div style={{display:'flex',flexDirection:'column',gap:'12px',marginBottom:'24px'}}>
            {paket.map(p => (
              <div key={p.id} style={{padding:'12px',border:'1px solid var(--border)',borderRadius:'var(--radius-md)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <div>
                  <div style={{fontWeight:'600'}}>{p.name} <span style={{fontSize:'11px',color:'var(--text-muted)'}}>({p.estimation_days} hari)</span></div>
                  <div style={{fontSize:'13px',color:'var(--primary-light)'}}>{formatRupiah(p.price_per_kg)} / kg</div>
                </div>
                <button onClick={()=>hapusPaket(p.id)} className="btn btn-sm btn-danger">Hapus</button>
              </div>
            ))}
          </div>

          <form onSubmit={simpanPaket} style={{background:'var(--bg-elevated)',padding:'16px',borderRadius:'var(--radius-md)'}}>
            <h3 style={{fontSize:'14px',fontWeight:'600',marginBottom:'12px'}}>Tambah Paket</h3>
            <div className="form-group">
              <input placeholder="Nama Paket" className="form-input" required value={formPaket.name} onChange={e=>setFormPaket({...formPaket,name:e.target.value})} />
            </div>
            <div className="form-group" style={{display:'flex',gap:'8px'}}>
              <input type="number" placeholder="Harga/Kg" className="form-input" required value={formPaket.price_per_kg||''} onChange={e=>setFormPaket({...formPaket,price_per_kg:Number(e.target.value)})} />
              <input type="number" placeholder="Est. Hari" className="form-input" required value={formPaket.estimation_days||''} onChange={e=>setFormPaket({...formPaket,estimation_days:Number(e.target.value)})} />
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-sm">Simpan Paket</button>
          </form>
        </div>

        {/* Rekening Bank */}
        <div className="card">
          <h2 style={{fontSize:'16px',fontWeight:'700',marginBottom:'16px'}}>Daftar Rekening Bank</h2>
          <div style={{display:'flex',flexDirection:'column',gap:'12px',marginBottom:'24px'}}>
            {rekening.map(r => (
              <div key={r.id} style={{padding:'12px',border:'1px solid var(--border)',borderRadius:'var(--radius-md)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <div>
                  <div style={{fontWeight:'600'}}>{r.nama_bank} - {r.nomor_rekening}</div>
                  <div style={{fontSize:'12px',color:'var(--text-muted)'}}>a.n {r.atas_nama}</div>
                </div>
                <button onClick={()=>hapusRekening(r.id)} className="btn btn-sm btn-danger">Hapus</button>
              </div>
            ))}
          </div>

          <form onSubmit={simpanRekening} style={{background:'var(--bg-elevated)',padding:'16px',borderRadius:'var(--radius-md)'}}>
            <h3 style={{fontSize:'14px',fontWeight:'600',marginBottom:'12px'}}>Tambah Rekening</h3>
            <div className="form-group">
              <input placeholder="Nama Bank (BCA, Mandiri...)" className="form-input" required value={formRekening.nama_bank} onChange={e=>setFormRekening({...formRekening,nama_bank:e.target.value})} />
            </div>
            <div className="form-group">
              <input placeholder="Nomor Rekening" className="form-input" required value={formRekening.nomor_rekening} onChange={e=>setFormRekening({...formRekening,nomor_rekening:e.target.value})} />
            </div>
            <div className="form-group">
              <input placeholder="Atas Nama" className="form-input" required value={formRekening.atas_nama} onChange={e=>setFormRekening({...formRekening,atas_nama:e.target.value})} />
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-sm">Simpan Rekening</button>
          </form>
        </div>

      </div>
    </div>
  )
}
