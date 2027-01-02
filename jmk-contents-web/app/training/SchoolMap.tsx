'use client'

import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { Point, Result } from './search'

export default function SchoolMap({ rows, center, onCenter, focus }: {
  rows: Result[]; center: Point | null; onCenter: (point: Point) => void; focus: {index: number} | null
}) {
  const box = useRef<HTMLDivElement>(null)
  const instance = useRef<L.Map | null>(null)
  const markers = useRef(new Map<number,L.Marker>())
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const element = box.current!
    const map = L.map(element, {scrollWheelZoom:false}).setView([36.3,127.8],7)
    instance.current = map
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).on('tileerror', () => setFailed(true)).addTo(map)
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(element)
    return () => { observer.disconnect(); map.remove(); instance.current = null }
  }, [])
  useEffect(() => {
    const map = instance.current!
    const layer = L.layerGroup().addTo(map)
    const bounds = L.latLngBounds([])
    markers.current.clear()
    if (center) {
      L.circleMarker(center,{radius:8,weight:3,color:'white',fillColor:'#2563eb',fillOpacity:1}).bindTooltip('검색 기준점').addTo(layer)
      bounds.extend(center)
    }
    rows.forEach(({name,point,address},i) => {
      if (!point) return
      const icon = L.divIcon({className:'',iconSize:[30,30],html:'<b style="display:grid;place-items:center;background:#065f46;color:white;border:2px solid white;border-radius:50%;height:30px;box-shadow:0 2px 5px #0005">'+(i+1)+'</b>'})
      const label = document.createElement('div')
      const title = document.createElement('strong')
      title.textContent = name
      label.append(title,document.createElement('br'),address)
      const marker = L.marker(point,{icon,title:name,alt:name}).addTo(layer).bindPopup(label)
      markers.current.set(i,marker)
      bounds.extend(point)
    })
    if (bounds.isValid()) map.fitBounds(bounds,{padding:[32,32],maxZoom:15,animate:false})
    return () => { layer.remove() }
  },[rows,center])
  useEffect(() => {
    if (!focus) return
    const marker = markers.current.get(focus.index)
    if (marker) {
      instance.current!.setView(marker.getLatLng(),16,{animate:false})
      marker.openPopup()
      box.current?.scrollIntoView({block:'center'})
    }
  },[focus])
  return <div className="relative isolate">
    <div ref={box} aria-label="훈련기관 위치 지도" role="region" className="h-72 rounded-xl border sm:h-96" />
    <button type="button" className="absolute right-3 top-3 z-[1000] rounded-full border bg-white px-4 py-2 text-sm font-bold text-emerald-900 shadow" onClick={()=>{
      const {lat,lng}=instance.current!.getCenter()
      onCenter([lat,lng])
    }}>지도 중심에서 재검색</button>
    {failed && <p className="mt-2 text-sm">일부 지도 배경을 불러오지 못했습니다. 목록의 주소와 길찾기 링크를 이용하세요.</p>}
  </div>
}
