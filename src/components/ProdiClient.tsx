'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useBolehUbah } from '@/src/components/PeranProvider'
import { SEMUA_JENJANG, namaJenjang, type Jenjang } from '@/src/utils/prodi'
import { addProdi, updateProdi, deleteProdi } from '@/src/actions/prodi'

export interface Prodi {
  id: string
  kode: string
  nama: string
  jenjang: Jenjang
  tingkat_kepuasan: number | null
  fakultas_id: string | null
  kaprodi_id: string | null
  fakultas: { nama: string } | null
  kaprodi: { nama: string } | null
}

interface Fakultas {
  id: string
  kode: string
  nama: string
}

interface Dosen {
  id: string
  nama: string
}

const KELAS_ISIAN =
  'w-full border border-gray-300 p-2 rounded text-black bg-white placeholder:text-gray-400'

function Isian({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold mb-1 text-black">{label}</span>
      {children}
    </label>
  )
}

// Isian yang sama dipakai di form tambah dan form edit
function IsianProdi({
  prodi,
  listFakultas,
  listDosen,
}: {
  prodi?: Prodi
  listFakultas: Fakultas[]
  listDosen: Dosen[]
}) {
  // Kalau baru ada satu fakultas, langsung pilih supaya tidak perlu diklik.
  const fakultasAwal = prodi ? prodi.fakultas_id ?? '' : listFakultas.length === 1 ? listFakultas[0].id : ''

  return (
    <>
      <Isian label="Kode Prodi">
        <input name="kode" defaultValue={prodi?.kode} placeholder="Contoh: MPD" required className={KELAS_ISIAN} />
      </Isian>
      <Isian label="Nama Program Studi">
        <input
          name="nama"
          defaultValue={prodi?.nama}
          placeholder="Contoh: Manajemen Pendidikan"
          required
          className={KELAS_ISIAN}
        />
      </Isian>
      <Isian label="Jenjang">
        <select name="jenjang" defaultValue={prodi?.jenjang ?? ''} required className={KELAS_ISIAN}>
          <option value="" disabled>Pilih jenjang</option>
          {SEMUA_JENJANG.map((jenjang) => (
            <option key={jenjang} value={jenjang}>{namaJenjang(jenjang)}</option>
          ))}
        </select>
      </Isian>
      <Isian label="Fakultas">
        <select name="fakultas_id" defaultValue={fakultasAwal} required className={KELAS_ISIAN}>
          <option value="" disabled>Pilih fakultas</option>
          {listFakultas.map((fakultas) => (
            <option key={fakultas.id} value={fakultas.id}>{fakultas.kode} - {fakultas.nama}</option>
          ))}
        </select>
      </Isian>
      <Isian label="Kaprodi">
        <select name="kaprodi_id" defaultValue={prodi?.kaprodi_id ?? ''} className={KELAS_ISIAN}>
          <option value="">Belum ditentukan</option>
          {listDosen.map((dosen) => (
            <option key={dosen.id} value={dosen.id}>{dosen.nama}</option>
          ))}
        </select>
      </Isian>
      <Isian label="Tingkat Kepuasan, dalam % (opsional)">
        <input
          name="tingkat_kepuasan"
          type="number"
          min={0}
          max={100}
          step="0.01"
          defaultValue={prodi?.tingkat_kepuasan ?? ''}
          className={KELAS_ISIAN}
        />
      </Isian>
    </>
  )
}

export default function ProdiClient({
  listProdi,
  listFakultas,
  listDosen,
}: {
  listProdi: Prodi[]
  listFakultas: Fakultas[]
  listDosen: Dosen[]
}) {
  const bolehUbah = useBolehUbah()
  const [editing, setEditing] = useState<Prodi | null>(null)
  const [sibuk, setSibuk] = useState<string | null>(null)
  const [pesan, setPesan] = useState<{ di: 'tambah' | 'edit'; teks: string } | null>(null)

  const simpan = async (e: React.FormEvent<HTMLFormElement>, di: 'tambah' | 'edit') => {
    e.preventDefault()
    const form = e.currentTarget
    setSibuk(di)
    setPesan(null)
    try {
      const { error } = await (di === 'tambah' ? addProdi : updateProdi)(new FormData(form))
      if (error) setPesan({ di, teks: error })
      else if (di === 'tambah') form.reset()
      else setEditing(null)
    } catch {
      setPesan({ di, teks: 'Data gagal disimpan. Silakan coba lagi.' })
    }
    setSibuk(null)
  }

  const hapus = async (prodi: Prodi) => {
    if (!confirm(`Hapus program studi ${prodi.nama}?`)) return
    setSibuk(prodi.id)
    try {
      const { error } = await deleteProdi(prodi.id)
      if (error) alert(error)
    } catch {
      alert('Data gagal dihapus. Silakan coba lagi.')
    }
    setSibuk(null)
  }

  return (
    <div className="space-y-6 text-black">
      {/* Form Tambah Program Studi */}
      {bolehUbah && (
        <div className="bg-white p-6 shadow rounded-lg border border-gray-200">
          <h2 className="text-lg font-bold mb-4 text-black">Tambah Program Studi Baru</h2>
          {listFakultas.length === 0 ? (
            <p className="text-sm text-gray-600">
              Belum ada fakultas.{' '}
              <Link href="/admin/master/fakultas" className="text-blue-600 font-semibold hover:underline">
                Tambahkan fakultas
              </Link>{' '}
              dulu, lalu kembali ke sini.
            </p>
          ) : (
            <form onSubmit={(e) => simpan(e, 'tambah')} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <IsianProdi listFakultas={listFakultas} listDosen={listDosen} />
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={sibuk === 'tambah'}
                  className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded hover:bg-blue-700 transition disabled:bg-gray-400"
                >
                  {sibuk === 'tambah' ? 'Menyimpan...' : '+ Simpan Prodi'}
                </button>
              </div>
              {pesan?.di === 'tambah' && (
                <p role="alert" className="md:col-span-3 text-sm text-rose-600">{pesan.teks}</p>
              )}
            </form>
          )}
        </div>
      )}

      {/* Tabel Data Program Studi */}
      <div className="bg-white shadow rounded-lg overflow-x-auto border border-gray-200">
        <table className="w-full border-collapse text-sm text-left">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              <th className="p-3 text-black font-bold w-16 text-center">No</th>
              <th className="p-3 text-black font-bold">Kode</th>
              <th className="p-3 text-black font-bold">Program Studi</th>
              <th className="p-3 text-black font-bold">Jenjang</th>
              <th className="p-3 text-black font-bold">Fakultas</th>
              <th className="p-3 text-black font-bold">Kaprodi</th>
              <th className="p-3 text-black font-bold">Kepuasan</th>
              {bolehUbah && <th className="p-3 text-black font-bold text-center w-40">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {listProdi.length === 0 ? (
              <tr>
                <td colSpan={bolehUbah ? 8 : 7} className="p-4 text-center text-gray-500">
                  Belum ada data program studi.
                </td>
              </tr>
            ) : (
              listProdi.map((item, index) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="p-3 text-center text-black font-medium">{index + 1}</td>
                  <td className="p-3 font-semibold text-black">{item.kode}</td>
                  <td className="p-3 text-black font-medium">{item.nama}</td>
                  <td className="p-3 text-black">{namaJenjang(item.jenjang)}</td>
                  <td className="p-3 text-black">{item.fakultas?.nama ?? '-'}</td>
                  <td className="p-3 text-black">
                    {item.kaprodi?.nama ?? <span className="text-gray-500">Belum ditentukan</span>}
                  </td>
                  <td className="p-3 text-black">
                    {item.tingkat_kepuasan === null ? '-' : `${item.tingkat_kepuasan.toLocaleString('id-ID')}%`}
                  </td>
                  {bolehUbah && (
                    <td className="p-3 text-center space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setPesan(null)
                          setEditing(item)
                        }}
                        className="bg-amber-500 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-amber-600"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => hapus(item)}
                        disabled={sibuk === item.id}
                        className="bg-rose-600 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-rose-700 disabled:bg-gray-400"
                      >
                        {sibuk === item.id ? '...' : 'Hapus'}
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Form Edit */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full space-y-4 shadow-xl border border-gray-200">
            <h3 className="text-lg font-bold text-black border-b pb-2">Edit Program Studi</h3>
            <form onSubmit={(e) => simpan(e, 'edit')} className="space-y-4">
              <input type="hidden" name="id" value={editing.id} />
              <IsianProdi prodi={editing} listFakultas={listFakultas} listDosen={listDosen} />
              {pesan?.di === 'edit' && <p role="alert" className="text-sm text-rose-600">{pesan.teks}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 bg-gray-200 text-black font-medium rounded text-sm hover:bg-gray-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={sibuk === 'edit'}
                  className="px-4 py-2 bg-blue-600 text-white font-semibold rounded text-sm hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {sibuk === 'edit' ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
