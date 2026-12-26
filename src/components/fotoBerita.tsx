"use client"

import { Node } from '@tiptap/core'
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from '@tiptap/react'
import { pathGambarSah } from '@/src/utils/berita'

function TampilanFoto({ node, selected, updateAttributes, deleteNode, extension }: NodeViewProps) {
  return (
    <NodeViewWrapper as="figure" contentEditable={false}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={extension.options.urlFoto(node.attrs.path)}
        alt={node.attrs.keterangan}
        className={`max-h-96 max-w-full rounded-xl bg-slate-100 ${selected ? 'outline-3 outline-blue-600' : ''}`}
      />
      <div className="mt-2 flex gap-2">
        <input
          aria-label="Keterangan foto"
          placeholder="Keterangan foto (opsional)"
          value={node.attrs.keterangan}
          maxLength={200}
          onChange={(e) => updateAttributes({ keterangan: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.preventDefault() // jangan sampai mengirim form berita
          }}
          className="min-w-0 flex-1 rounded border border-gray-300 bg-white px-2 py-1 text-sm text-black"
        />
        <button
          type="button"
          onClick={() => deleteNode()}
          className="rounded bg-gray-200 px-3 py-1 text-sm font-semibold text-black hover:bg-gray-300"
        >
          Hapus foto
        </button>
      </div>
    </NodeViewWrapper>
  )
}

// Foto di dalam isi berita. Yang disimpan hanya nama file di bucket, bukan alamat lengkap,
// sehingga gambar dari situs lain tidak bisa ikut masuk.
export const Foto = Node.create<{ urlFoto: (path: string) => string }>({
  name: 'foto',
  group: 'block',
  atom: true,

  addOptions() {
    return { urlFoto: () => '' }
  },

  addAttributes() {
    return {
      path: {
        default: '',
        parseHTML: (el) => el.getAttribute('data-foto'),
        renderHTML: ({ path }) => ({ 'data-foto': path }),
      },
      keterangan: {
        default: '',
        parseHTML: (el) => el.getAttribute('data-keterangan') ?? '',
        renderHTML: ({ keterangan }) => ({ 'data-keterangan': keterangan }),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'figure[data-foto]', getAttrs: (el) => pathGambarSah(el.getAttribute('data-foto')) && null }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['figure', HTMLAttributes]
  },

  addNodeView() {
    return ReactNodeViewRenderer(TampilanFoto)
  },
})
