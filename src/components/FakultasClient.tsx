'use client'

import { useState } from 'react'
import { useBolehUbah } from '@/src/components/PeranProvider'
import { addFakultas, updateFakultas, deleteFakultas } from '@/src/actions/fakultas'

export interface Fakultas {
  id: string
  kode: string
  nama: string
  jabatan_pimpinan: 'DEKAN' | 'DIREKTUR'
  pimpinan_id: string | null
  pimpinan: { nama: string } | null
}

interface Dosen {
  id: string
  nama: string
}

// Isian pimpinan yang sama dipakai di form tambah dan form edit
function IsianPimpinan({ fakultas, listDosen }: { fakultas?: Fakultas; listDosen: Dosen[] }) {
  return (
    <>
      <label className="block">
        <span className="block text-xs font-bold mb-1 text-black">Jabatan Pimpinan</span>
        <select
          name="jabatan_pimpinan"
          defaultValue={fakultas?.jabatan_pimpinan ?? 'DEKAN'}
          className="w-full border border-gray-300 p-2 rounded text-black bg-white"
        >
          <option value="DEKAN">Dekan (jenjang S1)</option>
          <option value="DIREKTUR">Direktur (S2/pascasarjana)</option>
        </select>
      </label>
      <label className="block">
        <span className="block text-xs font-bold mb-1 text-black">Nama Pimpinan</span>
        <select
          name="pimpinan_id"
          defaultValue={fakultas?.pimpinan_id ?? ''}
          className="w-full border border-gray-300 p-2 rounded text-black bg-white"
        >
          <option value="">Belum ditentukan</option>
          {listDosen.map((dosen) => (
            <option key={dosen.id} value={dosen.id}>{dosen.nama}</option>
          ))}
        </select>
      </label>
    </>
  )
}

export default function FakultasClient({
  listFakultas,
  listDosen,
}: {
  listFakultas: Fakultas[]
  listDosen: Dosen[]
}) {
  const [editingFakultas, setEditingFakultas] = useState<Fakultas | null>(null)
  const bolehUbah = useBolehUbah()
  const [isDeleting, setIsDeleting] = useState<string | null>(null)

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    await updateFakultas(formData)
    setEditingFakultas(null)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus fakultas ini?')) {
      setIsDeleting(id)
      const { error } = await deleteFakultas(id)
      if (error) alert(error)
      setIsDeleting(null)
    }
  }

  return (
    <div className="space-y-6 text-black">
      {/* Form Tambah Fakultas */}
      {bolehUbah && (
      <div className="bg-white p-6 shadow rounded-lg border border-gray-200">
        <h2 className="text-lg font-bold mb-4 text-black">Tambah Fakultas Baru</h2>
        <form action={addFakultas} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1 text-black">Kode Fakultas</label>
            <input
              name="kode"
              placeholder="Contoh: PASCA / FTI"
              required
              className="w-full border border-gray-300 p-2 rounded text-black bg-white placeholder:text-gray-400"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1 text-black">Nama Fakultas</label>
            <input
              name="nama"
              placeholder="Contoh: Sekolah Pascasarjana"
              required
              className="w-full border border-gray-300 p-2 rounded text-black bg-white placeholder:text-gray-400"
            />
          </div>
          <IsianPimpinan listDosen={listDosen} />
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full bg-blue-600 text-white font-semibold py-2 px-4 rounded hover:bg-blue-700 transition"
            >
              + Simpan Fakultas
            </button>
          </div>
        </form>
      </div>
      )}

      {/* Tabel Data Fakultas */}
      <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
        <table className="w-full border-collapse text-sm text-left">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              <th className="p-3 text-black font-bold w-16 text-center">No</th>
              <th className="p-3 text-black font-bold w-32">Kode</th>
              <th className="p-3 text-black font-bold">Nama Fakultas</th>
              <th className="p-3 text-black font-bold">Pimpinan</th>
              {bolehUbah && <th className="p-3 text-black font-bold text-center w-40">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {listFakultas.length === 0 ? (
              <tr>
                <td colSpan={bolehUbah ? 5 : 4} className="p-4 text-center text-gray-500">
                  Belum ada data fakultas.
                </td>
              </tr>
            ) : (
              listFakultas.map((item, index) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="p-3 text-center text-black font-medium">{index + 1}</td>
                  <td className="p-3 font-semibold text-black">{item.kode}</td>
                  <td className="p-3 text-black font-medium">{item.nama}</td>
                  <td className="p-3 text-black">
                    <span className="block text-xs font-semibold text-gray-600">
                      {item.jabatan_pimpinan === 'DIREKTUR' ? 'Direktur' : 'Dekan'}
                    </span>
                    {item.pimpinan?.nama ?? <span className="text-gray-500">Belum ditentukan</span>}
                  </td>
                  {bolehUbah && (
                  <td className="p-3 text-center space-x-2">
                    <button
                      onClick={() => setEditingFakultas(item)}
                      className="bg-amber-500 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-amber-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={isDeleting === item.id}
                      className="bg-rose-600 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-rose-700 disabled:bg-gray-400"
                    >
                      {isDeleting === item.id ? '...' : 'Hapus'}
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
      {editingFakultas && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full space-y-4 shadow-xl border border-gray-200">
            <h3 className="text-lg font-bold text-black border-b pb-2">Edit Data Fakultas</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <input type="hidden" name="id" value={editingFakultas.id} />
              
              <div>
                <label className="block text-xs font-bold mb-1 text-black">Kode Fakultas</label>
                <input
                  name="kode"
                  defaultValue={editingFakultas.kode}
                  required
                  className="w-full border border-gray-300 p-2 rounded text-black bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1 text-black">Nama Fakultas</label>
                <input
                  name="nama"
                  defaultValue={editingFakultas.nama}
                  required
                  className="w-full border border-gray-300 p-2 rounded text-black bg-white"
                />
              </div>

              <IsianPimpinan fakultas={editingFakultas} listDosen={listDosen} />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingFakultas(null)}
                  className="px-4 py-2 bg-gray-200 text-black font-medium rounded text-sm hover:bg-gray-300"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white font-semibold rounded text-sm hover:bg-blue-700"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}