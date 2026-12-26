import type { Metadata } from 'next'
import Link from 'next/link'
import { createClient } from '@/src/utils/supabase/server'
import KartuTestimoni from '@/src/components/KartuTestimoni'
import { urlFotoTestimoni, type Testimoni } from '@/src/utils/testimoni'

export const metadata: Metadata = {
  title: 'Testimoni Alumni | SI-AKADEMIK',
  description: 'Cerita alumni tentang masa kuliah dan pekerjaannya.',
}

const PER_HALAMAN = 10
const TAUTAN = 'flex min-h-11 items-center hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700'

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
  const foto = await urlFotoTestimoni(supabase, daftar)

  return (
    <main className="flex-1 bg-white font-[family-name:var(--font-geist-sans)] text-slate-900">
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Testimoni Alumni</h1>

        {daftar.length > 0 ? (
          <ul className="mt-8 space-y-4">
            {daftar.map((testimoni) => (
              <li key={testimoni.id}>
                <KartuTestimoni testimoni={testimoni} foto={foto.get(testimoni.foto_path)} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-8 text-slate-600">
            {error ? 'Testimoni belum bisa dimuat. Silakan coba lagi nanti.' : 'Belum ada testimoni di sini.'}
          </p>
        )}

        {(halaman > 1 || adaBerikutnya) && (
          <nav aria-label="Halaman testimoni" className="mt-10 flex justify-between text-sm font-semibold text-blue-700">
            {halaman > 1 ? <Link href={alamat(halaman - 1)} className={TAUTAN}>Sebelumnya</Link> : <span />}
            {adaBerikutnya && <Link href={alamat(halaman + 1)} className={TAUTAN}>Berikutnya</Link>}
          </nav>
        )}
      </div>
    </main>
  )
}
