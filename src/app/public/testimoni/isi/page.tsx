import type { Metadata } from 'next'
import { connection } from 'next/server'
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
    <main className="flex-1 bg-slate-50 font-[family-name:var(--font-geist-sans)] text-slate-900">
      <div className="mx-auto w-full max-w-2xl px-5 py-10 sm:py-12">
        <h1 className="text-3xl font-bold tracking-tight">Kirim testimoni alumni</h1>
        <p className="mt-3 leading-relaxed text-slate-600">
          Ceritakan pengalaman kuliah Anda. Testimoni akan diperiksa admin sebelum ditampilkan.
        </p>
        <FormTestimoni tahunIni={Number(hariIniWIB().slice(0, 4))} />
      </div>
    </main>
  )
}
