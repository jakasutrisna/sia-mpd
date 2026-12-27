import Link from 'next/link'
import { formatTanggal, urlGambar, type Berita } from '@/src/utils/berita'
import { teksIsi } from '@/src/utils/isiBerita'

export type BeritaKartu = Pick<Berita, 'id' | 'slug' | 'judul' | 'daftar_kategori' | 'ringkasan' | 'isi' | 'gambar_path' | 'tanggal_publikasi'>
export const KOLOM_KARTU = 'id, slug, judul, daftar_kategori, ringkasan, isi, gambar_path, tanggal_publikasi'

const bagianTanggal = (tanggal: string, opsi: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('id-ID', { ...opsi, timeZone: 'UTC' }).format(new Date(tanggal))

export default function KartuBerita({ berita, judul: Judul = 'h2' }: { berita: BeritaKartu; judul?: 'h2' | 'h3' }) {
  const tanggal = berita.tanggal_publikasi
  return (
    <Link
      href={`/public/berita/${berita.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[20px] bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-jingga"
    >
      <span className="relative block">
        {berita.gambar_path ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={urlGambar(berita.gambar_path)} alt="" loading="lazy" className="aspect-video w-full bg-slate-200 object-cover" />
        ) : (
          <span className="block aspect-video bg-marun bg-[url('/template/service-item-bg.jpg')] bg-cover bg-center" />
        )}
        <span className="absolute top-4 left-4 max-w-[calc(100%-2rem)] rounded-[10px] bg-white/90 px-3 py-1.5 text-sm font-semibold wrap-anywhere">
          {berita.daftar_kategori.join(', ')}
        </span>
      </span>
      <span className="flex flex-1 gap-5 p-6 sm:p-7">
        <time dateTime={tanggal} className="shrink-0 text-center">
          <span className="sr-only">{formatTanggal(tanggal)}</span>
          <span aria-hidden="true">
            <span className="block text-[13px] font-semibold text-marun uppercase">{bagianTanggal(tanggal, { month: 'short' })}</span>
            <span className="block text-2xl leading-tight font-semibold">{bagianTanggal(tanggal, { day: 'numeric' })}</span>
            <span className="block text-xs text-slate-600">{bagianTanggal(tanggal, { year: 'numeric' })}</span>
          </span>
        </time>
        <span className="min-w-0">
          <Judul className="line-clamp-3 text-lg leading-snug font-semibold wrap-anywhere group-hover:text-marun">{berita.judul}</Judul>
          <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-700 wrap-anywhere">
            {berita.ringkasan || teksIsi(berita.isi).slice(0, 300)}
          </span>
        </span>
      </span>
    </Link>
  )
}
