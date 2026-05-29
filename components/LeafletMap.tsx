'use client'
import { useEffect } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface MapProps { lat: number; lng: number; onChange?: (lat:number, lng:number)=>void; readOnly?: boolean }

export default function LeafletMap({ lat, lng, onChange, readOnly=false }: MapProps) {
  useEffect(() => {
    // Fix leaflet marker icon issue in Next.js
    delete (L.Icon.Default.prototype as any)._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    })

    const map = L.map('map').setView([lat, lng], 15)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' }).addTo(map)
    
    let marker = L.marker([lat, lng], { draggable: !readOnly }).addTo(map)

    if (!readOnly) {
      marker.on('dragend', (e) => {
        const pos = e.target.getLatLng()
        if (onChange) onChange(pos.lat, pos.lng)
      })
      map.on('click', (e) => {
        marker.setLatLng(e.latlng)
        if (onChange) onChange(e.latlng.lat, e.latlng.lng)
      })
    }

    return () => { map.remove() }
  }, [lat, lng, readOnly])

  return <div id="map" style={{width:'100%',height:'100%',borderRadius:'var(--radius-md)',zIndex:1}} />
}
