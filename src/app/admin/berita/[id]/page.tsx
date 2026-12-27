import { notFound } from 'next/navigation'
import { createClient } from '@/src/utils/supabase/server'
import FormBerita from '@/src/components/FormBerita'
import { daftarKategori, hariIniWIB, type Berita } from '@/src/utils/berita'

export default async function EditBeritaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const [{ data: berita }, { data: terpakai }] = await Promise.all([
    supabase.from('berita').select('*').eq('id', id).maybeSingle(),
    supabase.from('berita').select('daftar_kategori'),
  ])
  if (!berita) notFound()

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 text-black">
      <h1 className="text-2xl font-bold border-b pb-4">Edit Berita</h1>
      <FormBerita berita={berita as Berita} kategori={daftarKategori(terpakai ?? [])} hariIni={hariIniWIB()} />
    </div>
  )
}
