'use client'
import { useState, useEffect } from 'react'

export default function AdminKurir() {
  const [kurir, setKurir] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'' })
  const [showAdd, setShowAdd] = useState(false)

  useEffect(() => { fetchKurir() }, [])

  async function fetchKurir() {
    setLoading(true)
    const res = await fetch('/api/admin/kurir')
    setKurir(await res.json())
    setLoading(false)
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/admin/kurir', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(form) })
    if(res.ok) { alert('Kurir ditambahkan'); setShowAdd(false); fetchKurir() }
    else { const d = await res.json(); alert(d.message) }
  }

  async function toggleActive(id: string, current: boolean) {
    const res = await fetch('/api/admin/kurir', { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ id, is_active: !current }) })
    if(res.ok) fetchKurir()
  }

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'24px'}}>
        <div>
          <h1 style={{fontSize:'24px',fontWeight:'800'}}>Manajemen Kurir</h1>
          <p style={{color:'var(--text-muted)',fontSize:'14px'}}>Kelola akun kurir dan pantau status aktif</p>
        </div>
        <button onClick={()=>setShowAdd(true)} className="btn btn-primary">+ Tambah Kurir</button>
      </div>

      <div className="card">
        {loading ? (
          <div style={{display:'flex',justifyContent:'center',padding:'40px'}}><div className="spinner"></div></div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead><tr>
                <th>Nama Kurir</th><th>Kontak</th><th>Status Aktif</th><th>Lokasi GPS</th><th>Tugas Terakhir</th><th>Aksi</th>
              </tr></thead>
              <tbody>
                {kurir.map((k) => (
                  <tr key={k.id}>
                    <td>
                      <div style={{fontWeight:'600'}}>{k.name}</div>
                      <div style={{fontSize:'12px',color:'var(--text-muted)'}}>{k.email}</div>
                    </td>
                    <td>{k.phone||'-'}</td>
                    <td>
                      <span className={`badge ${k.is_active?'badge-success':'badge-danger'}`}>{k.is_active?'Aktif':'Nonaktif'}</span>
                    </td>
                    <td>
                      {k.lat && k.lng ? (
                         <span className="badge badge-info">{k.lat.toFixed(4)}, {k.lng.toFixed(4)}</span>
                      ) : <span className="text-muted text-xs">Belum ada</span>}
                    </td>
                    <td>
                       {k.kurir_tugas?.[0] ? (
                         <div>
                           <span className="badge badge-secondary">{k.kurir_tugas[0].jenis} - {k.kurir_tugas[0].status}</span>
                         </div>
                       ) : '-'}
                    </td>
                    <td>
                       <button onClick={()=>toggleActive(k.id, k.is_active)} className={`btn btn-sm ${k.is_active?'btn-danger':'btn-success'}`}>
                         {k.is_active?'Nonaktifkan':'Aktifkan'}
                       </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 style={{marginBottom:'24px'}}>Tambah Kurir Baru</h2>
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label className="form-label">Nama Lengkap</label>
                <input className="form-input" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="form-input" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">No. HP</label>
                <input type="tel" className="form-input" required value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Password Sementara</label>
                <input type="password" className="form-input" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})} />
              </div>
              <div style={{display:'flex',gap:'12px',marginTop:'24px'}}>
                <button type="button" onClick={()=>setShowAdd(false)} className="btn btn-secondary" style={{flex:1}}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{flex:1}}>Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
