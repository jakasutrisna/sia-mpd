import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/src/utils/supabase/server'
import KartuBerita, { KOLOM_KARTU, type BeritaKartu } from '@/src/components/KartuBerita'
import KepalaHalaman from '@/src/components/KepalaHalaman'
import SampingBerita from '@/src/components/SampingBerita'
import { hariIniWIB, hitungKategori } from '@/src/utils/berita'

export const metadata: Metadata = {
  title: 'Berita | SI-AKADEMIK',
  description: 'Berita dan pengumuman terbaru.',
}

const PER_HALAMAN = 8
const FOKUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jingga'

function alamat(kategori: string, halaman = 1) {
  const query = new URLSearchParams()
  if (kategori) query.set('kategori', kategori)
  if (halaman > 1) query.set('halaman', String(halaman))
  return `/public/berita${query.size ? `?${query}` : ''}`
}

export default async function PublicBeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string | string[]; halaman?: string | string[] }>
}) {
  const { kategori: k, halaman: h } = await searchParams
  const kategori = typeof k === 'string' ? k : ''
  const halaman = Math.min(Math.max(Math.trunc(Number(h)) || 1, 1), 10000)
  const hariIni = hariIniWIB()

  const supabase = await createClient()
  // Saring juga di sini: pengelola yang sedang login boleh membaca draft lewat aturan database.
  let query = supabase
    .from('berita')
    .select(KOLOM_KARTU)
    .eq('status', 'PUBLISH')
    .lte('tanggal_publikasi', hariIni)
  if (kategori) query = query.contains('daftar_kategori', `{${JSON.stringify(kategori)}}`)

  const awal = (halaman - 1) * PER_HALAMAN
  // Ambil satu lebih banyak untuk tahu apakah masih ada halaman berikutnya
  const [{ data, error }, { data: terpakai }] = await Promise.all([
    query
      .order('tanggal_publikasi', { ascending: false })
      .order('created_at', { ascending: false })
      .range(awal, awal + PER_HALAMAN),
    supabase.from('berita').select('daftar_kategori').eq('status', 'PUBLISH').lte('tanggal_publikasi', hariIni),
  ])
  const listBerita = ((data ?? []) as BeritaKartu[]).slice(0, PER_HALAMAN)
  const adaBerikutnya = (data?.length ?? 0) > PER_HALAMAN
  const listKategori = hitungKategori(terpakai ?? []).map(([nama]) => nama)

  return (
    <main className="latar-pola flex-1">
      <KepalaHalaman judul="Berita">Berita dan pengumuman terbaru.</KepalaHalaman>
      <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
        {listKategori.length > 1 && (
          <nav aria-label="Kategori berita" className="mb-10 flex flex-wrap justify-center gap-2 lg:hidden">
            {['', ...listKategori].map((nama) => (
              <Link
                key={nama}
                href={alamat(nama)}
                aria-current={nama === kategori ? 'page' : undefined}
                className={`flex min-h-11 items-center rounded-full bg-white px-6 text-[13px] font-semibold text-ungu uppercase hover:tombol-ungu hover:text-white aria-[current=page]:tombol-ungu aria-[current=page]:text-white ${FOKUS}`}
              >
                {nama || 'Semua'}
              </Link>
            ))}
          </nav>
        )}

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0">
            {listBerita.length > 0 ? (
              <ul className="grid gap-8 sm:grid-cols-2">
                {listBerita.map((berita) => (
                  <li key={berita.id}><KartuBerita berita={berita} /></li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-white">
                {error ? 'Berita belum bisa dimuat. Silakan coba lagi nanti.' : 'Belum ada berita di sini.'}
              </p>
            )}

            {(halaman > 1 || adaBerikutnya) && (
              <nav aria-label="Halaman berita" className="mt-10 flex justify-between">
                {halaman > 1 ? (
                  <Link href={alamat(kategori, halaman - 1)} className={`flex min-h-11 items-center rounded-full bg-white px-6 text-[13px] font-semibold text-ungu uppercase hover:tombol-ungu hover:text-white ${FOKUS}`}>Berita lebih baru</Link>
                ) : <span />}
                {adaBerikutnya && (
                  <Link href={alamat(kategori, halaman + 1)} className={`flex min-h-11 items-center rounded-full bg-white px-6 text-[13px] font-semibold text-ungu uppercase hover:tombol-ungu hover:text-white ${FOKUS}`}>Berita lebih lama</Link>
                )}
              </nav>
            )}
          </div>
          <SampingBerita kategori={kategori ? [kategori] : []} />
        </div>
      </div>
    </main>
  )
}
