'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'

const navItems = [
  { href:'/admin/dashboard', icon:'📊', label:'Dashboard' },
  { href:'/admin/pesanan', icon:'📦', label:'Pesanan' },
  { href:'/admin/kurir', icon:'🏍️', label:'Kurir' },
  { href:'/admin/laporan', icon:'📈', label:'Laporan' },
  { href:'/admin/pengaturan', icon:'⚙️', label:'Pengaturan' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="admin-layout">
      {/* Overlay mobile */}
      {sidebarOpen && <div onClick={()=>setSidebarOpen(false)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.5)',zIndex:35}} />}

      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen?'open':''}`}>
        <div className="admin-sidebar-logo">
          <div className="logo-icon"><span style={{fontSize:'20px'}}>🧺</span></div>
          <div>
            <div className="logo-text">LaundryKu</div>
            <div style={{fontSize:'10px',color:'var(--text-muted)',marginTop:'-2px'}}>Admin Panel</div>
          </div>
        </div>

        <nav className="admin-sidebar-nav">
          <div style={{fontSize:'10px',fontWeight:'700',color:'var(--text-muted)',letterSpacing:'0.1em',padding:'8px 14px',marginBottom:'4px'}}>MENU UTAMA</div>
          {navItems.map(item => (
            <Link key={item.href} href={item.href} className={`sidebar-link ${pathname.startsWith(item.href)?'active':''}`} onClick={()=>setSidebarOpen(false)}>
              <span style={{fontSize:'18px'}}>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
          <div style={{flex:1}} />
          <div className="divider" />
          <div style={{padding:'8px 14px'}}>
            <div style={{display:'flex',alignItems:'center',gap:'10px',marginBottom:'12px'}}>
              <div style={{width:'36px',height:'36px',borderRadius:'50%',background:'linear-gradient(135deg,var(--primary),var(--secondary))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'14px',fontWeight:'700'}}>
                {session?.user?.name?.[0]?.toUpperCase()||'A'}
              </div>
              <div>
                <div style={{fontSize:'13px',fontWeight:'600'}}>{session?.user?.name}</div>
                <div style={{fontSize:'11px',color:'var(--text-muted)'}}>Administrator</div>
              </div>
            </div>
            <button onClick={()=>signOut({callbackUrl:'/login'})} className="btn btn-ghost btn-full btn-sm" style={{justifyContent:'flex-start',gap:'8px'}}>
              🚪 <span>Keluar</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main */}
      <div className="admin-main">
        <header className="admin-topbar">
          <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
            <button className="btn btn-ghost btn-icon" style={{display:'none'}} onClick={()=>setSidebarOpen(!sidebarOpen)} id="sidebar-toggle">☰</button>
            <div>
              <div style={{fontSize:'16px',fontWeight:'700'}}>{navItems.find(n=>pathname.startsWith(n.href))?.label||'Admin'}</div>
              <div style={{fontSize:'12px',color:'var(--text-muted)'}}>{new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</div>
            </div>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:'12px'}}>
            <div style={{fontSize:'13px',color:'var(--text-secondary)'}}>Halo, <strong>{session?.user?.name?.split(' ')[0]}</strong></div>
          </div>
        </header>
        <main className="admin-content">{children}</main>
      </div>

      <style>{`@media(max-width:768px){#sidebar-toggle{display:flex!important;}}`}</style>
    </div>
  )
}
