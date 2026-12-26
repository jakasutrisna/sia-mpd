import { cache } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/src/utils/supabase/server'
import IsiBerita from '@/src/components/IsiBerita'
import CatatBaca from '@/src/components/CatatBaca'
import SampingBerita from '@/src/components/SampingBerita'
import { teksIsi } from '@/src/utils/isiBerita'
import { formatTanggal, sudahTampil, urlGambar, type Berita } from '@/src/utils/berita'

type Props = { params: Promise<{ slug: string }> }

// Pengunjung hanya mendapat berita yang sudah terbit; aturan database yang menyaringnya.
const ambilBerita = cache(async (slug: string) => {
  const supabase = await createClient()
  const { data, error } = await supabase.from('berita').select('*').eq('slug', slug).maybeSingle()
  if (error) throw new Error(error.message)
  return data as Berita | null
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const berita = await ambilBerita((await params).slug)
  if (!berita) return { title: 'Berita tidak ditemukan | SI-AKADEMIK' }

  const description = (berita.ringkasan || teksIsi(berita.isi)).slice(0, 160)
  return {
    title: `${berita.judul} | SI-AKADEMIK`,
    description,
    openGraph: {
      title: berita.judul,
      description,
      type: 'article',
      images: berita.gambar_path ? [urlGambar(berita.gambar_path)] : undefined,
    },
  }
}

export default async function DetailBeritaPage({ params }: Props) {
  const berita = await ambilBerita((await params).slug)
  if (!berita) notFound()

  return (
    <main className="flex-1 bg-white font-[family-name:var(--font-geist-sans)] text-slate-900">
      {sudahTampil(berita) ? <CatatBaca slug={berita.slug} /> : (
        <p className="bg-amber-100 px-5 py-3 text-center text-sm font-medium text-amber-900">
          Pratinjau untuk pengelola. Pengunjung belum bisa melihat berita ini.
        </p>
      )}
      <div className="mx-auto grid w-full max-w-6xl gap-14 px-5 py-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-16">
        <article className="min-w-0">
          <Link href="/public/berita" className="inline-flex min-h-11 items-center text-sm font-semibold text-blue-700 hover:underline">
            Semua berita
          </Link>
          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-balance wrap-anywhere sm:text-4xl">{berita.judul}</h1>
          <p className="mt-4 text-slate-600">
            <Link href={`/public/berita?kategori=${encodeURIComponent(berita.kategori)}`} className="font-semibold text-blue-700 hover:underline">
              {berita.kategori}
            </Link>
            {', '}
            <time dateTime={berita.tanggal_publikasi}>{formatTanggal(berita.tanggal_publikasi)}</time>
          </p>
          {berita.gambar_path && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={urlGambar(berita.gambar_path)} alt="" className="mt-8 w-full rounded-xl bg-slate-100" />
          )}
          <IsiBerita isi={berita.isi} className="mt-8 text-lg text-slate-800" />
        </article>
        <SampingBerita slug={berita.slug} kategori={berita.kategori} />
      </div>
    </main>
  )
}
