"use client"

import { useState, useEffect } from 'react'
import { createClient } from '@/src/utils/supabase/client'
import { SEMUA_PERAN, type Peran } from '@/src/utils/peran'
import { createUser, deleteUser, updateRole } from '@/src/actions/users'

export default function AdminUsersPage() {
  const [listUsers, setListUsers] = useState<any[]>([])
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [idSaya, setIdSaya] = useState<string | null>(null)
  const supabase = createClient()

  const loadData = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching users:', error.message)
    } else if (data) {
      setListUsers(data)
    }
  }

  useEffect(() => {
    loadData()
    supabase.auth.getUser().then(({ data }) => setIdSaya(data.user?.id ?? null))
  }, [])

  const handleDelete = async (id: string) => {
    if (confirm('Cabut akses user ini? Akunnya masih bisa login, tetapi tidak bisa membuka data apa pun di panel.')) {
      const { error } = await deleteUser(id)
      if (error) alert(error)
      loadData()
    }
  }

  const handleRole = async (id: string, nama: string, role: Peran) => {
    if (!confirm(`Ganti role ${nama} menjadi ${role}?`)) return
    const { error } = await updateRole(id, role)
    if (error) alert(error)
    loadData()
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6 text-black">
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Admin Panel - Manajemen User</h1>
          <p className="text-xs text-gray-500">Kelola akun pengguna, pendaftaran login, dan hak akses (Role).</p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 shadow"
        >
          + Tambah User Baru
        </button>
      </div>

      {/* Tabel Daftar User */}
      <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
        <table className="w-full border-collapse text-sm text-left">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              <th className="p-3 text-center w-12 text-black font-bold">No</th>
              <th className="p-3 text-black font-bold">Nama Lengkap</th>
              <th className="p-3 text-black font-bold">Email Login</th>
              <th className="p-3 text-center text-black font-bold">Role</th>
              <th className="p-3 text-center w-32 text-black font-bold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {listUsers.length > 0 ? (
              listUsers.map((user, index) => (
                <tr key={user.id}>
                  <td className="p-3 text-center font-medium text-gray-500">{index + 1}</td>
                  <td className="p-3 font-semibold text-black">{user.nama}</td>
                  <td className="p-3 text-gray-700">{user.email}</td>
                  <td className="p-3 text-center">
                    {user.id !== idSaya ? (
                      <select
                        aria-label={`Role ${user.nama}`}
                        value={user.role ?? ''}
                        onChange={(e) => handleRole(user.id, user.nama, e.target.value as Peran)}
                        className="border border-gray-300 rounded p-1 text-xs font-bold text-black bg-white"
                      >
                        {!user.role && <option value="" disabled>Belum ada</option>}
                        {SEMUA_PERAN.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    ) : (
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      user.role === 'ADMIN' 
                        ? 'bg-red-100 text-red-700' 
                        : user.role === 'OPERATOR' 
                        ? 'bg-amber-100 text-amber-700' 
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {user.role}
                    </span>
                    )}
                  </td>
                  <td className="p-3 text-center">
                    {user.id === idSaya ? (
                      <span className="text-xs text-gray-500">Akun Anda</span>
                    ) : (
                    <button 
                      onClick={() => handleDelete(user.id)} 
                      className="bg-rose-600 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-rose-700"
                    >
                      Hapus
                    </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="p-4 text-center text-gray-500">Belum ada data user.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL TAMBAH USER */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full space-y-4 shadow-xl">
            <h2 className="text-xl font-bold border-b pb-2 text-black">Tambah Akun User Baru</h2>
            <form action={async (formData) => {
              setIsSubmitting(true)
              try {
                const { error, info } = await createUser(formData)
                if (error) return alert(error)
                setIsAddOpen(false)
                loadData()
                if (info) alert(info)
              } catch (err: any) {
                alert(err.message)
              } finally {
                setIsSubmitting(false)
              }
            }} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Nama Lengkap</label>
                <input name="nama" placeholder="Contoh: Dr. Budi Santoso" required className="w-full border p-2 rounded text-black bg-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Email Login</label>
                <input name="email" type="email" placeholder="budi@kampus.ac.id" required className="w-full border p-2 rounded text-black bg-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Password</label>
                <input name="password" type="password" placeholder="Minimal 6 karakter" required className="w-full border p-2 rounded text-black bg-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600 block mb-1">Role / Hak Akses</label>
                <select name="role" className="w-full border p-2 rounded text-black bg-white">
                  <option value="DOSEN">DOSEN (hanya melihat)</option>
                  <option value="OPERATOR">OPERATOR (hanya melihat)</option>
                  <option value="ADMIN">ADMIN (bisa mengubah semua)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setIsAddOpen(false)} className="bg-gray-300 text-black px-4 py-2 rounded text-sm font-semibold">Batal</button>
                <button type="submit" disabled={isSubmitting} className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-semibold hover:bg-blue-700">
                  {isSubmitting ? 'Memproses...' : 'Buat Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}