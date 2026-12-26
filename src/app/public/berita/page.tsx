import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/src/utils/supabase/server'
import SampingBerita from '@/src/components/SampingBerita'
import { teksIsi } from '@/src/utils/isiBerita'
import { formatTanggal, hariIniWIB, urlGambar, type Berita } from '@/src/utils/berita'

export const metadata: Metadata = {
  title: 'Berita | SI-AKADEMIK',
  description: 'Berita dan pengumuman terbaru.',
}

const PER_HALAMAN = 8
const FOKUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700'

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
    .select('id, slug, judul, kategori, ringkasan, isi, gambar_path, tanggal_publikasi')
    .eq('status', 'PUBLISH')
    .lte('tanggal_publikasi', hariIni)
  if (kategori) query = query.eq('kategori', kategori)

  const awal = (halaman - 1) * PER_HALAMAN
  // Ambil satu lebih banyak untuk tahu apakah masih ada halaman berikutnya
  const [{ data, error }, { data: terpakai }] = await Promise.all([
    query
      .order('tanggal_publikasi', { ascending: false })
      .order('created_at', { ascending: false })
      .range(awal, awal + PER_HALAMAN),
    supabase.from('berita').select('kategori').eq('status', 'PUBLISH').lte('tanggal_publikasi', hariIni),
  ])
  const listBerita = ((data ?? []) as Berita[]).slice(0, PER_HALAMAN)
  const adaBerikutnya = (data?.length ?? 0) > PER_HALAMAN
  const listKategori = [...new Set((terpakai ?? []).map((b) => b.kategori as string))].sort((a, b) => a.localeCompare(b, 'id'))

  return (
    <main className="flex-1 bg-white font-[family-name:var(--font-geist-sans)] text-slate-900">
      <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8">
        <h1 className="text-4xl font-bold tracking-tight">Berita</h1>

        {listKategori.length > 1 && (
          <nav aria-label="Kategori berita" className="mt-6 flex flex-wrap gap-2 text-sm font-medium lg:hidden">
            {['', ...listKategori].map((nama) => (
              <Link
                key={nama}
                href={alamat(nama)}
                aria-current={nama === kategori ? 'page' : undefined}
                className={`flex min-h-11 items-center rounded-lg border border-slate-300 px-4 hover:bg-slate-100 aria-[current=page]:border-blue-950 aria-[current=page]:bg-blue-950 aria-[current=page]:text-white ${FOKUS}`}
              >
                {nama || 'Semua'}
              </Link>
            ))}
          </nav>
        )}

        <div className="mt-10 grid gap-14 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-16">
          <div className="min-w-0">
            {listBerita.length > 0 ? (
              <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2">
                {listBerita.map((berita) => (
                  <li key={berita.id}>
                    <Link href={`/public/berita/${berita.slug}`} className={`group block ${FOKUS}`}>
                      {berita.gambar_path && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={urlGambar(berita.gambar_path)}
                          alt=""
                          loading="lazy"
                          className="mb-4 aspect-video w-full rounded-xl bg-slate-100 object-cover"
                        />
                      )}
                      <p className="text-sm text-slate-600">
                        <span className="font-semibold text-blue-700">{berita.kategori}</span>
                        {', '}
                        <time dateTime={berita.tanggal_publikasi}>{formatTanggal(berita.tanggal_publikasi)}</time>
                      </p>
                      <h2 className="mt-2 text-xl font-bold leading-snug text-balance wrap-anywhere group-hover:underline">{berita.judul}</h2>
                      <p className="mt-2 line-clamp-3 leading-relaxed text-slate-600 wrap-anywhere">{berita.ringkasan || teksIsi(berita.isi).slice(0, 300)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-slate-600">
                {error ? 'Berita belum bisa dimuat. Silakan coba lagi nanti.' : 'Belum ada berita di sini.'}
              </p>
            )}

            {(halaman > 1 || adaBerikutnya) && (
              <nav aria-label="Halaman berita" className="mt-12 flex justify-between text-sm font-semibold text-blue-700">
                {halaman > 1 ? (
                  <Link href={alamat(kategori, halaman - 1)} className={`flex min-h-11 items-center hover:underline ${FOKUS}`}>Berita lebih baru</Link>
                ) : <span />}
                {adaBerikutnya && (
                  <Link href={alamat(kategori, halaman + 1)} className={`flex min-h-11 items-center hover:underline ${FOKUS}`}>Berita lebih lama</Link>
                )}
              </nav>
            )}
          </div>
          <SampingBerita kategori={kategori} />
        </div>
      </div>
    </main>
  )
}
