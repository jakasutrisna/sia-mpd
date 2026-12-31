"use client"

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/src/utils/supabase/client'
import KepalaHalaman from '@/src/components/KepalaHalaman'
import { labelProdi } from '@/src/utils/prodi'
import { ambilStatistikProdi, type StatistikProdi } from '@/src/utils/statistik'
import { urutkanDosen } from '@/src/utils/urutkanDosen'

// Avatar SVG Bawaan (Tanpa Perlu Upload File Asset Tambahan)
const AvatarMale = () => (
  // <svg className="w-full h-full text-blue-300 bg-blue-50" viewBox="0 0 24 24" fill="currentColor">
  //   <path d="M12 2a5 5 0 100 10 5 5 0 000-10zM4 21v-1a7 7 0 0114 0v1H4z" />
  // </svg>
  <svg className="w-full h-full text-blue-300 bg-blue-50"  fill="currentColor" xmlns="http://www.w3.org/2000/svg" shapeRendering="geometricPrecision" textRendering="geometricPrecision" imageRendering="optimizeQuality" fillRule="evenodd" clipRule="evenodd" viewBox="0 0 512 512"><path fill="#194794" fillRule="nonzero" d="M318.647 319.401c17.395 38.715 58.464 45.55 93.095 52.245C462.398 381.432 512 429.266 512 483.478v22.094c0 3.725-3.04 6.765-6.775 6.765H6.775c-3.735 0-6.775-3.04-6.775-6.765v-19.988c0-65.14 52.682-103.616 105.911-110.739 38.724-5.175 70.951-10.431 84.581-57.241 3.527 3.089 7.233 6.208 11.008 9.566 35.277 31.363 75.025 32.724 109.01-.049 2.792-2.703 5.524-5.246 8.137-7.72z"/><path fill="#D2A75F" fillRule="nonzero" d="M318.647 319.411c9.1 20.247 24.677 31.781 42.409 39.122-59.984 44.01-142.797 41.466-204.49 3.855 18.687-10.064 28.045-24.638 33.907-44.795 3.526 3.09 7.242 6.21 11.027 9.577 35.277 31.363 75.025 32.724 109.01-.049 2.792-2.703 5.524-5.246 8.137-7.71z"/><path fill="#DBB26F" fillRule="nonzero" d="M259.328 391.058c-35.873.159-71.955-9.895-102.762-28.67 18.617-10.024 28.214-24.826 33.916-44.795 3.537 3.09 7.233 6.21 11.018 9.577 18.528 16.472 38.307 24.667 57.828 23.992v39.896z"/><path fill="#E9BE79" d="M134.739 212.161c4.655-13.324 15.482-9.04 30.904-3.412l-.142-.666.142.075c11.004-115.475 85.398-49.193 141.122-109.957 29.279 14.418 48.212 43.104 43.366 107.067l.156-.124a280.937 280.937 0 01-1.534 10.001c14.023-10.621 34.241-9.633 27.882 13.905l-8.687 24.605c-2.077 5.889-3.466 8.027-10.91 7.627-3.288-.175-6.595-1.443-9.894-3.622 3.046 36.31-14.579 48.157-36.64 69.449-33.977 32.787-73.728 31.433-108.995.059-20.658-18.375-39.004-29.534-39.92-67.307-5.356 1.641-10.42 1.939-14.842-.575-8.814-5.016-12.024-19.614-12.505-28.962-.193-3.759-.032-14.335.497-18.163z"/><path fill="#F2CD8C" d="M134.741 212.161c4.66-13.326 15.477-9.036 30.903-3.411l-.138-.665.138.075c8.039-84.405 49.947-71.713 93.68-82.493V351.16c-19.515.683-39.287-7.506-57.817-23.992-20.657-18.374-39.005-29.529-39.914-67.305-5.356 1.637-10.422 1.937-14.843-.577-12.837-7.306-13.871-33.724-12.009-47.125z"/><path fill="#333231" d="M108.075 92.791C176.124 8.703 254.558-37.032 313.452 37.772c72.174 3.79 97.211 121.553 36.678 167.497 4.849-63.963-14.086-92.651-43.364-107.067-55.725 60.764-130.12-5.52-141.122 109.955l-26.707-13.909c-2.652-33.119 5.106-90.577-30.862-101.457z"/></svg>
)



const AvatarFemale = () => (
  // <svg className="w-full h-full text-pink-300 bg-pink-50" viewBox="0 0 24 24" fill="currentColor">
  //   <path d="M12 2a5 5 0 100 10 5 5 0 000-10zM12 13a7 7 0 00-7 7v1h14v-1a7 7 0 00-7-7z" />
  // </svg>
  <svg className="w-full h-full text-pink-300 bg-pink-50"fill="currentColor" xmlns="http://www.w3.org/2000/svg" shapeRendering="geometricPrecision" textRendering="geometricPrecision" imageRendering="optimizeQuality" fillRule="evenodd" clipRule="evenodd" viewBox="0 0 512 475.524"><path fill="#BD2122" d="M308.872 288.993c24.349 32.256 130.224 22.481 173.742 70.421C504.015 382.999 512 410.212 512 468.548c0 3.849-3.122 6.976-6.971 6.976H6.971c-3.849 0-6.971-3.127-6.971-6.976 0-56.802 7.567-84.046 27.739-107.798 49.545-58.383 148.701-27.81 174.243-71.757h106.89z"/><path fill="#DA9C69" d="M119.573 327.784c92.702 88.384 183.067 91.504 275.277-2.29-47.114 2.883-102.058-12.878-88.211-55.622l-.015-.217c-27.444 23.193-69.286 26.568-98.523 4.357-.333 43.832-48.093 57.748-88.528 53.772z"/><path fill="#DEA678" d="M119.557 327.784c45.885 43.749 92.208 66.606 137.453 67.168v-106c-16.851.505-34.825-4.244-48.909-14.948-.328 43.845-48.101 57.761-88.544 53.78z"/><path fill="#2C2C2C" d="M65.103 300.749c43.118-3.502 58.969-48.297 64.28-94.745 8.092-71.107-3.133-162.594 82.446-197.184 67.956-27.481 155.832 9.513 165.417 107.416-.4 66.529 18.309 179.679 77.856 184.513-13.189 37.138-173.831 38.332-147.829-32.799-31.904 21.986-64.107 23.926-99.257 2.101 4.231 76.55-129.724 67.836-142.913 30.698z"/><path fill="#E9BE79" d="M312.975 263.652c37.824-41.834 43.569-83.941 32.789-137.677-26.004-12.053-43.013-38.547-51.727-78.355-10.411 75.787-103.484 72.534-126.887 86.323 0 44.47-4.604 76.221 21.159 117.085 3.286 5.218 6.492 10.252 10.366 14.429 31.272 33.72 84.741 29.498 114.3-1.805z"/><path fill="#F2CD8C" d="M257.011 103.678c-32.047 19.62-74.999 21.509-89.864 30.266 0 6.379-.157 12.414-.307 18.19-1.057 39.017 1.828 67.744 21.467 98.898 3.288 5.214 6.499 10.248 10.368 14.424 15.77 17.001 37.188 24.358 58.336 23.458V103.678z"/></svg>
)

// Susunan kartu di tampilan ringkas (embed), dihitung supaya satu halaman muat tanpa terpotong.
type Susunan = { kolom: number; baris: number }

function hitungSusunan(lebar: number, tinggi: number): Susunan {
  // Batas 768 sama dengan md: di Tailwind. Di bawahnya kartu berbentuk baris mendatar.
  const mendatar = window.innerWidth < 768
  const jarak = mendatar ? 6 : 12
  const muat = (ruang: number, minimal: number) => Math.max(1, Math.floor((ruang + jarak) / (minimal + jarak)))
  return mendatar
    ? { kolom: Math.min(2, muat(lebar, 270)), baris: muat(tinggi, 62) }
    : { kolom: Math.min(5, muat(lebar, 170)), baris: Math.min(2, muat(tinggi, 190)) }
}

export default function PublicDosenPage() {
  const [listDosen, setListDosen] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [listProdi, setListProdi] = useState<StatistikProdi[]>([])
  const [prodi, setProdi] = useState('') // id prodi, kosong berarti semua
  const [prodiDikunci, setProdiDikunci] = useState(false) // ditentukan lewat alamat ?prodi=KODE
  
  // State untuk Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [susunan, setSusunan] = useState<Susunan | null>(null) // null berarti tampilan biasa
  const itemsPerPage = susunan ? susunan.kolom * susunan.baris : 10

  const supabase = createClient()

  // Saat disematkan lewat iframe, kirim tinggi konten ke halaman induk.
  // Yang diukur adalah isi, bukan pembungkus min-h-screen, supaya tinggi bisa mengecil lagi.
  const kontenRef = useRef<HTMLDivElement>(null)
  const daftarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const daftar = daftarRef.current
    if (!daftar || document.documentElement.dataset.ringkas === undefined) return

    const observer = new ResizeObserver(() => {
      const baru = hitungSusunan(daftar.clientWidth, daftar.clientHeight)
      setSusunan((lama) => (lama?.kolom === baru.kolom && lama.baris === baru.baris ? lama : baru))
    })
    observer.observe(daftar)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const konten = kontenRef.current
    if (!konten || window.parent === window) return
    // Tampilan ringkas mengikuti tempat yang ada, jadi tidak meminta tinggi.
    if (document.documentElement.dataset.ringkas !== undefined) return

    const observer = new ResizeObserver(() => {
      const height = Math.ceil(konten.getBoundingClientRect().height)
      window.parent.postMessage({ type: 'tinggi-dosen', height }, '*')
    })
    observer.observe(konten)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      const [{ data }, statistik] = await Promise.all([
        supabase.from('dosen').select('*').order('created_at', { ascending: true }),
        ambilStatistikProdi(supabase),
      ])
      const kode = new URLSearchParams(window.location.search).get('prodi')
      const dariAlamat = statistik.find((p) => p.kode === kode?.toUpperCase())
      setListProdi(statistik.filter((p) => p.dosen > 0))
      setProdi(dariAlamat?.id ?? '')
      setProdiDikunci(Boolean(dariAlamat))
      if (data) setListDosen(urutkanDosen(data))
    }
    fetchData()
  }, [])

  // 1. Filter data berdasarkan pencarian
  const filteredDosen = listDosen.filter((dosen) =>
    (!prodi || dosen.prodi_id === prodi) &&
    (dosen.nama?.toLowerCase().includes(search.toLowerCase()) ||
      dosen.nidn?.includes(search) ||
      dosen.nip?.includes(search))
  )

  // Reset ke halaman 1 setiap kali kata kunci pencarian berubah
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setCurrentPage(1)
  }

  // 2. Kalkulasi Pagination
  const totalPages = Math.ceil(filteredDosen.length / itemsPerPage)
  // Jumlah halaman bisa berkurang saat ukuran embed berubah
  const halaman = Math.min(currentPage, Math.max(totalPages, 1))
  const startIndex = (halaman - 1) * itemsPerPage
  const paginatedDosen = filteredDosen.slice(startIndex, startIndex + itemsPerPage)

  return (
    <main className="latar-pola flex-1 w-full text-black embed:min-h-screen embed:bg-gray-50/50 embed:bg-none">
      {/* Judul tidak ikut saat disematkan: web induk sudah punya judul sendiri */}
      <div className="embed:hidden">
        <KepalaHalaman judul="Direktori Dosen">Cari profil dosen dan buka tautan karya ilmiahnya.</KepalaHalaman>
      </div>
      {/* Kode embed di web Unpam hanya memperlihatkan 66,25% dari lebarnya. Tinggi ringkas mengikuti batas itu
          supaya pencarian dan paging selalu terlihat. */}
      <div
        ref={kontenRef}
        className="mx-auto max-w-7xl py-14 px-4 sm:px-6 embed:max-w-none embed:py-8 ringkas:flex ringkas:h-[min(100vh,66.25vw)] ringkas:flex-col ringkas:gap-1.5 ringkas:p-2 ringkas:md:gap-3 ringkas:md:p-3"
      >
      <div className="ringkas:contents">
        {/* Search Bar */}
        <div className="mb-8 text-center ringkas:mb-0 ringkas:flex ringkas:shrink-0 ringkas:justify-center ringkas:gap-2">
          <div className="relative max-w-xl mx-auto ringkas:mx-0 ringkas:min-w-0 ringkas:flex-1">
            <input
              type="text"
              placeholder="🔍 Cari nama dosen, NIDN, atau profil..."
              value={search}
              onChange={handleSearchChange}
              className="w-full border border-gray-300 rounded-full px-5 py-3 shadow-sm text-black bg-white focus:outline-none focus:ring-2 focus:ring-jingga transition-all ringkas:h-9 ringkas:px-4 ringkas:py-0"
            />
          </div>
          {/* Saat disematkan dengan ?prodi=KODE, pengunjung hanya melihat prodi itu */}
          {listProdi.length > 1 && (
            <select
              aria-label="Program studi"
              value={prodi}
              onChange={(e) => {
                setProdi(e.target.value)
                setCurrentPage(1)
              }}
              className={`mt-4 max-w-full rounded-full border border-gray-300 bg-white px-5 py-3 text-black focus:outline-none focus:ring-2 focus:ring-jingga ringkas:mt-0 ringkas:h-9 ringkas:max-w-[45%] ringkas:px-3 ringkas:py-0 ${prodiDikunci ? 'embed:hidden' : ''}`}
            >
              <option value="">Semua program studi</option>
              {listProdi.map((p) => (
                <option key={p.id} value={p.id}>{labelProdi(p)}</option>
              ))}
            </select>
          )}
        </div>

        {/* Grid Cards (10 data per halaman; di tampilan ringkas sebanyak yang muat) */}
        <div ref={daftarRef} className="ringkas:min-h-0 ringkas:flex-1 ringkas:overflow-y-auto">
        {paginatedDosen.length > 0 ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 w-full ringkas:min-h-full ringkas:gap-1.5 ringkas:md:gap-3"
            style={
              susunan
                ? {
                    gridTemplateColumns: `repeat(${susunan.kolom}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${susunan.baris}, minmax(min-content, 1fr))`,
                  }
                : undefined
            }
          >
            {paginatedDosen.map((dosen) => (
              <div
                key={dosen.id}
                className="group border border-gray-200 rounded-[20px] p-4 flex flex-col justify-between bg-white shadow-sm hover:shadow-xl hover:-translate-y-1.5 motion-reduce:hover:translate-y-0 transition-all duration-300 ease-out cursor-pointer ringkas:hover:translate-y-0 ringkas:max-md:flex-row ringkas:max-md:items-center ringkas:max-md:gap-2 ringkas:max-md:rounded-xl ringkas:max-md:p-1 ringkas:md:p-2.5"
              >
                <div className="space-y-3 ringkas:space-y-0 ringkas:max-md:contents ringkas:md:flex ringkas:md:min-h-0 ringkas:md:flex-1 ringkas:md:flex-col ringkas:md:gap-1.5">
                  {/* Frame Foto */}
                  <div className="relative w-full h-52 bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center ringkas:shrink-0 ringkas:max-md:size-13 ringkas:max-md:rounded-lg ringkas:md:h-auto ringkas:md:min-h-16 ringkas:md:flex-1 ringkas:md:basis-0">
                    {dosen.foto_url ? (
                      <img
                        src={dosen.foto_url}
                        alt={dosen.nama}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                        className="w-full h-full object-contain object-bottom group-hover:scale-105 transition-transform duration-300 ease-out ringkas:absolute ringkas:inset-0"
                      />
                    ) : dosen.jenis_kelamin === 'P' ? (
                      <AvatarFemale />
                    ) : (
                      <AvatarMale />
                    )}
                  </div>

                  {/* Nama & NIDN */}
                  <div className="text-center space-y-1 ringkas:space-y-0 ringkas:max-md:min-w-0 ringkas:max-md:flex-1 ringkas:max-md:text-left">
                    <h3 className="font-bold text-gray-900 text-xs sm:text-sm leading-snug group-hover:text-marun transition-colors ringkas:line-clamp-2 ringkas:text-xs ringkas:leading-tight" title={dosen.nama}>
                      {dosen.nama}
                    </h3>
                    <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider ringkas:hidden">NIDN / NUPTK</p>
                    <p className="text-xs text-gray-600 font-medium ringkas:text-[11px]">{dosen.nidn || dosen.nip || '-'}</p>
                  </div>
                </div>

                {/* Action Links */}
                <div className="grid grid-cols-3 gap-1.5 mt-4 pt-3 border-t border-dashed border-gray-200 ringkas:mt-1.5 ringkas:shrink-0 ringkas:pt-1.5 ringkas:max-md:mt-0 ringkas:max-md:w-16 ringkas:max-md:grid-cols-1 ringkas:max-md:gap-0.5 ringkas:max-md:border-0 ringkas:max-md:pt-0">
                  <a
                    href={dosen.link_sinta || '#'}
                    target="_blank"
                    className="bg-emerald-50 text-emerald-700 text-center py-1.5 rounded-lg text-[11px] font-semibold ringkas:py-1 ringkas:max-md:rounded ringkas:max-md:py-px ringkas:max-md:text-[10px] ringkas:max-md:leading-[14px] hover:bg-emerald-600 hover:text-white transition-colors"
                  >
                    Sinta
                  </a>
                  <a
                    href={dosen.link_scholar || '#'}
                    target="_blank"
                    className="bg-sky-50 text-sky-700 text-center py-1.5 rounded-lg text-[11px] font-semibold ringkas:py-1 ringkas:max-md:rounded ringkas:max-md:py-px ringkas:max-md:text-[10px] ringkas:max-md:leading-[14px] hover:bg-sky-600 hover:text-white transition-colors"
                  >
                    Scholar
                  </a>
                  <a
                    href={dosen.link_pddikti || '#'}
                    target="_blank"
                    className="bg-rose-50 text-rose-700 text-center py-1.5 rounded-lg text-[11px] font-semibold ringkas:py-1 ringkas:max-md:rounded ringkas:max-md:py-px ringkas:max-md:text-[10px] ringkas:max-md:leading-[14px] hover:bg-rose-600 hover:text-white transition-colors"
                  >
                    PDDIKTI
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-white embed:text-gray-500">
            Data dosen tidak ditemukan.
          </div>
        )}
        </div>
      </div>

      {/* Kontrol Pagination (Hanya Tampil Jika Total Data > 0) */}
      {totalPages > 0 && (
        <div className="mt-8 flex flex-col embed:mt-5 items-center justify-center gap-3 ringkas:mt-0 ringkas:shrink-0 ringkas:flex-row ringkas:justify-between">
          <p className="text-xs text-white embed:text-gray-600 ringkas:whitespace-nowrap">
            <span className="ringkas:max-md:hidden">Menampilkan </span><span className="font-bold">{startIndex + 1}</span> -{' '}
            <span className="font-bold">
              {Math.min(startIndex + itemsPerPage, filteredDosen.length)}
            </span>{' '}
            dari <span className="font-bold">{filteredDosen.length}</span> dosen
          </p>

          <div className="flex items-center gap-2">
            {/* Tombol Previous */}
            <button
              onClick={() => setCurrentPage(Math.max(halaman - 1, 1))}
              disabled={halaman === 1}
              className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs whitespace-nowrap font-semibold bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              ← Prev
            </button>

            {/* List Nomor Halaman */}
            <div className="flex items-center gap-1 ringkas:max-md:hidden">
              {Array.from({ length: totalPages }, (_, index) => {
                const pageNumber = index + 1
                return (
                  <button
                    key={pageNumber}
                    onClick={() => setCurrentPage(pageNumber)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold transition ${
                      halaman === pageNumber
                        ? 'tombol-ungu text-white shadow-md'
                        : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {pageNumber}
                  </button>
                )
              })}
            </div>

            {/* Tombol Next */}
            <button
              onClick={() => setCurrentPage(Math.min(halaman + 1, totalPages))}
              disabled={halaman === totalPages}
              className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs whitespace-nowrap font-semibold bg-white text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              Next →
            </button>
          </div>
        </div>
      )}
      </div>
    </main>
  )
}