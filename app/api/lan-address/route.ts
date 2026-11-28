// GET /api/lan-address  — addresses other devices can use to reach this server
// Returns { addresses: [{ label, address }] }. Used to build the phone-download QR code,
// since a "localhost" link would point the phone at itself.

import { NextResponse } from 'next/server'
import os from 'os'

export const dynamic = 'force-dynamic'

export async function GET() {
  const addresses: { label: string; address: string }[] = []
  for (const [name, infos] of Object.entries(os.networkInterfaces())) {
    if (/^(lo|docker|br-|veth|virbr)/.test(name)) continue   // not reachable from a phone
    for (const info of infos ?? []) {
      if (info.family !== 'IPv4' || info.internal) continue
      addresses.push({ label: name.startsWith('tailscale') ? 'Tailscale' : 'Wi-Fi / LAN', address: info.address })
    }
  }
  // Home network first; Tailscale only works if the phone is signed into the same tailnet.
  addresses.sort((a, b) => Number(a.label === 'Tailscale') - Number(b.label === 'Tailscale'))
  return NextResponse.json({ addresses })
}
