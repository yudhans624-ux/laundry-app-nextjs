'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function KurirLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  const navs = [
    { href: '/kurir/home', icon: '🏍️', label: 'Tugas' },
    { href: '/kurir/scan', icon: '📷', label: 'Scan QR' },
    { href: '/kurir/profil', icon: '👤', label: 'Profil' },
  ]

  return (
    <div className="mobile-container">
      <div className="mobile-content" style={{background:'#f8fafc',minHeight:'100vh'}}>
        {children}
      </div>
      <div className="mobile-nav">
        {navs.map(n => {
          const active = pathname.startsWith(n.href)
          return (
            <Link key={n.href} href={n.href} className={`nav-item ${active?'active':''}`}>
              <div className="nav-icon" style={{fontSize:'20px',marginBottom:'2px'}}>{n.icon}</div>
              <span>{n.label}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
