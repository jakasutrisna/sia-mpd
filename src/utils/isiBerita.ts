import { pathGambarSah } from '@/src/utils/berita'

// Isi berita disimpan sebagai dokumen Tiptap (JSON), bukan HTML, sehingga tidak ada HTML dari
// database yang ikut dijalankan di halaman publik. Berita lama berupa teks biasa tetap terbaca.
export type NodeIsi = {
  type?: string
  text?: string
  attrs?: Record<string, unknown>
  marks?: { type: string; attrs?: Record<string, unknown> }[]
  content?: NodeIsi[]
}

// Dipakai di editor dan di halaman publik supaya tampilannya sama.
export const GAYA_ISI = [
  'space-y-5 leading-relaxed wrap-anywhere',
  '[&_h2]:text-2xl [&_h2]:font-bold [&_h2]:leading-snug [&_h3]:text-xl [&_h3]:font-bold [&_h3]:leading-snug',
  '[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_ul]:space-y-2 [&_ol]:space-y-2',
  '[&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-4 [&_blockquote]:text-slate-600',
  '[&_a]:text-blue-700 [&_a]:underline',
].join(' ')

export function tautanAman(href: unknown): href is string {
  return typeof href === 'string' && /^(https?:\/\/|mailto:)/i.test(href)
}

function barisTeks(baris: string): NodeIsi[] {
  // Tanda baca di ujung alamat tidak ikut menjadi tautan
  return baris
    .split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)\]])/g)
    .map((text, i): NodeIsi =>
      i % 2 ? { type: 'text', text, marks: [{ type: 'link', attrs: { href: text } }] } : { type: 'text', text }
    )
    .filter((node) => node.text)
}

function dariTeksBiasa(teks: string): NodeIsi {
  return {
    type: 'doc',
    content: teks.split(/\n\s*\n/).map((paragraf) => ({
      type: 'paragraph',
      content: paragraf
        .split('\n')
        .flatMap((baris, i) => (i ? [{ type: 'hardBreak' }, ...barisTeks(baris)] : barisTeks(baris))),
    })),
  }
}

export function bacaIsi(isi: string): NodeIsi {
  if (isi.startsWith('{')) {
    try {
      const dokumen = JSON.parse(isi)
      if (dokumen?.type === 'doc' && Array.isArray(dokumen.content)) return dokumen
    } catch {
      // Bukan dokumen editor, perlakukan sebagai teks biasa
    }
  }
  return dariTeksBiasa(isi)
}

function kumpulkanTeks(node: NodeIsi): string {
  if (node.type === 'text') return node.text ?? ''
  if (node.type === 'hardBreak') return ' '
  const teks = (node.content ?? []).map(kumpulkanTeks).join('')
  return node.type === 'paragraph' || node.type === 'heading' ? `${teks} ` : teks
}

// Isi berita tanpa format, untuk cuplikan dan pemeriksaan isi kosong.
export function teksIsi(isi: string) {
  return kumpulkanTeks(bacaIsi(isi)).replace(/\s+/g, ' ').trim()
}

// Nama file semua foto di dalam isi berita, tanpa duplikat.
export function fotoIsi(isi: string): string[] {
  const kumpulkan = (node: NodeIsi): unknown[] =>
    node.type === 'foto' ? [node.attrs?.path] : (node.content ?? []).flatMap(kumpulkan)
  return [...new Set(kumpulkan(bacaIsi(isi)).filter(pathGambarSah))]
}

export function isiKosong(isi: string) {
  return !teksIsi(isi) && fotoIsi(isi).length === 0
}
