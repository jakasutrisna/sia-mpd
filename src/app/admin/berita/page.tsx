import Link from 'next/link'
import { createClient } from '@/src/utils/supabase/server'
import HapusBerita from '@/src/components/HapusBerita'
import { NamaProdi } from '@/src/components/ProdiProvider'
import { ambilProdi } from '@/src/utils/prodiServer'
import { formatTanggal, sudahTampil, type Berita } from '@/src/utils/berita'

function LabelStatus({ berita }: { berita: Berita }) {
  const [teks, warna] =
    berita.status === 'DRAFT'
      ? ['Draft', 'bg-gray-200 text-gray-700']
      : sudahTampil(berita)
        ? ['Publish', 'bg-emerald-100 text-emerald-800']
        : ['Terjadwal', 'bg-amber-100 text-amber-800']
  return <span className={`px-2 py-1 rounded text-xs font-bold ${warna}`}>{teks}</span>
}

export default async function AdminBeritaPage() {
  const supabase = await createClient()
  const { aktif } = await ambilProdi()
  let query = supabase.from('berita').select('*')
  // Berita tanpa prodi berlaku untuk semua prodi, jadi selalu ikut
  if (aktif) query = query.or(`prodi_id.eq.${aktif.id},prodi_id.is.null`)
  const { data, error } = await query
    .order('tanggal_publikasi', { ascending: false })
    .order('created_at', { ascending: false })
  const listBerita = (data ?? []) as Berita[]

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 text-black">
      <div className="flex justify-between items-center border-b pb-4">
        <h1 className="text-2xl font-bold">Admin Panel - Kelola Berita</h1>
        <Link href="/admin/berita/baru" className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 shadow">
          + Tulis Berita
        </Link>
      </div>

      {error && (
        <p role="alert" className="rounded bg-rose-50 p-3 text-sm text-rose-700">Berita gagal dimuat: {error.message}</p>
      )}

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full border-collapse text-sm text-left">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="p-3">Judul</th>
              <th className="p-3">Program studi</th>
              <th className="p-3">Kategori</th>
              <th className="p-3">Tanggal publikasi</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {listBerita.map((berita) => (
              <tr key={berita.id}>
                <td className="p-3 font-semibold">{berita.judul}</td>
                <td className="p-3"><NamaProdi id={berita.prodi_id} /></td>
                <td className="p-3">{berita.daftar_kategori.join(', ')}</td>
                <td className="p-3 whitespace-nowrap">{formatTanggal(berita.tanggal_publikasi)}</td>
                <td className="p-3"><LabelStatus berita={berita} /></td>
                <td className="p-3">
                  <div className="flex justify-center gap-2">
                    <Link
                      href={`/public/berita/${berita.slug}`}
                      target="_blank"
                      aria-label={`Lihat ${berita.judul}`}
                      className="bg-gray-200 text-black px-3 py-1 rounded text-xs font-semibold hover:bg-gray-300"
                    >
                      Lihat
                    </Link>
                    <Link
                      href={`/admin/berita/${berita.id}`}
                      aria-label={`Edit ${berita.judul}`}
                      className="bg-amber-500 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-amber-600"
                    >
                      Edit
                    </Link>
                    <HapusBerita id={berita.id} judul={berita.judul} />
                  </div>
                </td>
              </tr>
            ))}
            {!error && listBerita.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-gray-600">Belum ada berita. Mulai dengan tombol Tulis Berita.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
