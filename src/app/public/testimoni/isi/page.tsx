import type { Metadata } from 'next'
import { connection } from 'next/server'
import KepalaHalaman from '@/src/components/KepalaHalaman'
import FormTestimoni from '@/src/components/FormTestimoni'
import { hariIniWIB } from '@/src/utils/berita'

export const metadata: Metadata = {
  title: 'Kirim Testimoni Alumni | SI-AKADEMIK',
  description: 'Formulir testimoni untuk alumni.',
  robots: { index: false },
}

export default async function IsiTestimoniPage() {
  await connection() // tahun terakhir dihitung saat halaman dibuka, bukan saat build
  return (
    <main className="latar-pola flex-1">
      <KepalaHalaman judul="Kirim testimoni alumni">
        Ceritakan pengalaman kuliah Anda. Testimoni akan diperiksa admin sebelum ditampilkan.
      </KepalaHalaman>
      <div className="mx-auto w-full max-w-3xl px-5 py-14 lg:py-20">
        <FormTestimoni tahunIni={Number(hariIniWIB().slice(0, 4))} />
      </div>
    </main>
  )
}
