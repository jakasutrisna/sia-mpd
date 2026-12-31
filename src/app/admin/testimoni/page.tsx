import Link from 'next/link'
import { createClient } from '@/src/utils/supabase/server'
import AksiTestimoni from '@/src/components/AksiTestimoni'
import KartuTestimoni from '@/src/components/KartuTestimoni'
import { NamaProdi } from '@/src/components/ProdiProvider'
import SalinTautan from '@/src/components/SalinTautan'
import { ambilProdi } from '@/src/utils/prodiServer'
import { urlFotoTestimoni, type Testimoni } from '@/src/utils/testimoni'

const FORMULIR = '/public/testimoni/isi'

export default async function AdminTestimoniPage() {
  const supabase = await createClient()
  const { aktif } = await ambilProdi()
  // Tautan dari prodi yang dipilih langsung mengisi prodi di formulir alumni
  const formulir = aktif ? `${FORMULIR}?prodi=${encodeURIComponent(aktif.kode)}` : FORMULIR
  let query = supabase.from('testimoni').select('*')
  if (aktif) query = query.eq('prodi_id', aktif.id)
  const { data, error } = await query.order('created_at', { ascending: false })
  const semua = (data ?? []) as Testimoni[]
  const foto = await urlFotoTestimoni(supabase, semua)

  const bagian = [
    { judul: 'Menunggu persetujuan', kosong: 'Tidak ada testimoni yang menunggu.', isi: semua.filter((t) => t.status === 'MENUNGGU') },
    { judul: 'Tampil di halaman publik', kosong: 'Belum ada testimoni yang tampil.', isi: semua.filter((t) => t.status === 'TAMPIL') },
  ]

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-8 text-black">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Admin Panel - Testimoni Alumni</h1>
          <p className="mt-1 text-sm text-gray-600">
            Bagikan tautan formulir kepada alumni.{' '}
            <Link href={formulir} target="_blank" className="font-semibold text-blue-700 hover:underline">Buka formulir</Link>
          </p>
        </div>
        <SalinTautan path={formulir}>Salin tautan formulir</SalinTautan>
      </div>

      {error ? (
        <p role="alert" className="rounded bg-rose-50 p-3 text-sm text-rose-700">Testimoni gagal dimuat: {error.message}</p>
      ) : (
        bagian.map(({ judul, kosong, isi }) => (
          <section key={judul}>
            <h2 className="text-lg font-bold">{judul} ({isi.length})</h2>
            {isi.length === 0 && <p className="mt-3 text-sm text-gray-600">{kosong}</p>}
            <div className="mt-3 space-y-4">
              {isi.map((testimoni) => (
                <KartuTestimoni key={testimoni.id} testimoni={testimoni} foto={foto.get(testimoni.foto_path)} prodi={<NamaProdi id={testimoni.prodi_id} />}>
                  <AksiTestimoni testimoni={testimoni} />
                </KartuTestimoni>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  )
}
