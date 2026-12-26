"use client"

import { useEffect, useRef, useState } from 'react'
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Foto } from '@/src/components/fotoBerita'
import { buatPathGambar, gambarSah, SYARAT_GAMBAR, urlGambar } from '@/src/utils/berita'
import { bacaIsi, tautanAman, GAYA_ISI } from '@/src/utils/isiBerita'

function Tombol({
  label,
  aktif,
  disabled,
  onClick,
  children,
}: {
  label: string
  aktif?: boolean
  disabled?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={aktif}
      disabled={disabled}
      // Jaga pilihan teks di editor saat tombol diklik
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="min-h-9 min-w-9 rounded px-2 text-sm text-gray-800 hover:bg-gray-200 disabled:opacity-40 aria-pressed:bg-blue-100 aria-pressed:text-blue-800"
    >
      {children}
    </button>
  )
}

function Toolbar({ editor, onPilihFoto }: { editor: Editor; onPilihFoto: (files: File[]) => void }) {
  const inputFoto = useRef<HTMLInputElement>(null)
  const [alamat, setAlamat] = useState<string | null>(null)
  const [salah, setSalah] = useState(false)
  const s = useEditorState({
    editor,
    selector: ({ editor }) => ({
      tebal: editor.isActive('bold'),
      miring: editor.isActive('italic'),
      garisBawah: editor.isActive('underline'),
      coret: editor.isActive('strike'),
      judul: editor.isActive('heading', { level: 2 }),
      subjudul: editor.isActive('heading', { level: 3 }),
      poin: editor.isActive('bulletList'),
      nomor: editor.isActive('orderedList'),
      kutipan: editor.isActive('blockquote'),
      tautan: editor.isActive('link'),
      tanpaPilihan: editor.state.selection.empty,
      bisaUrung: editor.can().undo(),
      bisaUlang: editor.can().redo(),
    }),
  })
  const perintah = () => editor.chain().focus()

  const terapkanTautan = () => {
    const isi = (alamat ?? '').trim()
    const href = /^[a-z][a-z0-9+.-]*:/i.test(isi) ? isi : `https://${isi}`
    if (!isi || !tautanAman(href)) return setSalah(true)
    // Tanpa teks yang dipilih, alamatnya sendiri yang disisipkan sebagai tautan
    if (s.tanpaPilihan && !s.tautan) {
      perintah().insertContent({ type: 'text', text: isi, marks: [{ type: 'link', attrs: { href } }] }).run()
    } else {
      perintah().extendMarkRange('link').setLink({ href }).run()
    }
    setAlamat(null)
  }

  const bukaTautan = () => {
    setSalah(false)
    setAlamat(alamat === null ? (editor.getAttributes('link').href ?? '') : null)
  }

  return (
    <div className="border-b border-gray-300 bg-gray-50">
      <div role="toolbar" aria-label="Format isi berita" className="flex flex-wrap gap-1 p-1">
        <Tombol label="Tebal" aktif={s.tebal} onClick={() => perintah().toggleBold().run()}><b>B</b></Tombol>
        <Tombol label="Miring" aktif={s.miring} onClick={() => perintah().toggleItalic().run()}><i>I</i></Tombol>
        <Tombol label="Garis bawah" aktif={s.garisBawah} onClick={() => perintah().toggleUnderline().run()}><u>U</u></Tombol>
        <Tombol label="Coret" aktif={s.coret} onClick={() => perintah().toggleStrike().run()}><s>S</s></Tombol>
        <Tombol label="Judul bagian" aktif={s.judul} onClick={() => perintah().toggleHeading({ level: 2 }).run()}>Judul</Tombol>
        <Tombol label="Subjudul" aktif={s.subjudul} onClick={() => perintah().toggleHeading({ level: 3 }).run()}>Subjudul</Tombol>
        <Tombol label="Daftar poin" aktif={s.poin} onClick={() => perintah().toggleBulletList().run()}>• Poin</Tombol>
        <Tombol label="Daftar bernomor" aktif={s.nomor} onClick={() => perintah().toggleOrderedList().run()}>1. Nomor</Tombol>
        <Tombol label="Kutipan" aktif={s.kutipan} onClick={() => perintah().toggleBlockquote().run()}>Kutipan</Tombol>
        <Tombol label="Tautan" aktif={s.tautan} onClick={bukaTautan}>Tautan</Tombol>
        <Tombol label="Sisipkan foto" onClick={() => inputFoto.current?.click()}>Foto</Tombol>
        <input
          ref={inputFoto}
          type="file"
          multiple
          hidden
          aria-label="Pilih foto untuk isi berita"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            onPilihFoto(Array.from(e.target.files ?? []))
            e.target.value = '' // supaya file yang sama bisa dipilih lagi
          }}
        />
        <Tombol label="Urungkan" disabled={!s.bisaUrung} onClick={() => perintah().undo().run()}>↶</Tombol>
        <Tombol label="Ulangi" disabled={!s.bisaUlang} onClick={() => perintah().redo().run()}>↷</Tombol>
      </div>

      {alamat !== null && (
        <div className="flex flex-wrap items-center gap-2 border-t border-gray-300 p-2">
          <input
            aria-label="Alamat tautan"
            placeholder="https://..."
            autoFocus
            value={alamat}
            onChange={(e) => setAlamat(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setAlamat(null)
              if (e.key !== 'Enter') return
              e.preventDefault() // jangan sampai mengirim form berita
              terapkanTautan()
            }}
            className="min-w-0 flex-1 rounded border border-gray-300 bg-white p-2 text-sm text-black"
          />
          <Tombol label="Terapkan tautan" onClick={terapkanTautan}>Terapkan</Tombol>
          {s.tautan && (
            <Tombol
              label="Hapus tautan"
              onClick={() => {
                perintah().extendMarkRange('link').unsetLink().run()
                setAlamat(null)
              }}
            >
              Hapus tautan
            </Tombol>
          )}
          {salah && <p role="alert" className="w-full text-xs text-rose-700">Isi alamat web atau mailto: yang benar.</p>}
        </div>
      )}
    </div>
  )
}

export default function EditorBerita({
  isiAwal,
  onChange,
  onFoto,
  onError,
  labelledBy,
}: {
  isiAwal: string
  onChange: (isi: string) => void
  onFoto: (path: string, file: File) => void // foto baru; diunggah oleh form saat berita disimpan
  onError: (pesan: string) => void
  labelledBy: string
}) {
  // Alamat sementara foto yang belum diunggah
  const [pratinjau] = useState(() => new Map<string, string>())
  useEffect(() => () => pratinjau.forEach((url) => URL.revokeObjectURL(url)), [pratinjau])

  const sisipkanFoto = (editor: Editor, files: File[], posisi = editor.state.selection.to) => {
    const sah = files.filter(gambarSah)
    const foto = sah.map((file) => {
      const path = buatPathGambar(file)
      pratinjau.set(path, URL.createObjectURL(file))
      onFoto(path, file)
      return { type: 'foto', attrs: { path } }
    })
    if (foto.length) editor.chain().focus().insertContentAt(posisi, foto).run()
    if (sah.length < files.length) onError(SYARAT_GAMBAR)
  }

  const editor = useEditor({
    immediatelyRender: false, // halaman ini dirender dulu di server
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        horizontalRule: false,
        link: {
          openOnClick: false,
          defaultProtocol: 'https',
          isAllowedUri: (url, { defaultValidate }) => defaultValidate(url) && tautanAman(url),
        },
      }),
      Foto.configure({ urlFoto: (path) => pratinjau.get(path) ?? urlGambar(path) }),
    ],
    content: bacaIsi(isiAwal),
    onPaste: (event) => {
      const files = Array.from(event.clipboardData?.files ?? [])
      // Salinan dari Word juga membawa gambar tangkapan teksnya; di situ teksnya yang dipakai.
      if (!editor || !files.length || event.clipboardData?.types.includes('text/html')) return
      event.preventDefault()
      sisipkanFoto(editor, files)
    },
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-labelledby': labelledBy,
        class: `min-h-96 p-4 outline-none ${GAYA_ISI}`,
      },
    },
    onUpdate: ({ editor }) => onChange(JSON.stringify(editor.getJSON())),
  })

  return (
    <div className="overflow-hidden rounded border border-gray-300 bg-white text-black focus-within:outline-2 focus-within:outline-blue-600">
      {editor ? <Toolbar editor={editor} onPilihFoto={(files) => sisipkanFoto(editor, files)} /> : <div className="h-11 border-b border-gray-300 bg-gray-50" />}
      <EditorContent editor={editor} className="min-h-96" />
    </div>
  )
}
