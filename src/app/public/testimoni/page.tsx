import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/src/utils/supabase/server'
import KepalaHalaman from '@/src/components/KepalaHalaman'
import KartuTestimoni from '@/src/components/KartuTestimoni'
import { labelProdi } from '@/src/utils/prodi'
import { ambilStatistikProdi } from '@/src/utils/statistik'
import { urlFotoTestimoni, type Testimoni } from '@/src/utils/testimoni'

export const metadata: Metadata = {
  title: 'Testimoni Alumni | SI-AKADEMIK',
  description: 'Cerita alumni tentang masa kuliah dan pekerjaannya.',
}

const PER_HALAMAN = 10
const TAUTAN = 'flex min-h-11 items-center rounded-full bg-white px-6 text-[13px] font-semibold text-ungu uppercase hover:tombol-ungu hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jingga'

function alamat(halaman: number) {
  return halaman > 1 ? `/public/testimoni?halaman=${halaman}` : '/public/testimoni'
}

export default async function PublicTestimoniPage({
  searchParams,
}: {
  searchParams: Promise<{ halaman?: string | string[] }>
}) {
  const { halaman: h } = await searchParams
  const halaman = Math.min(Math.max(Math.trunc(Number(h)) || 1, 1), 10000)
  const awal = (halaman - 1) * PER_HALAMAN

  const supabase = await createClient()
  // Saring juga di sini: ADMIN yang sedang login boleh membaca testimoni yang belum disetujui.
  // Ambil satu lebih banyak untuk tahu apakah masih ada halaman berikutnya.
  const { data, error } = await supabase
    .from('testimoni')
    .select('*')
    .eq('status', 'TAMPIL')
    .order('created_at', { ascending: false })
    .order('id')
    .range(awal, awal + PER_HALAMAN)
  const daftar = ((data ?? []) as Testimoni[]).slice(0, PER_HALAMAN)
  const adaBerikutnya = (data?.length ?? 0) > PER_HALAMAN
  const [foto, listProdi] = await Promise.all([urlFotoTestimoni(supabase, daftar), ambilStatistikProdi(supabase)])
  const namaProdi = new Map(listProdi.map((prodi) => [prodi.id, labelProdi(prodi)]))

  return (
    <main className="latar-pola flex-1">
      <KepalaHalaman judul="Testimoni Alumni">Cerita alumni tentang masa kuliah dan pekerjaannya.</KepalaHalaman>
      <div className="mx-auto w-full max-w-5xl px-5 py-14 sm:px-8 lg:py-20">
        {daftar.length > 0 ? (
          <ul className="space-y-8">
            {daftar.map((testimoni) => (
              <li key={testimoni.id}>
                <KartuTestimoni
                  testimoni={testimoni}
                  foto={foto.get(testimoni.foto_path)}
                  prodi={namaProdi.get(testimoni.prodi_id)}
                  className="rounded-[20px] p-7 sm:p-10"
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-center text-white">
            {error ? 'Testimoni belum bisa dimuat. Silakan coba lagi nanti.' : 'Belum ada testimoni di sini.'}
          </p>
        )}

        {(halaman > 1 || adaBerikutnya) && (
          <nav aria-label="Halaman testimoni" className="mt-10 flex justify-between">
            {halaman > 1 ? <Link href={alamat(halaman - 1)} className={TAUTAN}>Sebelumnya</Link> : <span />}
            {adaBerikutnya && <Link href={alamat(halaman + 1)} className={TAUTAN}>Berikutnya</Link>}
          </nav>
        )}
      </div>
    </main>
  )
}
