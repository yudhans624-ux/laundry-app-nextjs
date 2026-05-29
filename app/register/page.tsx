'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    const res = await fetch('/api/auth/register', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(form) })
    const data = await res.json()
    if (!res.ok) { setError(data.message); setLoading(false); return }
    router.push('/login?registered=1')
  }

  return (
    <div className="mobile-container gradient-hero" style={{display:'flex',alignItems:'center',justifyContent:'center',minHeight:'100vh'}}>
      <div style={{width:'100%',padding:'32px 24px',maxWidth:'400px'}}>
        <div style={{textAlign:'center',marginBottom:'32px'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'12px',marginBottom:'8px'}}>
            <div className="logo-icon"><span>🧺</span></div>
            <span className="logo-text" style={{fontSize:'28px'}}>LaundryKu</span>
          </div>
        </div>

        <div className="card" style={{padding:'28px'}}>
          <h1 style={{fontSize:'20px',fontWeight:'700',marginBottom:'6px'}}>Daftar Akun</h1>
          <p style={{color:'var(--text-muted)',fontSize:'13px',marginBottom:'24px'}}>Buat akun baru sebagai pelanggan</p>

          {error && (
            <div style={{background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.3)',borderRadius:'var(--radius-md)',padding:'12px',marginBottom:'16px',fontSize:'13px',color:'#f87171'}}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleRegister}>
            {[
              {key:'name',label:'Nama Lengkap',type:'text',ph:'Nama lengkap Anda'},
              {key:'email',label:'Email',type:'email',ph:'contoh@email.com'},
              {key:'phone',label:'No. HP (opsional)',type:'tel',ph:'08xxxxxxxxxx'},
              {key:'password',label:'Password',type:'password',ph:'Min. 6 karakter'},
            ].map(f => (
              <div className="form-group" key={f.key}>
                <label className="form-label">{f.label}</label>
                <input className="form-input" type={f.type} placeholder={f.ph}
                  value={(form as any)[f.key]}
                  onChange={e=>setForm({...form,[f.key]:e.target.value})}
                  required={f.key !== 'phone'} minLength={f.key==='password'?6:undefined} />
              </div>
            ))}
            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{marginTop:'8px'}}>
              {loading ? <><div className="spinner" style={{width:'16px',height:'16px'}}></div> Mendaftar...</> : '✨ Daftar Sekarang'}
            </button>
          </form>

          <div className="divider"></div>
          <p style={{textAlign:'center',fontSize:'13px',color:'var(--text-muted)'}}>
            Sudah punya akun?{' '}
            <Link href="/login" style={{color:'var(--primary-light)',fontWeight:'600',textDecoration:'none'}}>Masuk</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
