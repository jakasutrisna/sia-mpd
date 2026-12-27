import { cache, Fragment } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/src/utils/supabase/server'
import IsiBerita from '@/src/components/IsiBerita'
import CatatBaca from '@/src/components/CatatBaca'
import KepalaHalaman from '@/src/components/KepalaHalaman'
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
    <main className="latar-pola flex-1">
      <KepalaHalaman
        judul={berita.judul}
        hurufBesar={false}
        atas={
          <>
            {berita.daftar_kategori.map((nama) => (
              <Fragment key={nama}>
                <Link
                  href={`/public/berita?kategori=${encodeURIComponent(nama)}`}
                  className="text-jingga underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  {nama}
                </Link>
                {', '}
              </Fragment>
            ))}
            <time dateTime={berita.tanggal_publikasi}>{formatTanggal(berita.tanggal_publikasi)}</time>
          </>
        }
      />
      {sudahTampil(berita) ? <CatatBaca slug={berita.slug} /> : (
        <p className="bg-amber-100 px-5 py-3 text-center text-sm font-medium text-amber-900">
          Pratinjau untuk pengelola. Pengunjung belum bisa melihat berita ini.
        </p>
      )}
      <div className="mx-auto grid w-full max-w-6xl items-start gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:py-20">
        <article className="min-w-0 overflow-hidden rounded-[20px] bg-white">
          {berita.gambar_path && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={urlGambar(berita.gambar_path)} alt="" className="w-full bg-slate-200" />
          )}
          <div className="p-6 sm:p-10">
            <IsiBerita isi={berita.isi} className="[&_a]:text-marun!" />
            <div className="mt-10 border-t border-slate-200 pt-8 text-center">
              <Link
                href="/public/berita"
                className="inline-flex min-h-11 items-center rounded-full tombol-ungu px-8 text-[13px] font-medium text-white uppercase hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ungu"
              >
                Semua berita
              </Link>
            </div>
          </div>
        </article>
        <SampingBerita slug={berita.slug} kategori={berita.daftar_kategori} />
      </div>
    </main>
  )
}
