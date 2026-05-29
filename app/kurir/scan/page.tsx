'use client'
import { useState, useEffect } from 'react'
import { Html5QrcodeScanner } from 'html5-qrcode'

export default function KurirScan() {
  const [scanned, setScanned] = useState<any>(null)

  useEffect(() => {
    const scanner = new Html5QrcodeScanner('qr-reader', { fps: 10, qrbox: { width: 250, height: 250 } }, false)
    scanner.render((text) => {
       try {
         const data = JSON.parse(text)
         if (data.kode && data.user_id) {
            setScanned(data)
            scanner.clear()
         }
       } catch {
         // Ignore invalid QR
       }
    }, (err) => { /* ignore */ })
    
    return () => { scanner.clear().catch(e=>console.log(e)) }
  }, [])

  return (
    <div style={{padding:'24px',paddingBottom:'80px'}}>
       <h1 style={{fontSize:'20px',fontWeight:'800',marginBottom:'24px'}}>Scan QR Code Pelanggan</h1>
       
       {!scanned ? (
         <div className="card" style={{padding:'12px',overflow:'hidden'}}>
            <div id="qr-reader" style={{width:'100%',border:'none'}} />
         </div>
       ) : (
         <div className="card text-center" style={{textAlign:'center'}}>
            <div style={{fontSize:'48px',marginBottom:'16px'}}>✅</div>
            <h2 style={{fontSize:'16px',fontWeight:'700',marginBottom:'4px'}}>QR Code Valid!</h2>
            <div style={{fontFamily:'monospace',fontSize:'16px',fontWeight:'700',color:'var(--primary-light)',marginBottom:'16px'}}>{scanned.kode}</div>
            
            <div style={{background:'var(--bg-elevated)',padding:'12px',borderRadius:'8px',marginBottom:'24px',textAlign:'left'}}>
              <div style={{fontSize:'12px',color:'var(--text-muted)'}}>Paket Layanan:</div>
              <div style={{fontSize:'14px',fontWeight:'600',marginBottom:'8px'}}>{scanned.paket}</div>
              <div style={{fontSize:'12px',color:'var(--text-muted)'}}>Total Tagihan:</div>
              <div style={{fontSize:'16px',fontWeight:'800',color:'var(--primary)'}}>Rp {scanned.total.toLocaleString('id-ID')}</div>
            </div>

            <button onClick={()=>{setScanned(null); window.location.reload()}} className="btn btn-primary btn-full">Scan Ulang</button>
         </div>
       )}
    </div>
  )
}
