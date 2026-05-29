'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    const res = await signIn('credentials', { email, password, redirect: false })
    if (res?.error) { setError('Email atau password salah'); setLoading(false); return }
    router.push('/')
  }

  return (
    <div className="mobile-container gradient-hero" style={{display:'flex',alignItems:'center',justifyContent:'center',minHeight:'100vh'}}>
      <div style={{width:'100%',padding:'32px 24px',maxWidth:'400px'}}>
        {/* Logo */}
        <div style={{textAlign:'center',marginBottom:'40px'}}>
          <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'12px',marginBottom:'8px'}}>
            <div className="logo-icon"><span>🧺</span></div>
            <span className="logo-text" style={{fontSize:'28px'}}>LaundryKu</span>
          </div>
          <p style={{color:'var(--text-muted)',fontSize:'14px'}}>Layanan Laundry Terpercaya</p>
        </div>

        <div className="card" style={{padding:'28px'}}>
          <h1 style={{fontSize:'20px',fontWeight:'700',marginBottom:'6px'}}>Masuk</h1>
          <p style={{color:'var(--text-muted)',fontSize:'13px',marginBottom:'24px'}}>Masukkan akun Anda untuk melanjutkan</p>

          {error && (
            <div style={{background:'rgba(239,68,68,0.1)',border:'1px solid rgba(239,68,68,0.3)',borderRadius:'var(--radius-md)',padding:'12px 16px',marginBottom:'16px',fontSize:'13px',color:'#f87171'}}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="contoh@email.com" value={email} onChange={e=>setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="••••••••" value={password} onChange={e=>setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{marginTop:'8px'}}>
              {loading ? <><div className="spinner" style={{width:'16px',height:'16px'}}></div> Masuk...</> : '🔑 Masuk'}
            </button>
          </form>

          <div className="divider"></div>
          <p style={{textAlign:'center',fontSize:'13px',color:'var(--text-muted)'}}>
            Belum punya akun?{' '}
            <Link href="/register" style={{color:'var(--primary-light)',fontWeight:'600',textDecoration:'none'}}>Daftar sekarang</Link>
          </p>
        </div>

        <p style={{textAlign:'center',fontSize:'11px',color:'var(--text-muted)',marginTop:'24px'}}>
          Admin: admin@laundry.com | Kurir: kurir1@laundry.com
        </p>
      </div>
    </div>
  )
}
