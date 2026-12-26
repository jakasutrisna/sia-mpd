import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'
import avatarPria from '@/src/assets/avatar-dosen-pria.svg'
import avatarWanita from '@/src/assets/avatar-dosen-wanita.svg'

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

const FOKUS = 'focus-visible:outline-2 focus-visible:outline-offset-4'

// Ilustrasi kartu dosen. Sengaja tanpa nama atau NIDN karena bukan data asli.
function KartuDosen({ avatar, className }: { avatar: StaticImageData; className: string }) {
  return (
    <div className={`absolute w-48 rounded-2xl bg-white p-4 shadow-2xl shadow-blue-950/50 sm:w-56 ${className}`}>
      <div className="flex h-40 items-end justify-center overflow-hidden rounded-xl bg-blue-50 sm:h-48">
        <Image src={avatar} alt="" unoptimized className="h-[88%] w-auto" />
      </div>
      <div className="mx-auto mt-4 h-2.5 w-4/5 rounded-full bg-slate-300" />
      <div className="mx-auto mt-2 h-2 w-1/2 rounded-full bg-slate-200" />
      <div className="mt-4 grid grid-cols-3 gap-1.5">
        <div className="h-6 rounded-lg bg-emerald-100" />
        <div className="h-6 rounded-lg bg-sky-100" />
        <div className="h-6 rounded-lg bg-rose-100" />
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-white font-[family-name:var(--font-geist-sans)] text-slate-900">
      <div className="overflow-hidden bg-blue-950 text-white">
        <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <span className="text-lg font-bold tracking-wide">SI-AKADEMIK</span>
          <nav aria-label="Navigasi utama" className="flex items-center gap-2 text-sm font-medium sm:gap-6">
            <Link
              href="/public/dosen"
              className={`hidden min-h-11 items-center text-blue-100 hover:text-white sm:flex ${FOKUS}`}
            >
              Direktori dosen
            </Link>
            <Link
              href="/public/berita"
              className={`flex min-h-11 items-center px-2 text-blue-100 hover:text-white sm:px-0 ${FOKUS}`}
            >
              Berita
            </Link>
            <Link
              href="/public/testimoni"
              className={`hidden min-h-11 items-center text-blue-100 hover:text-white sm:flex ${FOKUS}`}
            >
              Testimoni
            </Link>
            {/* /admin mengarahkan ke /login bila belum masuk, dan langsung ke panel bila sudah. */}
            <Link
              href="/admin"
              prefetch={false}
              className={`flex min-h-11 items-center rounded-lg border border-blue-300/50 px-5 hover:bg-white/10 ${FOKUS}`}
            >
              Masuk
            </Link>
          </nav>
        </header>

        <section className="mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pt-12 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-8 lg:pt-16">
          <div className="lg:pb-24">
            <h1 className="max-w-xl text-4xl font-bold leading-[1.1] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Kenali dosen dan karya ilmiahnya
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-blue-100">
              Cari profil dosen di Sistem Informasi Akademik, lalu buka tautannya di Sinta,
              Google Scholar, dan PDDIKTI.
            </p>
            <Link
              href="/public/dosen"
              className={`mt-9 inline-flex min-h-12 items-center rounded-lg bg-white px-6 font-semibold text-blue-950 transition-colors hover:bg-blue-100 ${FOKUS}`}
            >
              Lihat direktori dosen
            </Link>
          </div>

          <div aria-hidden="true" className="relative mx-auto h-72 w-full max-w-md sm:h-80 lg:h-[27rem]">
            <KartuDosen avatar={avatarWanita} className="left-0 top-10 -rotate-6 lg:top-20" />
            <KartuDosen avatar={avatarPria} className="right-0 top-0 rotate-3 lg:top-6" />
          </div>
        </section>
      </div>

      <main className="flex-1">
        <section className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
          <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-balance">
            Satu profil, tiga sumber rujukan
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-slate-600">
            Profil dosen dapat memuat tautan ke tiga layanan berikut.
          </p>
          <dl className="mt-10 grid gap-8 sm:grid-cols-3">
            {SUMBER_PROFIL.map((sumber) => (
              <div key={sumber.nama} className="border-t-2 border-blue-700 pt-5">
                <dt className="text-lg font-semibold">{sumber.nama}</dt>
                <dd className="mt-2 leading-relaxed text-slate-600">{sumber.keterangan}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="bg-slate-100">
          <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:py-24">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-balance">Untuk pengelola data</h2>
              <p className="mt-4 max-w-md leading-relaxed text-slate-600">
                Masuk dengan akun pengelola untuk membuka data akademik berikut. Perubahan data dosen
                langsung tampil di direktori.
              </p>
              <Link
                href="/admin"
                prefetch={false}
                className={`mt-8 inline-flex min-h-12 items-center rounded-lg bg-blue-700 px-6 font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-blue-700 ${FOKUS}`}
              >
                Masuk ke panel pengelola
              </Link>
            </div>
            <dl className="divide-y divide-slate-300 border-y border-slate-300">
              {DATA_PENGELOLA.map((data) => (
                <div key={data.nama} className="grid gap-1 py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                  <dt className="font-semibold">{data.nama}</dt>
                  <dd className="text-slate-600">{data.keterangan}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200">
        <p className="mx-auto w-full max-w-6xl px-5 py-8 text-sm text-slate-600 sm:px-8">
          SI-AKADEMIK, Sistem Informasi Akademik
        </p>
      </footer>
    </div>
  )
}
