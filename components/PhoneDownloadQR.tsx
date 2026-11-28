// PhoneDownloadQR — QR code that downloads `path` from this server onto a phone.

'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

interface Address { label: string; address: string }

export default function PhoneDownloadQR({ path }: { path: string }) {
  const [addresses, setAddresses] = useState<Address[] | null>(null)
  const [idx, setIdx]             = useState(0)
  const [image, setImage]         = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/lan-address')
      .then(r => r.json())
      .then(d => setAddresses(d.addresses ?? []))
      .catch(() => setAddresses([]))
  }, [])

  const picked = addresses?.[idx]
  const url = picked
    ? `${window.location.protocol}//${picked.address}:${window.location.port}${path}`
    : null

  useEffect(() => {
    if (!url) return
    let cancelled = false
    QRCode.toDataURL(url, { width: 440, margin: 2 })
      .then(data => { if (!cancelled) setImage(data) })
      .catch(() => { if (!cancelled) setImage(null) })
    return () => { cancelled = true }
  }, [url])

  if (addresses === null) return null
  if (!picked) {
    return <p className="text-xs text-gray-600 mt-3 text-center">No network address found, so there&apos;s no phone QR code.</p>
  }

  return (
    <div className="mt-4 bg-gray-900 border border-gray-700 rounded-xl p-4 flex flex-col items-center text-center">
      <p className="text-sm font-semibold text-gray-200 mb-3">Scan to download on your phone</p>
      {image && (
        // eslint-disable-next-line @next/next/no-img-element -- a generated data URL
        <img src={image} alt="QR code for the playlist download" className="w-56 h-56 rounded-lg" />
      )}
      {addresses.length > 1 && (
        <div className="flex gap-3 mt-3 text-xs">
          {addresses.map((a, i) => (
            <button
              key={a.address}
              onClick={() => setIdx(i)}
              className={`pb-0.5 border-b-2 transition ${
                i === idx ? 'border-blue-500 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
      <p className="text-xs text-gray-500 mt-3 break-all">{url}</p>
      <p className="text-xs text-gray-600 mt-2">
        {picked.label === 'Tailscale'
          ? 'Your phone needs Tailscale connected to the same account.'
          : 'Your phone needs to be on the same Wi-Fi as this computer.'}
      </p>
    </div>
  )
}
