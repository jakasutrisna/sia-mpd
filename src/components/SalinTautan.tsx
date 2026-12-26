"use client"

import { useState } from 'react'

export default function SalinTautan({ path, children }: { path: string; children: React.ReactNode }) {
  const [tersalin, setTersalin] = useState(false)

  const handleSalin = async () => {
    const url = window.location.origin + path
    try {
      await navigator.clipboard.writeText(url)
      setTersalin(true)
      setTimeout(() => setTersalin(false), 2000)
    } catch {
      prompt('Salin tautan ini:', url) // clipboard hanya tersedia di https atau localhost
    }
  }

  return (
    <button type="button" onClick={handleSalin} className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white shadow hover:bg-blue-700">
      <span aria-live="polite">{tersalin ? 'Tautan tersalin' : children}</span>
    </button>
  )
}
