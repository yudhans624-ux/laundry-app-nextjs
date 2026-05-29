'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function PelangganLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  const navs = [
    { href: '/pelanggan/home', icon: '🏠', label: 'Beranda' },
    { href: '/pelanggan/pesan', icon: '🧺', label: 'Pesan' },
    { href: '/pelanggan/riwayat', icon: '📜', label: 'Riwayat' },
    { href: '/pelanggan/profil', icon: '👤', label: 'Profil' },
  ]

  return (
    <div className="mobile-container">
      <div className="mobile-content">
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
