"use client"

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/src/utils/supabase/client'
import { simpanBerita } from '@/src/actions/berita'
import { SelectProdi } from '@/src/components/ProdiProvider'
import EditorBerita from '@/src/components/EditorBerita'
import { UNTUK_SEMUA_PRODI } from '@/src/utils/prodi'
import { fotoIsi, isiKosong } from '@/src/utils/isiBerita'
import { BUCKET_GAMBAR, buatPathGambar, gambarSah, rapikanKategori, SYARAT_GAMBAR, urlGambar, type Berita } from '@/src/utils/berita'

const LABEL = 'block text-sm font-semibold text-gray-700 mb-1'
const INPUT = 'w-full border border-gray-300 p-2 rounded text-black bg-white'

export default function FormBerita({
  berita,
  kategori,
  hariIni,
}: {
  berita?: Berita
  kategori: string[]
  hariIni: string
}) {
  const router = useRouter()
  const [pilihanKategori, setPilihanKategori] = useState(kategori)
  const [terpilih, setTerpilih] = useState(berita?.daftar_kategori ?? [])
  const [kategoriBaru, setKategoriBaru] = useState('')
  const [isi, setIsi] = useState(berita?.isi ?? '')
  const [status, setStatus] = useState(berita?.status ?? 'DRAFT')
  const [tanggal, setTanggal] = useState(berita?.tanggal_publikasi ?? hariIni)
  const [gambar, setGambar] = useState<File | null>(null)
  const [pratinjau, setPratinjau] = useState('')
  const [fotoBaru] = useState(() => new Map<string, File>())
  const [hapusGambar, setHapusGambar] = useState(false)
  const [menyimpan, setMenyimpan] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => () => URL.revokeObjectURL(pratinjau), [pratinjau])

  const pilihGambar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    const salah = file && !gambarSah(file)
    if (salah) e.target.value = ''
    setError(salah ? SYARAT_GAMBAR : '')
    setGambar(salah ? null : file)
    setPratinjau(file && !salah ? URL.createObjectURL(file) : '')
  }

  // Kategori yang sudah diketik tetapi belum ditambahkan ikut dihitung
  const kategoriDipilih = () => rapikanKategori([...terpilih, kategoriBaru], pilihanKategori)

  const tambahKategori = () => {
    const dipilih = kategoriDipilih()
    setTerpilih(dipilih)
    setPilihanKategori([...new Set([...pilihanKategori, ...dipilih])])
    setKategoriBaru('')
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isiKosong(isi)) return setError('Isi berita wajib diisi.')

    const dipilih = kategoriDipilih()
    if (!dipilih.length) return setError('Pilih minimal satu kategori.')

    const formData = new FormData(e.currentTarget)
    dipilih.forEach((nama) => formData.append('kategori', nama))
    formData.set('isi', isi)
    setMenyimpan(true)
    setError('')

    // Gambar diunggah langsung dari browser karena server action membatasi kiriman 1 MB.
    const penyimpanan = createClient().storage.from(BUCKET_GAMBAR)
    const pathUtama = gambar ? buatPathGambar(gambar) : ''
    const terunggah: string[] = []
    const batalkanUnggahan = async () => {
      if (terunggah.length) await penyimpanan.remove(terunggah)
    }
    try {
      // Foto yang sudah dihapus lagi dari isi tidak ikut diunggah
      const antrean = fotoIsi(isi).flatMap((path) => {
        const file = fotoBaru.get(path)
        return file ? [{ path, file }] : []
      })
      if (gambar) antrean.push({ path: pathUtama, file: gambar })

      for (const { path, file } of antrean) {
        const { error } = await penyimpanan.upload(path, file)
        if (error) {
          await batalkanUnggahan()
          throw new Error(`Gambar ${file.name} gagal diunggah: ${error.message}`)
        }
        terunggah.push(path)
      }
      formData.set('gambar_path', pathUtama || (hapusGambar ? '' : (berita?.gambar_path ?? '')))

      const hasil = await simpanBerita(formData)
      if (hasil.error) {
        await batalkanUnggahan()
        throw new Error(hasil.error)
      }
      router.push('/admin/berita')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Berita gagal disimpan. Silakan coba lagi.')
      setMenyimpan(false)
    }
  }

  const gambarTampil = pratinjau || (berita?.gambar_path && !hapusGambar ? urlGambar(berita.gambar_path) : '')

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_20rem] items-start">
      {berita && <input type="hidden" name="id" value={berita.id} />}

      <div className="bg-white rounded-lg shadow p-6 space-y-5">
        <div>
          <label htmlFor="judul" className={LABEL}>Judul</label>
          <input id="judul" name="judul" defaultValue={berita?.judul} required maxLength={200} className={INPUT} />
        </div>
        <div>
          <label htmlFor="ringkasan" className={LABEL}>Ringkasan (opsional)</label>
          <textarea id="ringkasan" name="ringkasan" defaultValue={berita?.ringkasan} rows={2} maxLength={300} className={INPUT} />
          <p className="mt-1 text-xs text-gray-600">Tampil di daftar berita. Bila kosong, dipakai awal isi berita.</p>
        </div>
        <div>
          <span id="label-isi" className={LABEL}>Isi berita</span>
          <EditorBerita
            isiAwal={berita?.isi ?? ''}
            onChange={(isiBaru) => {
              setIsi(isiBaru)
              setError('')
            }}
            onFoto={(path, file) => fotoBaru.set(path, file)}
            onError={setError}
            labelledBy="label-isi"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 space-y-5">
        <fieldset>
          <legend className={LABEL}>Status</legend>
          <div className="flex gap-5">
            {(['DRAFT', 'PUBLISH'] as const).map((nilai) => (
              <label key={nilai} className="flex items-center gap-2 py-1 text-sm">
                <input type="radio" name="status" value={nilai} checked={status === nilai} onChange={() => setStatus(nilai)} />
                {nilai === 'DRAFT' ? 'Draft' : 'Publish'}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className={LABEL}>Program studi</span>
          <SelectProdi awal={berita && (berita.prodi_id ?? UNTUK_SEMUA_PRODI)} denganSemua className={INPUT} />
        </label>

        <div>
          <label htmlFor="tanggal_publikasi" className={LABEL}>Tanggal publikasi</label>
          <input
            id="tanggal_publikasi"
            name="tanggal_publikasi"
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            required
            className={INPUT}
          />
          <p className="mt-1 text-xs text-gray-600">
            {status === 'DRAFT'
              ? 'Draft tidak terlihat oleh pengunjung.'
              : tanggal > hariIni
                ? 'Berita baru tampil saat tanggal ini tiba.'
                : 'Berita langsung tampil setelah disimpan.'}
          </p>
        </div>

        <fieldset>
          <legend className={LABEL}>Kategori</legend>
          <p className="mb-1 text-xs text-gray-600">Boleh lebih dari satu.</p>
          <div className="max-h-60 overflow-y-auto">
            {pilihanKategori.map((nama) => (
              <label key={nama} className="flex items-center gap-2 py-1 text-sm wrap-anywhere">
                <input
                  type="checkbox"
                  checked={terpilih.includes(nama)}
                  onChange={(e) => setTerpilih(e.target.checked ? [...terpilih, nama] : terpilih.filter((k) => k !== nama))}
                />
                {nama}
              </label>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              aria-label="Nama kategori baru"
              placeholder="Kategori baru"
              value={kategoriBaru}
              maxLength={40}
              onChange={(e) => setKategoriBaru(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return
                e.preventDefault() // jangan sampai mengirim form berita
                tambahKategori()
              }}
              className={`${INPUT} min-w-0 text-sm`}
            />
            <button
              type="button"
              onClick={tambahKategori}
              className="bg-gray-200 text-black px-3 rounded text-sm font-semibold hover:bg-gray-300"
            >
              Tambah
            </button>
          </div>
        </fieldset>

        <div>
          <label htmlFor="gambar" className={LABEL}>Gambar utama (opsional)</label>
          {gambarTampil && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={gambarTampil} alt="Pratinjau gambar berita" className="mb-2 aspect-video w-full rounded object-cover bg-gray-100" />
          )}
          <input
            id="gambar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={pilihGambar}
            className="w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          <p className="mt-1 text-xs text-gray-600">JPG, PNG, atau WebP, maksimal 5 MB.</p>
          {berita?.gambar_path && !gambar && (
            <label className="mt-2 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={hapusGambar} onChange={(e) => setHapusGambar(e.target.checked)} />
              Hapus gambar saat ini
            </label>
          )}
        </div>

        {error && <p role="alert" className="rounded bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

        <div className="flex justify-end gap-2 border-t pt-4">
          <Link href="/admin/berita" className="bg-gray-200 text-black px-4 py-2 rounded text-sm font-semibold hover:bg-gray-300">
            Batal
          </Link>
          <button
            type="submit"
            disabled={menyimpan}
            className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-semibold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {menyimpan ? 'Menyimpan...' : status === 'DRAFT' ? 'Simpan draft' : 'Simpan dan publish'}
          </button>
        </div>
      </div>
    </form>
  )
}
