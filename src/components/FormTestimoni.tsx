"use client"

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/src/utils/supabase/client'
import { kecilkanFoto } from '@/src/utils/kecilkanFoto'
import { labelProdi, type ProdiRingkas } from '@/src/utils/prodi'
import { BUCKET_FOTO_TESTIMONI, MAKS_ISI_TESTIMONI } from '@/src/utils/testimoni'

const LABEL = 'block text-sm font-semibold text-slate-800 mb-1'
const INPUT = 'w-full min-h-11 rounded-[20px] border border-slate-400 bg-[#f7f7f7] px-4 py-2 text-base text-black focus-visible:outline-2 focus-visible:outline-ungu'
const GAGAL_KIRIM = 'Testimoni gagal dikirim. Periksa koneksi internet, lalu coba lagi. Isian Anda masih tersimpan di halaman ini.'

export default function FormTestimoni({
  tahunIni,
  listProdi,
  prodiAwal = '',
}: {
  tahunIni: number
  listProdi: ProdiRingkas[]
  prodiAwal?: string
}) {
  const [foto, setFoto] = useState<Blob | null>(null)
  const [pratinjau, setPratinjau] = useState('')
  const [jumlahHuruf, setJumlahHuruf] = useState(0)
  const [proses, setProses] = useState<'' | 'foto' | 'kirim'>('')
  const [error, setError] = useState('')
  const [terkirim, setTerkirim] = useState(false)
  // Foto yang sudah terunggah dipakai lagi bila pengiriman datanya gagal dan diulang
  const terunggah = useRef<{ foto: Blob; path: string } | null>(null)

  useEffect(() => () => URL.revokeObjectURL(pratinjau), [pratinjau])

  const pilihFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    setError('')
    setFoto(null)
    setPratinjau('')
    if (!file) return
    setProses('foto')
    try {
      const hasil = await kecilkanFoto(file)
      setFoto(hasil)
      setPratinjau(URL.createObjectURL(hasil))
    } catch {
      input.value = ''
      setError('Foto tidak bisa dibaca. Gunakan foto JPG, PNG, atau WebP.')
    } finally {
      setProses('')
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!foto || proses) return
    const formData = new FormData(e.currentTarget)
    const teks = (nama: string) => String(formData.get(nama) ?? '').trim()
    const data = {
      nama: teks('nama'),
      tahun_lulus: Number(teks('tahun_lulus')),
      jabatan: teks('jabatan'),
      perusahaan: teks('perusahaan'),
      prodi_id: teks('prodi_id'),
      isi: teks('isi').replace(/\r\n/g, '\n'),
    }
    if (!data.nama || !data.jabatan || !data.perusahaan || !data.prodi_id || !data.isi) return setError('Semua isian wajib diisi.')

    setProses('kirim')
    setError('')
    try {
      const supabase = createClient()
      if (terunggah.current?.foto !== foto) {
        const path = `${crypto.randomUUID()}.jpg`
        const { error } = await supabase.storage.from(BUCKET_FOTO_TESTIMONI).upload(path, foto, { contentType: 'image/jpeg' })
        if (error) throw error
        terunggah.current = { foto, path }
      }
      const { error } = await supabase.from('testimoni').insert({ ...data, foto_path: terunggah.current.path })
      if (error) throw error
      setTerkirim(true)
      window.scrollTo({ top: 0 })
    } catch {
      setError(GAGAL_KIRIM)
    } finally {
      setProses('')
    }
  }

  if (terkirim) {
    return (
      <div role="status" className="rounded-[20px] border border-emerald-300 bg-emerald-50 p-6 sm:p-10">
        <h2 className="text-xl font-bold text-emerald-900">Terima kasih, testimoni Anda sudah terkirim</h2>
        <p className="mt-2 text-emerald-900">Testimoni akan tampil di halaman Testimoni Alumni setelah disetujui admin.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-[20px] bg-white p-6 sm:p-10">
      <div>
        <label htmlFor="foto" className={LABEL}>Foto</label>
        <div className="flex items-center gap-4">
          {pratinjau ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pratinjau} alt="Pratinjau foto Anda" className="size-24 shrink-0 rounded-full object-cover" />
          ) : (
            <div aria-hidden="true" className="size-24 shrink-0 rounded-full border-2 border-dashed border-slate-300 bg-slate-50" />
          )}
          <div className="min-w-0">
            <input
              id="foto"
              type="file"
              accept="image/*"
              required
              onChange={pilihFoto}
              aria-describedby="petunjuk-foto"
              className="w-full text-sm text-slate-600 file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-ungu/10 file:px-4 file:font-semibold file:text-ungu hover:file:bg-ungu/20"
            />
            <p id="petunjuk-foto" className="mt-1 text-sm text-slate-600">
              {proses === 'foto' ? 'Menyiapkan foto...' : 'Pilih foto dengan wajah terlihat jelas. Foto dipotong otomatis.'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-[1fr_9rem]">
        <div>
          <label htmlFor="nama" className={LABEL}>Nama lengkap</label>
          <input id="nama" name="nama" required maxLength={100} autoComplete="name" className={INPUT} />
        </div>
        <div>
          <label htmlFor="tahun_lulus" className={LABEL}>Tahun lulus</label>
          <input id="tahun_lulus" name="tahun_lulus" type="number" inputMode="numeric" required min={1950} max={tahunIni} className={INPUT} />
        </div>
      </div>

      <div>
        <label htmlFor="prodi_id" className={LABEL}>Program studi</label>
        <select id="prodi_id" name="prodi_id" defaultValue={prodiAwal} required className={INPUT}>
          <option value="" disabled>Pilih program studi</option>
          {listProdi.map((prodi) => (
            <option key={prodi.id} value={prodi.id}>{labelProdi(prodi)}</option>
          ))}
        </select>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="jabatan" className={LABEL}>Pekerjaan atau jabatan</label>
          <input id="jabatan" name="jabatan" required maxLength={100} autoComplete="organization-title" className={INPUT} />
        </div>
        <div>
          <label htmlFor="perusahaan" className={LABEL}>Perusahaan atau usaha</label>
          <input id="perusahaan" name="perusahaan" required maxLength={100} autoComplete="organization" className={INPUT} />
        </div>
      </div>

      <div>
        <label htmlFor="isi" className={LABEL}>Testimoni</label>
        <textarea
          id="isi"
          name="isi"
          required
          rows={7}
          maxLength={MAKS_ISI_TESTIMONI}
          onChange={(e) => setJumlahHuruf(e.target.value.length)}
          aria-describedby="petunjuk-isi"
          className={INPUT}
        />
        <p id="petunjuk-isi" className="mt-1 text-sm text-slate-600">{jumlahHuruf} dari {MAKS_ISI_TESTIMONI} huruf</p>
      </div>

      <label className="flex items-start gap-3 text-sm leading-relaxed text-slate-800">
        <input type="checkbox" required className="mt-1 size-4 shrink-0 accent-ungu" />
        Saya setuju foto, nama, pekerjaan, dan testimoni ini ditampilkan di website.
      </label>

      {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}

      <button
        type="submit"
        disabled={proses !== ''}
        className="min-h-12 w-full rounded-full tombol-ungu px-8 text-sm font-medium text-white uppercase hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ungu disabled:bg-slate-500 disabled:bg-none sm:w-auto"
      >
        {proses === 'kirim' ? 'Mengirim...' : 'Kirim testimoni'}
      </button>
    </form>
  )
}
