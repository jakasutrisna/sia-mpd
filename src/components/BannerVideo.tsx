"use client"

import { useEffect, useRef, useState } from 'react'

// Di HP dan bagi yang mematikan animasi, yang tampil hanya fotonya; videonya tidak ikut diunduh.
const BOLEH_VIDEO = '(min-width: 768px) and (prefers-reduced-motion: no-preference)'

export default function BannerVideo() {
  const video = useRef<HTMLVideoElement>(null)
  const [berjalan, setBerjalan] = useState(false)

  useEffect(() => {
    // Gagal diputar otomatis (mis. mode hemat daya) tidak masalah: fotonya tetap tampil
    if (window.matchMedia(BOLEH_VIDEO).matches) video.current?.play().catch(() => {})
  }, [])

  return (
    <>
      <video
        ref={video}
        muted
        loop
        playsInline
        preload="none"
        poster="/template/banner.jpg"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setBerjalan(true)}
        onPause={() => setBerjalan(false)}
        className="absolute inset-0 size-full object-cover"
      >
        <source src="/template/banner.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-arang/75" />
      <button
        type="button"
        onClick={() => (berjalan ? video.current?.pause() : video.current?.play().catch(() => {}))}
        className="absolute top-24 right-5 z-10 hidden min-h-11 items-center rounded-full border border-white/40 px-4 text-xs font-medium text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 md:flex"
      >
        {berjalan ? 'Jeda video' : 'Putar video'}
      </button>
    </>
  )
}
