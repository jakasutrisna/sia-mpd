import Image from 'next/image'
import Link from 'next/link'
import avatarPria from '@/src/assets/avatar-dosen-pria.svg'
import avatarWanita from '@/src/assets/avatar-dosen-wanita.svg'
import BannerVideo from '@/src/components/BannerVideo'
import GeserDosen from '@/src/components/GeserDosen'
import KartuBerita, { KOLOM_KARTU, type BeritaKartu } from '@/src/components/KartuBerita'
import KerangkaPublik from '@/src/components/KerangkaPublik'
import StatistikBeranda from '@/src/components/StatistikBeranda'
import { hariIniWIB, hitungKategori, type Berita } from '@/src/utils/berita'
import { ambilStatistikProdi } from '@/src/utils/statistik'
import { createClient } from '@/src/utils/supabase/server'
import { urutkanDosen } from '@/src/utils/urutkanDosen'

const LAYANAN = [
  { judul: 'Direktori dosen', keterangan: 'Cari profil dosen dan buka tautan karya ilmiahnya.', href: '/public/dosen', ikon: '/template/service-icon-02.png' },
  { judul: 'Berita', keterangan: 'Baca pengumuman, kegiatan, dan kabar akademik.', href: '/public/berita', ikon: '/template/service-icon-01.png' },
  { judul: 'Testimoni alumni', keterangan: 'Simak cerita alumni tentang masa kuliah dan pekerjaannya.', href: '/public/testimoni', ikon: '/template/service-icon-03.png' },
]

const SUMBER_PROFIL = [
  { nama: 'Sinta', keterangan: 'Kinerja riset dan publikasi dosen pada indeks nasional.' },
  { nama: 'Google Scholar', keterangan: 'Daftar karya ilmiah beserta jumlah sitasinya.' },
  { nama: 'PDDIKTI', keterangan: 'Data resmi dosen di Pangkalan Data Pendidikan Tinggi.' },
]

const DATA_PENGELOLA = [
  { nama: 'Fakultas', keterangan: 'Daftar fakultas sebagai data induk.' },
  { nama: 'Dosen', keterangan: 'Profil, foto, urutan tampil, dan tautan ilmiah.' },
  { nama: 'Mata kuliah', keterangan: 'Kode, nama, dan jumlah SKS.' },
  { nama: 'Penelitian & PKM', keterangan: 'Catatan penelitian dan pengabdian kepada masyarakat.' },
]

const JUMLAH_BERITA = 4
const JUMLAH_DOSEN = 10
const ISI = 'mx-auto w-full max-w-6xl px-5 sm:px-8'
const JUDUL = 'mb-12 border-b border-white/15 pb-5 text-center text-[22px] font-bold text-white uppercase'
const FOKUS = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-jingga'
const TOMBOL = `inline-flex min-h-11 items-center justify-center rounded-full tombol-ungu px-8 text-center text-[13px] font-medium text-white uppercase hover:brightness-125 ${FOKUS}`

type DosenRingkas = { id: string; nama: string; foto_url: string | null; jenis_kelamin: string | null; urutan: number | null }

export default async function Home() {
  const supabase = await createClient()
  const terbit = (kolom: string) =>
    supabase.from('berita').select(kolom).eq('status', 'PUBLISH').lte('tanggal_publikasi', hariIniWIB())

  const [{ data: berita }, { data: terpakai }, { data: dosen }, statistik] = await Promise.all([
    terbit(KOLOM_KARTU)
      .order('tanggal_publikasi', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(JUMLAH_BERITA)
      .overrideTypes<BeritaKartu[], { merge: false }>(),
    terbit('daftar_kategori').overrideTypes<Pick<Berita, 'daftar_kategori'>[], { merge: false }>(),
    supabase
      .from('dosen')
      .select('id, nama, foto_url, jenis_kelamin, urutan')
      .order('created_at', { ascending: true })
      .overrideTypes<DosenRingkas[], { merge: false }>(),
    ambilStatistikProdi(supabase),
  ])
  const listBerita = berita ?? []
  const listKategori = hitungKategori(terpakai ?? []).map(([nama]) => nama)
  const listDosen = urutkanDosen(dosen ?? []).slice(0, JUMLAH_DOSEN)

  return (
    <KerangkaPublik>
      <main className="flex-1">
        <section className="relative flex min-h-[34rem] items-center overflow-hidden bg-arang text-white md:min-h-screen">
          <BannerVideo />
          <div className={`relative ${ISI} pt-28 pb-24 md:pb-44`}>
            <p className="text-[15px] font-semibold tracking-wide uppercase">Sistem Informasi Akademik</p>
            <h1 className="mt-5 max-w-3xl text-3xl leading-tight font-extrabold tracking-wide text-balance uppercase sm:text-4xl">
              Data akademik dalam satu tempat
            </h1>
            <p className="mt-5 max-w-xl leading-relaxed">
              Temukan data program studi, profil dosen, berita, dan cerita alumni di Sistem
              Informasi Akademik.
            </p>
            <a href="#jelajahi" className={`mt-8 ${TOMBOL}`}>Jelajahi data akademik</a>
          </div>
        </section>

        <div className="latar-pola">
          <ul id="jelajahi" className={`relative ${ISI} -top-12 grid scroll-mt-24 gap-6 md:-top-28 md:grid-cols-3`}>
            {LAYANAN.map((layanan) => (
              <li key={layanan.href}>
                <Link
                  href={layanan.href}
                  className={`group flex h-full flex-col items-center rounded-[20px] bg-marun bg-[url('/template/service-item-bg.jpg')] bg-cover bg-center px-8 py-9 text-center text-white ${FOKUS}`}
                >
                  <Image src={layanan.ikon} alt="" width={60} height={60} unoptimized />
                  <span className="mt-5 text-lg font-semibold group-hover:underline">{layanan.judul}</span>
                  <span className="mt-3 text-sm leading-relaxed">{layanan.keterangan}</span>
                </Link>
              </li>
            ))}
          </ul>

          <StatistikBeranda statistik={statistik} />

          {listBerita.length > 0 && (
            <section className={`${ISI} py-16 md:py-24`}>
              <h2 className={JUDUL}>Berita terkini</h2>
              <div className="grid items-start gap-8 lg:grid-cols-[1fr_2fr]">
                <div className="rounded-[20px] bg-white p-8 sm:p-10">
                  <h3 className="border-b border-slate-200 pb-5 text-lg font-semibold">Kategori berita</h3>
                  <ul className="mt-4">
                    {listKategori.map((nama) => (
                      <li key={nama}>
                        <Link
                          href={`/public/berita?kategori=${encodeURIComponent(nama)}`}
                          className={`flex min-h-11 items-center font-medium wrap-anywhere hover:text-marun ${FOKUS}`}
                        >
                          {nama}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 border-t border-slate-200 pt-8">
                    <Link href="/public/berita" className={`w-full ${TOMBOL}`}>Semua berita</Link>
                  </div>
                </div>
                <ul className="grid gap-8 sm:grid-cols-2">
                  {listBerita.map((b) => (
                    <li key={b.id}><KartuBerita berita={b} judul="h3" /></li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </div>

        <section className="bg-arang bg-[url('/template/apply-bg.jpg')] bg-cover bg-center py-20 lg:py-32">
          <div className={`${ISI} grid items-center gap-8 lg:grid-cols-2 lg:gap-12`}>
            <div className="bg-white/15 p-8 text-white sm:p-10">
              <h2 className="text-2xl leading-snug font-bold text-balance uppercase">Satu profil, tiga sumber rujukan</h2>
              <p className="mt-5 leading-relaxed">Profil dosen dapat memuat tautan ke tiga layanan berikut.</p>
              <Link href="/public/dosen" className={`mt-6 ${TOMBOL}`}>Cari dosen</Link>
            </div>
            <div className="divide-y divide-slate-200 rounded-[20px] bg-white px-6 py-6 sm:px-10">
              {SUMBER_PROFIL.map((sumber, i) => (
                <details key={sumber.nama} open={i === 0} className="group">
                  <summary className={`flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold group-open:text-marun hover:text-marun [&::-webkit-details-marker]:hidden ${FOKUS}`}>
                    {sumber.nama}
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                  </summary>
                  <p className="pb-6 leading-relaxed text-slate-700">{sumber.keterangan}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {listDosen.length > 0 && (
          <section className="latar-pola py-20 lg:py-28">
            <div className={ISI}>
              <h2 className={JUDUL}>Dosen kami</h2>
              <GeserDosen>
                {listDosen.map((d) => (
                  <li key={d.id} className="flex w-60 shrink-0 snap-start flex-col bg-white">
                    <div className="flex h-60 items-end justify-center overflow-hidden bg-slate-100">
                      {d.foto_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={d.foto_url} alt="" loading="lazy" className="size-full object-contain object-bottom" />
                      ) : (
                        <Image src={d.jenis_kelamin === 'P' ? avatarWanita : avatarPria} alt="" unoptimized className="h-[88%] w-auto" />
                      )}
                    </div>
                    <h3 className="flex flex-1 items-center justify-center p-5 text-center leading-snug font-semibold">{d.nama}</h3>
                  </li>
                ))}
              </GeserDosen>
              <p className="mt-8 text-center">
                <Link href="/public/dosen" className={TOMBOL}>Semua dosen</Link>
              </p>
            </div>
          </section>
        )}

        <section className="bg-arang bg-[url('/template/facts-bg.jpg')] bg-cover bg-center py-20 text-white lg:py-28">
          <div className={`${ISI} grid items-center gap-10 lg:grid-cols-2 lg:gap-16`}>
            <div>
              <h2 className="text-3xl leading-tight font-bold sm:text-4xl">Untuk pengelola data</h2>
              <p className="mt-5 max-w-md leading-relaxed">
                Masuk dengan akun pengelola untuk membuka data akademik berikut. Perubahan data dosen
                langsung tampil di direktori.
              </p>
              <Link href="/admin" prefetch={false} className={`mt-8 ${TOMBOL}`}>Masuk ke panel pengelola</Link>
            </div>
            <dl className="grid gap-6 sm:grid-cols-2">
              {DATA_PENGELOLA.map((data) => (
                <div key={data.nama} className="rounded-[20px] bg-white/15 px-7 py-8 text-center">
                  <dt className="text-xl font-bold text-jingga">{data.nama}</dt>
                  <dd className="mt-3 text-sm leading-relaxed">{data.keterangan}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>
    </KerangkaPublik>
  )
}
