'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useBolehUbah } from '@/src/components/PeranProvider'
import { NamaProdi, SelectProdi, useProdi } from '@/src/components/ProdiProvider'
import type { Mahasiswa } from '@/src/utils/mahasiswa'
import {
  PILIHAN_JENIS,
  diketuaiMahasiswa,
  sebutanDosen,
  type HasilTridharma,
  type JenisTridharma,
  type Kegiatan,
  type TabelTridharma,
} from '@/src/utils/tridharma'

interface Dosen {
  id: string
  nama: string
}

type Simpan = (formData: FormData) => Promise<HasilTridharma>

const KELAS_ISIAN =
  'w-full border border-gray-300 p-2 rounded text-black bg-white placeholder:text-gray-400'
const KELAS_TAMBAH = 'text-sm font-semibold text-blue-600 hover:underline'
const KELAS_BUANG = 'shrink-0 px-3 rounded text-sm font-semibold text-rose-600 hover:bg-rose-50'

function Isian({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-bold mb-1 text-black">{label}</span>
      {children}
    </label>
  )
}

// Form yang sama dipakai untuk tambah dan edit
function FormKegiatan({
  kegiatan,
  tabel,
  labelJudul,
  listDosen,
  listMahasiswa,
  simpan,
  onSelesai,
  onBatal,
}: {
  kegiatan?: Kegiatan
  tabel: TabelTridharma
  labelJudul: string
  listDosen: Dosen[]
  listMahasiswa: Mahasiswa[]
  simpan: Simpan
  onSelesai: () => void
  onBatal?: () => void
}) {
  // kunci hanya penanda baris, supaya isian tidak tertukar saat satu baris dibuang.
  const [dosen, setDosen] = useState(() =>
    (kegiatan?.anggota ?? []).filter((a) => a.dosen_id).map((a) => ({ kunci: a.id, dosen_id: a.dosen_id! })),
  )
  const [mahasiswa, setMahasiswa] = useState(() =>
    (kegiatan?.anggota ?? [])
      .filter((a) => a.mahasiswa_id)
      .map((a) => ({ kunci: a.id, mahasiswa_id: a.mahasiswa_id! })),
  )
  const [jenisDipilih, setJenisDipilih] = useState<string>(kegiatan?.jenis ?? '')
  const [nomor, setNomor] = useState(0)
  const [sibuk, setSibuk] = useState(false)
  const [pesan, setPesan] = useState('')

  const kunciBaru = () => {
    setNomor(nomor + 1)
    return `baru-${nomor}`
  }

  const kirim = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const isi = new FormData(e.currentTarget)
    setSibuk(true)
    setPesan('')
    try {
      const { error } = await simpan(isi)
      if (!error) return onSelesai()
      setPesan(error)
    } catch {
      setPesan('Data gagal disimpan. Silakan coba lagi.')
    }
    setSibuk(false)
  }

  return (
    <form onSubmit={kirim} className="space-y-4">
      {kegiatan && <input type="hidden" name="id" value={kegiatan.id} />}
      <Isian label="Jenis">
        <select
          name="jenis"
          value={jenisDipilih}
          onChange={(e) => setJenisDipilih(e.target.value)}
          required
          className={KELAS_ISIAN}
        >
          <option value="" disabled>Pilih jenis</option>
          {PILIHAN_JENIS[tabel].map(({ jenis, label }) => (
            <option key={jenis} value={jenis}>{label}</option>
          ))}
        </select>
      </Isian>
      <Isian label="Program Studi">
        <SelectProdi awal={kegiatan?.prodi_id} className={KELAS_ISIAN} />
      </Isian>
      <Isian label={labelJudul}>
        <input name="judul" defaultValue={kegiatan?.judul} required className={KELAS_ISIAN} />
      </Isian>
      {diketuaiMahasiswa(tabel, jenisDipilih) && (
        <Isian label="Ketua (mahasiswa)">
          <select
            name="ketua_mahasiswa_id"
            defaultValue={kegiatan?.ketua_mahasiswa_id ?? ''}
            required
            className={KELAS_ISIAN}
          >
            <option value="" disabled>Pilih mahasiswa</option>
            {listMahasiswa.map((m) => (
              <option key={m.id} value={m.id}>{m.nama} ({m.nim})</option>
            ))}
          </select>
        </Isian>
      )}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_8rem] gap-4">
        <Isian label={sebutanDosen(jenisDipilih)}>
          <select name="dosen_id" defaultValue={kegiatan?.dosen_id ?? ''} required className={KELAS_ISIAN}>
            <option value="" disabled>Pilih dosen</option>
            {listDosen.map((d) => (
              <option key={d.id} value={d.id}>{d.nama}</option>
            ))}
          </select>
        </Isian>
        <Isian label="Tahun">
          <input
            name="tahun"
            type="number"
            defaultValue={kegiatan?.tahun ?? new Date().getFullYear()}
            required
            className={KELAS_ISIAN}
          />
        </Isian>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <fieldset className="space-y-2">
          <legend className="text-xs font-bold mb-1">Anggota dosen</legend>
          {dosen.map((baris, i) => (
            <div key={baris.kunci} className="flex gap-2">
              <select
                name="anggota_dosen"
                aria-label={`Anggota dosen ${i + 1}`}
                defaultValue={baris.dosen_id}
                className={KELAS_ISIAN}
              >
                <option value="">Pilih dosen</option>
                {listDosen.map((d) => (
                  <option key={d.id} value={d.id}>{d.nama}</option>
                ))}
              </select>
              <button
                type="button"
                aria-label={`Buang anggota dosen ${i + 1}`}
                onClick={() => setDosen(dosen.filter((d) => d.kunci !== baris.kunci))}
                className={KELAS_BUANG}
              >
                Buang
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setDosen([...dosen, { kunci: kunciBaru(), dosen_id: '' }])}
            className={KELAS_TAMBAH}
          >
            + Tambah dosen
          </button>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-xs font-bold mb-1">Anggota mahasiswa</legend>
          {mahasiswa.map((baris, i) => (
            <div key={baris.kunci} className="flex gap-2">
              <select
                name="anggota_mahasiswa"
                aria-label={`Anggota mahasiswa ${i + 1}`}
                defaultValue={baris.mahasiswa_id}
                className={KELAS_ISIAN}
              >
                <option value="">Pilih mahasiswa</option>
                {listMahasiswa.map((m) => (
                  <option key={m.id} value={m.id}>{m.nama} ({m.nim})</option>
                ))}
              </select>
              <button
                type="button"
                aria-label={`Buang anggota mahasiswa ${i + 1}`}
                onClick={() => setMahasiswa(mahasiswa.filter((m) => m.kunci !== baris.kunci))}
                className={KELAS_BUANG}
              >
                Buang
              </button>
            </div>
          ))}
          {listMahasiswa.length === 0 ? (
            <p className="text-sm text-gray-600">
              Belum ada data mahasiswa. Tambahkan dulu di{' '}
              <Link href="/admin/mahasiswa" className="text-blue-600 font-semibold hover:underline">
                Data Mahasiswa
              </Link>
              .
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setMahasiswa([...mahasiswa, { kunci: kunciBaru(), mahasiswa_id: '' }])}
              className={KELAS_TAMBAH}
            >
              + Tambah mahasiswa
            </button>
          )}
        </fieldset>
      </div>

      {pesan && <p role="alert" className="text-sm text-rose-600">{pesan}</p>}
      <div className="flex justify-end gap-2">
        {onBatal && (
          <button
            type="button"
            onClick={onBatal}
            className="px-4 py-2 bg-gray-200 text-black font-medium rounded text-sm hover:bg-gray-300"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          disabled={sibuk}
          className="px-4 py-2 bg-blue-600 text-white font-semibold rounded text-sm hover:bg-blue-700 disabled:bg-gray-400"
        >
          {sibuk ? 'Menyimpan...' : kegiatan ? 'Simpan Perubahan' : 'Simpan Data'}
        </button>
      </div>
    </form>
  )
}

export default function TridharmaClient({
  tabel,
  labelJudul,
  listKegiatan,
  listDosen,
  listMahasiswa,
  simpan,
}: {
  tabel: TabelTridharma
  labelJudul: string
  listKegiatan: Kegiatan[]
  listDosen: Dosen[]
  listMahasiswa: Mahasiswa[]
  simpan: Simpan
}) {
  const bolehUbah = useBolehUbah()
  const { aktif } = useProdi()
  const [editing, setEditing] = useState<Kegiatan | null>(null)
  // Diganti setelah tersimpan supaya form tambah kembali kosong.
  const [formKe, setFormKe] = useState(0)
  const [saring, setSaring] = useState<JenisTridharma | ''>('')
  const tampil = listKegiatan.filter(
    (k) => (!saring || k.jenis === saring) && (!aktif || k.prodi_id === aktif.id),
  )

  return (
    <>
      {bolehUbah && (
        <div className="bg-white p-6 shadow rounded-lg border border-gray-200">
          <FormKegiatan
            key={formKe}
            tabel={tabel}
            labelJudul={labelJudul}
            listDosen={listDosen}
            listMahasiswa={listMahasiswa}
            simpan={simpan}
            onSelesai={() => setFormKe(formKe + 1)}
          />
        </div>
      )}

      <select
        value={saring}
        onChange={(e) => setSaring(e.target.value as JenisTridharma | '')}
        aria-label="Tampilkan jenis"
        className={`${KELAS_ISIAN} max-w-xs`}
      >
        <option value="">Semua jenis</option>
        {PILIHAN_JENIS[tabel].map(({ jenis, label }) => (
          <option key={jenis} value={jenis}>{label}</option>
        ))}
      </select>

      <div className="bg-white shadow rounded-lg overflow-x-auto border border-gray-200">
        <table className="w-full border-collapse text-sm text-left">
          <thead className="bg-gray-100 border-b border-gray-200">
            <tr>
              <th className="p-3 font-bold">{labelJudul}</th>
              <th className="p-3 font-bold">Program Studi</th>
              <th className="p-3 font-bold">Jenis</th>
              <th className="p-3 font-bold">Ketua/Pembimbing</th>
              <th className="p-3 font-bold">Anggota</th>
              <th className="p-3 font-bold">Tahun</th>
              {bolehUbah && <th className="p-3 font-bold text-center">Aksi</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {tampil.length === 0 && (
              <tr>
                <td colSpan={bolehUbah ? 7 : 6} className="p-4 text-center text-gray-500">Belum ada data.</td>
              </tr>
            )}
            {tampil.map((item) => (
              <tr key={item.id} className="align-top hover:bg-gray-50">
                <td className="p-3 font-medium">{item.judul}</td>
                <td className="p-3"><NamaProdi id={item.prodi_id} /></td>
                <td className="p-3">{PILIHAN_JENIS[tabel].find((p) => p.jenis === item.jenis)?.label}</td>
                <td className="p-3">
                  {item.ketua_mahasiswa && (
                    <div className="mb-1">
                      {item.ketua_mahasiswa.nama}
                      <span className="text-gray-500"> (ketua, {item.ketua_mahasiswa.nim})</span>
                    </div>
                  )}
                  {item.ketua?.nama ?? '-'}
                  {item.jenis === 'MAHASISWA' && <span className="text-gray-500"> (pembimbing)</span>}
                </td>
                <td className="p-3">
                  {item.anggota.length === 0 ? (
                    <span className="text-gray-500">Belum ada</span>
                  ) : (
                    <ul className="space-y-1">
                      {item.anggota.map((a) => (
                        <li key={a.id}>
                          {a.dosen_id ? a.dosen?.nama : a.mahasiswa?.nama}
                          <span className="text-gray-500">
                            {a.dosen_id ? ' (dosen)' : ` (mahasiswa, ${a.mahasiswa?.nim})`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
                <td className="p-3">{item.tahun}</td>
                {bolehUbah && (
                  <td className="p-3 text-center">
                    <button
                      onClick={() => setEditing(item)}
                      className="bg-amber-500 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-amber-600"
                    >
                      Edit
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full max-h-full overflow-y-auto space-y-4 shadow-xl border border-gray-200">
            <h3 className="text-lg font-bold border-b pb-2">Edit {labelJudul.replace('Judul ', '')}</h3>
            <FormKegiatan
              kegiatan={editing}
              tabel={tabel}
              labelJudul={labelJudul}
              listDosen={listDosen}
              listMahasiswa={listMahasiswa}
              simpan={simpan}
              onSelesai={() => setEditing(null)}
              onBatal={() => setEditing(null)}
            />
          </div>
        </div>
      )}
    </>
  )
}
