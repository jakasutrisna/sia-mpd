'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useBolehUbah } from '@/src/components/PeranProvider'
import { SelectProdi, useProdi } from '@/src/components/ProdiProvider'
import { STATUS_MAHASISWA, type Mahasiswa } from '@/src/utils/mahasiswa'
import { simpanMahasiswa, deleteMahasiswa } from '@/src/actions/mahasiswa'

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
function IsianMahasiswa({ mahasiswa }: { mahasiswa?: Mahasiswa }) {
  return (
    <>
      <Isian label="NIM">
        <input name="nim" defaultValue={mahasiswa?.nim} required className={KELAS_ISIAN} />
      </Isian>
      <Isian label="Nama Mahasiswa">
        <input name="nama" defaultValue={mahasiswa?.nama} required className={KELAS_ISIAN} />
      </Isian>
      <Isian label="Program Studi">
        <SelectProdi awal={mahasiswa && (mahasiswa.prodi_id ?? '')} className={KELAS_ISIAN} />
      </Isian>
      <Isian label="Angkatan">
        <input
          name="angkatan"
          type="number"
          defaultValue={mahasiswa?.angkatan ?? new Date().getFullYear()}
          required
          className={KELAS_ISIAN}
        />
      </Isian>
      <Isian label="Status">
        <select name="status" defaultValue={mahasiswa?.status ?? 'AKTIF'} required className={KELAS_ISIAN}>
          {Object.entries(STATUS_MAHASISWA).map(([status, label]) => (
            <option key={status} value={status}>{label}</option>
          ))}
        </select>
      </Isian>
      <Isian label="Email (opsional)">
        <input name="email" type="email" defaultValue={mahasiswa?.email ?? ''} className={KELAS_ISIAN} />
      </Isian>
    </>
  )
}

export default function MahasiswaClient({ listMahasiswa }: { listMahasiswa: Mahasiswa[] }) {
  const bolehUbah = useBolehUbah()
  const { listProdi, aktif } = useProdi()
  const [editing, setEditing] = useState<Mahasiswa | null>(null)
  const [sibuk, setSibuk] = useState<string | null>(null)
  const [pesan, setPesan] = useState<{ di: 'tambah' | 'edit'; teks: string } | null>(null)
  const [cari, setCari] = useState('')

  const kata = cari.trim().toLowerCase()
  const tampil = listMahasiswa.filter(
    (m) => (!aktif || m.prodi_id === aktif.id) && `${m.nama} ${m.nim}`.toLowerCase().includes(kata),
  )

  const simpan = async (e: React.FormEvent<HTMLFormElement>, di: 'tambah' | 'edit') => {
    e.preventDefault()
    const form = e.currentTarget
    setSibuk(di)
    setPesan(null)
    try {
      const { error } = await simpanMahasiswa(new FormData(form))
      if (error) setPesan({ di, teks: error })
      else if (di === 'tambah') form.reset()
      else setEditing(null)
    } catch {
      setPesan({ di, teks: 'Data gagal disimpan. Silakan coba lagi.' })
    }
    setSibuk(null)
  }

  const hapus = async (mahasiswa: Mahasiswa) => {
    if (!confirm(`Hapus mahasiswa ${mahasiswa.nama}?`)) return
    setSibuk(mahasiswa.id)
    try {
      const { error } = await deleteMahasiswa(mahasiswa.id)
      if (error) alert(error)
    } catch {
      alert('Data gagal dihapus. Silakan coba lagi.')
    }
    setSibuk(null)
  }

  return (
    <div className="space-y-6 text-black">
      {/* Form Tambah Mahasiswa */}
      {bolehUbah && (
        <div className="bg-white p-6 shadow rounded-lg border border-gray-200">
          <h2 className="text-lg font-bold mb-4 text-black">Tambah Mahasiswa Baru</h2>
          {listProdi.length === 0 ? (
            <p className="text-sm text-gray-600">
              Belum ada program studi.{' '}
              <Link href="/admin/master/prodi" className="text-blue-600 font-semibold hover:underline">
                Tambahkan program studi
              </Link>{' '}
              dulu, lalu kembali ke sini.
            </p>
          ) : (
            <form onSubmit={(e) => simpan(e, 'tambah')} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <IsianMahasiswa />
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={sibuk === 'tambah'}
                  className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded hover:bg-blue-700 transition disabled:bg-gray-400"
                >
                  {sibuk === 'tambah' ? 'Menyimpan...' : '+ Simpan Mahasiswa'}
                </button>
              </div>
              {pesan?.di === 'tambah' && (
                <p role="alert" className="md:col-span-3 text-sm text-rose-600">{pesan.teks}</p>
              )}
            </form>
          )}
        </div>
      )}

      {/* Tabel Data Mahasiswa */}
      <input
        type="search"
        value={cari}
        onChange={(e) => setCari(e.target.value)}
        aria-label="Cari mahasiswa"
        placeholder="Cari nama atau NIM"
        className={`${KELAS_ISIAN} max-w-sm`}
      />
      <div className="bg-white shadow rounded-lg overflow-x-auto border border-gray-200">
        <table className="w-full border-collapse text-sm text-left">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              <th className="p-3 text-black font-bold w-16 text-center">No</th>
              <th className="p-3 text-black font-bold">NIM</th>
              <th className="p-3 text-black font-bold">Nama</th>
              <th className="p-3 text-black font-bold">Program Studi</th>
              <th className="p-3 text-black font-bold">Angkatan</th>
              <th className="p-3 text-black font-bold">Status</th>
              <th className="p-3 text-black font-bold">Email</th>
              {bolehUbah && <th className="p-3 text-black font-bold text-center w-40">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {tampil.length === 0 ? (
              <tr>
                <td colSpan={bolehUbah ? 8 : 7} className="p-4 text-center text-gray-500">
                  {cari ? 'Tidak ada mahasiswa yang cocok.' : 'Belum ada data mahasiswa.'}
                </td>
              </tr>
            ) : (
              tampil.map((item, index) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="p-3 text-center text-black font-medium">{index + 1}</td>
                  <td className="p-3 font-semibold text-black">{item.nim}</td>
                  <td className="p-3 text-black font-medium">{item.nama}</td>
                  <td className="p-3 text-black">{item.prodi?.nama ?? '-'}</td>
                  <td className="p-3 text-black">{item.angkatan}</td>
                  <td className="p-3 text-black">{STATUS_MAHASISWA[item.status]}</td>
                  <td className="p-3 text-black">{item.email ?? '-'}</td>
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
            <h3 className="text-lg font-bold text-black border-b pb-2">Edit Mahasiswa</h3>
            <form onSubmit={(e) => simpan(e, 'edit')} className="space-y-4">
              <input type="hidden" name="id" value={editing.id} />
              <IsianMahasiswa mahasiswa={editing} />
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
