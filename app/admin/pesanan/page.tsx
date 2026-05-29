'use client'
import { useState, useEffect } from 'react'
import { formatRupiah, formatTanggalWaktu, STATUS_COLOR, STATUS_LABEL } from '@/lib/utils'

export default function AdminPesanan() {
  const [pesanan, setPesanan] = useState<any[]>([])
  const [kurir, setKurir] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('semua')
  const [search, setSearch] = useState('')
  const [selectedPesanan, setSelectedPesanan] = useState<any>(null)
  
  // State for modals
  const [showTugasModal, setShowTugasModal] = useState(false)
  const [showBuktiModal, setShowBuktiModal] = useState(false)

  useEffect(() => { fetchPesanan(); fetchKurir() }, [filterStatus, search])

  async function fetchPesanan() {
    setLoading(true)
    const res = await fetch(`/api/admin/pesanan?status=${filterStatus}&search=${search}`)
    setPesanan(await res.json())
    setLoading(false)
  }

  async function fetchKurir() {
    const res = await fetch('/api/admin/kurir')
    setKurir(await res.json())
  }

  async function handleAction(action: string, id: string, extra?: any) {
    if (!confirm('Yakin ingin melanjutkan?')) return
    const res = await fetch('/api/admin/pesanan', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, pesanan_id: id, ...extra })
    })
    if (res.ok) {
      alert('Berhasil')
      fetchPesanan()
      if(showTugasModal) setShowTugasModal(false)
      if(showBuktiModal) setShowBuktiModal(false)
    } else {
      alert('Gagal')
    }
  }

  async function tugaskanOtomatis(id: string) {
    if (!confirm('Tugaskan kurir terdekat otomatis?')) return
    const res = await fetch(`/api/admin/pesanan/${id}/tugaskan-kurir-otomatis`, { method: 'POST' })
    const data = await res.json()
    if (res.ok) { alert(`Berhasil: ${data.message}`); fetchPesanan() }
    else alert(`Gagal: ${data.message}`)
  }

  return (
    <div>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'24px',flexWrap:'wrap',gap:'16px'}}>
        <div>
          <h1 style={{fontSize:'24px',fontWeight:'800'}}>Manajemen Pesanan</h1>
          <p style={{color:'var(--text-muted)',fontSize:'14px'}}>Sistem antrian FIFO (Pesanan terlama di atas)</p>
        </div>
        <div style={{display:'flex',gap:'12px',alignItems:'center'}}>
          <input className="form-input" placeholder="Cari pelanggan/kode..." value={search} onChange={e=>setSearch(e.target.value)} style={{width:'240px'}} />
          <select className="form-select" value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} style={{width:'180px'}}>
            <option value="semua">Semua Status</option>
            <option value="menunggu_konfirmasi">Menunggu Konfirmasi</option>
            <option value="dikonfirmasi">Dikonfirmasi</option>
            <option value="menunggu_kurir">Menunggu Kurir</option>
            <option value="sedang_diproses">Sedang Diproses</option>
            <option value="selesai">Selesai</option>
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div style={{display:'flex',justifyContent:'center',padding:'40px'}}><div className="spinner"></div></div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead><tr>
                <th>Waktu & Kode</th><th>Pelanggan</th><th>Paket & Berat</th><th>Status & Bayar</th><th>Kurir</th><th>Aksi</th>
              </tr></thead>
              <tbody>
                {pesanan.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{fontSize:'11px',color:'var(--text-muted)'}}>{formatTanggalWaktu(p.created_at)}</div>
                      <div style={{fontFamily:'monospace',fontSize:'13px',color:'var(--primary-light)',fontWeight:'600'}}>{p.kode_pesanan}</div>
                    </td>
                    <td>
                      <div style={{fontWeight:'600'}}>{p.user.name}</div>
                      <div style={{fontSize:'12px',color:'var(--text-secondary)'}}>{p.user.phone||'-'}</div>
                    </td>
                    <td>
                      <div style={{fontWeight:'600'}}>{p.paket.name}</div>
                      <div style={{fontSize:'12px',color:'var(--text-secondary)'}}>Est: {p.estimasi_berat}kg {p.berat_aktual?`| Akt: ${p.berat_aktual}kg`:''}</div>
                    </td>
                    <td>
                      <div style={{marginBottom:'6px'}}><span className={`badge ${STATUS_COLOR[p.status]}`}>{STATUS_LABEL[p.status]}</span></div>
                      <div>
                        {p.pembayaran?.metode==='transfer' && p.pembayaran.status==='menunggu_konfirmasi' && p.pembayaran.foto_bukti_url && (
                          <button onClick={()=>{setSelectedPesanan(p); setShowBuktiModal(true)}} className="btn btn-warning btn-sm" style={{fontSize:'10px'}}>Cek Bukti TF</button>
                        )}
                        {p.pembayaran?.status==='lunas' && <span className="badge badge-success">Lunas</span>}
                      </div>
                    </td>
                    <td>
                      {p.kurir_tugas?.[0] ? (
                        <div>
                          <div style={{fontSize:'13px',fontWeight:'600'}}>{p.kurir_tugas[0].kurir.name}</div>
                          <div style={{fontSize:'11px',color:'var(--text-muted)'}}>Tugas: {p.kurir_tugas[0].status}</div>
                        </div>
                      ) : '-'}
                    </td>
                    <td>
                      <div style={{display:'flex',gap:'8px',flexWrap:'wrap',maxWidth:'200px'}}>
                        {p.status === 'menunggu_konfirmasi' && (
                          <button onClick={()=>handleAction('konfirmasi', p.id)} className="btn btn-primary btn-sm">Konfirmasi</button>
                        )}
                        {p.status === 'dikonfirmasi' && !p.kurir_tugas?.length && (
                          <>
                            <button onClick={()=>tugaskanOtomatis(p.id)} className="btn btn-success btn-sm">Auto Kurir</button>
                            <button onClick={()=>{setSelectedPesanan(p); setShowTugasModal(true)}} className="btn btn-secondary btn-sm">Manual</button>
                          </>
                        )}
                        {p.status === 'pickup_selesai' && (
                          <button onClick={()=>{
                            const b = prompt('Masukkan berat aktual (kg):')
                            if(b) handleAction('update_status', p.id, { status:'sedang_diproses', berat_aktual:b })
                          }} className="btn btn-primary btn-sm">Proses Cuci</button>
                        )}
                        {p.status === 'sedang_diproses' && (
                          <button onClick={()=>handleAction('update_status', p.id, { status:'siap_antar' })} className="btn btn-primary btn-sm">Selesai Cuci</button>
                        )}
                        {p.status === 'siap_antar' && (
                           <>
                            <button onClick={()=>tugaskanOtomatis(p.id)} className="btn btn-success btn-sm">Auto Antar</button>
                            <button onClick={()=>{setSelectedPesanan(p); setShowTugasModal(true)}} className="btn btn-secondary btn-sm">Manual</button>
                          </>
                        )}
                        {p.pembayaran?.metode==='cash_admin' && p.pembayaran?.status!=='lunas' && p.status==='selesai' && (
                          <button onClick={()=>handleAction('tandai_lunas', p.id)} className="btn btn-success btn-sm">Lunas Cash</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {pesanan.length===0 && <tr><td colSpan={6} style={{textAlign:'center',padding:'32px',color:'var(--text-muted)'}}>Tidak ada data pesanan</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Tugaskan Kurir Manual */}
      {showTugasModal && selectedPesanan && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 style={{marginBottom:'16px'}}>Tugaskan Kurir (Manual)</h2>
            <p style={{fontSize:'13px',color:'var(--text-muted)',marginBottom:'16px'}}>Pesanan: {selectedPesanan.kode_pesanan}</p>
            <div style={{maxHeight:'300px',overflowY:'auto',marginBottom:'24px',display:'flex',flexDirection:'column',gap:'8px'}}>
              {kurir.map(k => (
                <div key={k.id} style={{padding:'12px',border:'1px solid var(--border)',borderRadius:'var(--radius-md)',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                  <div>
                    <div style={{fontWeight:'600'}}>{k.name}</div>
                    <div style={{fontSize:'11px',color:k.is_active?'var(--success)':'var(--danger)'}}>{k.is_active?'Aktif':'Nonaktif'}</div>
                  </div>
                  <button onClick={()=>handleAction('tugaskan_kurir', selectedPesanan.id, { kurir_id: k.id })} className="btn btn-primary btn-sm" disabled={!k.is_active}>Tugaskan</button>
                </div>
              ))}
            </div>
            <button onClick={()=>setShowTugasModal(false)} className="btn btn-secondary btn-full">Tutup</button>
          </div>
        </div>
      )}

      {/* Modal Bukti Transfer */}
      {showBuktiModal && selectedPesanan && (
        <div className="modal-overlay">
          <div className="modal">
            <h2 style={{marginBottom:'16px'}}>Bukti Transfer</h2>
            <div style={{marginBottom:'24px',textAlign:'center'}}>
              <img src={selectedPesanan.pembayaran.foto_bukti_url} alt="Bukti TF" style={{maxWidth:'100%',borderRadius:'var(--radius-md)',maxHeight:'400px',objectFit:'contain'}} />
              <div style={{marginTop:'12px',fontWeight:'600'}}>{formatRupiah(selectedPesanan.total_harga)}</div>
            </div>
            <div style={{display:'flex',gap:'12px'}}>
              <button onClick={()=>handleAction('tolak_transfer', selectedPesanan.id)} className="btn btn-danger" style={{flex:1}}>Tolak</button>
              <button onClick={()=>handleAction('konfirmasi_transfer', selectedPesanan.id)} className="btn btn-success" style={{flex:1}}>Konfirmasi & Lunas</button>
            </div>
            <button onClick={()=>setShowBuktiModal(false)} className="btn btn-secondary btn-full" style={{marginTop:'12px'}}>Tutup</button>
          </div>
        </div>
      )}
    </div>
  )
}
