'use client'
import { useState, useEffect } from 'react'
import { signOut, useSession } from 'next-auth/react'

export default function PelangganProfil() {
  const { data: session } = useSession()
  const [form, setForm] = useState({ name:'', phone:'' })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/user/profile').then(r=>r.json()).then(data => {
      setForm({ name: data.name, phone: data.phone||'' })
      setLoading(false)
    })
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch('/api/user/profile', { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(form) })
    if(res.ok) alert('Profil disimpan')
    else alert('Gagal menyimpan profil')
    setLoading(false)
  }

  return (
    <div style={{padding:'24px',paddingBottom:'80px'}}>
      <h1 style={{fontSize:'20px',fontWeight:'800',marginBottom:'24px'}}>Profil Saya</h1>

      {loading ? (
        <div style={{display:'flex',justifyContent:'center',padding:'40px'}}><div className="spinner"></div></div>
      ) : (
        <div className="card">
          <div style={{display:'flex',alignItems:'center',gap:'16px',marginBottom:'24px'}}>
             <div style={{width:'64px',height:'64px',borderRadius:'50%',background:'var(--primary)',color:'white',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:'700',fontSize:'24px'}}>
               {form.name[0]?.toUpperCase()}
             </div>
             <div>
               <div style={{fontWeight:'700',fontSize:'16px'}}>{session?.user?.email}</div>
               <div className="badge badge-info" style={{marginTop:'4px'}}>Pelanggan</div>
             </div>
          </div>

          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">Nama Lengkap</label>
              <input className="form-input" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">No. HP</label>
              <input type="tel" className="form-input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary btn-full" style={{marginBottom:'16px'}}>Simpan Profil</button>
          </form>

          <div className="divider"></div>
          <button onClick={()=>signOut({callbackUrl:'/login'})} className="btn btn-danger btn-full btn-outline">Keluar</button>
        </div>
      )}
    </div>
  )
}
