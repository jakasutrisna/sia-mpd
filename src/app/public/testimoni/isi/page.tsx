import type { Metadata } from 'next'
import KepalaHalaman from '@/src/components/KepalaHalaman'
import FormTestimoni from '@/src/components/FormTestimoni'
import { hariIniWIB } from '@/src/utils/berita'
import { ambilStatistikProdi } from '@/src/utils/statistik'
import { createClient } from '@/src/utils/supabase/server'

export const metadata: Metadata = {
  title: 'Kirim Testimoni Alumni | SI-AKADEMIK',
  description: 'Formulir testimoni untuk alumni.',
  robots: { index: false },
}

export default async function IsiTestimoniPage({
  searchParams,
}: {
  searchParams: Promise<{ prodi?: string | string[] }>
}) {
  const { prodi: kode } = await searchParams
  const listProdi = await ambilStatistikProdi(await createClient())
  const prodiAwal = listProdi.length === 1 ? listProdi[0] : listProdi.find((prodi) => prodi.kode === kode)

  return (
    <main className="latar-pola flex-1">
      <KepalaHalaman judul="Kirim testimoni alumni">
        Ceritakan pengalaman kuliah Anda. Testimoni akan diperiksa admin sebelum ditampilkan.
      </KepalaHalaman>
      <div className="mx-auto w-full max-w-3xl px-5 py-14 lg:py-20">
        <FormTestimoni tahunIni={Number(hariIniWIB().slice(0, 4))} listProdi={listProdi} prodiAwal={prodiAwal?.id} />
      </div>
    </main>
  )
}
