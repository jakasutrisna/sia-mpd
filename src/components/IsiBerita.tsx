import { Fragment, type ReactNode } from 'react'
import { pathGambarSah, urlGambar } from '@/src/utils/berita'
import { bacaIsi, tautanAman, GAYA_ISI, type NodeIsi } from '@/src/utils/isiBerita'

function tampilkanTeks(node: NodeIsi): ReactNode {
  return (node.marks ?? []).reduce<ReactNode>((isi, mark) => {
    switch (mark.type) {
      case 'bold': return <strong>{isi}</strong>
      case 'italic': return <em>{isi}</em>
      case 'underline': return <u>{isi}</u>
      case 'strike': return <s>{isi}</s>
      case 'link':
        return tautanAman(mark.attrs?.href) ? (
          <a href={mark.attrs.href} target="_blank" rel="noopener noreferrer">{isi}</a>
        ) : isi
      default: return isi
    }
  }, node.text)
}

// Hanya jenis node yang dikenal yang ditampilkan dengan format; sisanya tampil sebagai teks.
function tampilkan(node: NodeIsi): ReactNode {
  const anak = node.content?.map((n, i) => <Fragment key={i}>{tampilkan(n)}</Fragment>)
  switch (node.type) {
    case 'text': return tampilkanTeks(node)
    case 'hardBreak': return <br />
    case 'paragraph': return <p>{anak?.length ? anak : <br />}</p>
    case 'heading': return node.attrs?.level === 3 ? <h3>{anak}</h3> : <h2>{anak}</h2>
    case 'bulletList': return <ul>{anak}</ul>
    case 'orderedList': return <ol start={Number(node.attrs?.start) || 1}>{anak}</ol>
    case 'listItem': return <li>{anak}</li>
    case 'blockquote': return <blockquote>{anak}</blockquote>
    case 'foto': {
      const { path, keterangan } = node.attrs ?? {}
      if (!pathGambarSah(path)) return null
      const teks = typeof keterangan === 'string' ? keterangan.trim() : ''
      return (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={urlGambar(path)} alt={teks} loading="lazy" className="max-w-full rounded-xl bg-slate-100" />
          {teks && <figcaption className="mt-2 text-sm text-slate-600">{teks}</figcaption>}
        </figure>
      )
    }
    default: return anak
  }
}

export default function IsiBerita({ isi, className = '' }: { isi: string; className?: string }) {
  return <div className={`${GAYA_ISI} ${className}`}>{tampilkan(bacaIsi(isi))}</div>
}
