import Link from 'next/link'
import { createClient } from '@/src/utils/supabase/server'
import { formatTanggal, hariIniWIB, urlGambar, type Berita } from '@/src/utils/berita'

const JUMLAH = 5
const KOTAK = 'rounded-[20px] bg-white p-7'
const JUDUL = 'border-b border-slate-200 pb-4 text-lg font-semibold'
const FOKUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marun'

type Ringkas = Pick<Berita, 'id' | 'slug' | 'judul' | 'gambar_path' | 'tanggal_publikasi'>

function BarisKategori({ nama, total, href, aktif }: { nama: string; total: number; href: string; aktif: boolean }) {
  return (
    <li>
      <Link
        href={href}
        className={`flex min-h-11 items-center justify-between gap-4 py-2 hover:text-marun ${aktif ? 'font-semibold text-marun' : ''} ${FOKUS}`}
      >
        <span className="min-w-0 wrap-anywhere">{nama}</span>
        <span aria-label={`${total} berita`} className="text-sm tabular-nums text-slate-600">{total}</span>
      </Link>
    </li>
  )
}

function DaftarRingkas({ judul, listBerita }: { judul: string; listBerita: Ringkas[] }) {
  if (!listBerita.length) return null
  return (
    <section className={KOTAK}>
      <h2 className={JUDUL}>{judul}</h2>
      <ul className="divide-y divide-slate-200">
        {listBerita.map((berita) => (
          <li key={berita.id}>
            <Link href={`/public/berita/${berita.slug}`} className={`group flex gap-4 py-4 text-[15px] ${FOKUS}`}>
              {berita.gambar_path && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={urlGambar(berita.gambar_path)}
                  alt=""
                  loading="lazy"
                  className="h-16 w-20 shrink-0 rounded-lg bg-slate-100 object-cover"
                />
              )}
              <span className="min-w-0">
                <span className="line-clamp-3 font-semibold leading-snug wrap-anywhere group-hover:text-marun">{berita.judul}</span>
                <time dateTime={berita.tanggal_publikasi} className="mt-1 block text-sm text-slate-600">
                  {formatTanggal(berita.tanggal_publikasi)}
                </time>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

// Kolom samping halaman berita. slug diisi di halaman detail, supaya berita yang sedang
// dibaca tidak ikut ditawarkan; di halaman daftar slug kosong.
export default async function SampingBerita({ slug, kategori }: { slug?: string; kategori: string }) {
  const supabase = await createClient()

  // Saring juga di sini: pengelola yang sedang login boleh membaca draft lewat aturan database.
  const terbit = (kolom: string) => {
    const query = supabase
      .from('berita')
      .select(kolom)
      .eq('status', 'PUBLISH')
      .lte('tanggal_publikasi', hariIniWIB())
    return slug ? query.neq('slug', slug) : query
  }
  const kolom = 'id, slug, judul, gambar_path, tanggal_publikasi'

  const [{ data: semua }, { data: terkini }, { data: terpopuler }] = await Promise.all([
    supabase.from('berita').select('kategori').eq('status', 'PUBLISH').lte('tanggal_publikasi', hariIniWIB()),
    terbit(kolom)
      .order('tanggal_publikasi', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(JUMLAH)
      .overrideTypes<Ringkas[], { merge: false }>(),
    terbit(kolom)
      .gt('dibaca', 0)
      .order('dibaca', { ascending: false })
      .order('tanggal_publikasi', { ascending: false })
      .limit(JUMLAH)
      .overrideTypes<Ringkas[], { merge: false }>(),
  ])

  const jumlah = new Map<string, number>()
  for (const { kategori } of semua ?? []) jumlah.set(kategori, (jumlah.get(kategori) ?? 0) + 1)
  const listKategori = [...jumlah].sort(([a], [b]) => a.localeCompare(b, 'id'))

  return (
    <aside aria-label="Informasi berita lainnya" className="space-y-8">
      {listKategori.length > 0 && (
        // Di HP, halaman daftar punya tombol kategori sendiri di atas daftar
        <section className={`${KOTAK} ${slug ? '' : 'hidden lg:block'}`}>
          <h2 className={JUDUL}>Kategori</h2>
          <ul className="divide-y divide-slate-200">
            {!slug && <BarisKategori nama="Semua" total={semua?.length ?? 0} href="/public/berita" aktif={!kategori} />}
            {listKategori.map(([nama, total]) => (
              <BarisKategori
                key={nama}
                nama={nama}
                total={total}
                href={`/public/berita?kategori=${encodeURIComponent(nama)}`}
                aktif={nama === kategori}
              />
            ))}
          </ul>
        </section>
      )}
      <DaftarRingkas judul="Berita terkini" listBerita={terkini ?? []} />
      <DaftarRingkas judul="Berita terpopuler" listBerita={terpopuler ?? []} />
    </aside>
  )
}
