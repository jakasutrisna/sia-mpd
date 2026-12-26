const SISI = 600

// Memotong foto menjadi persegi 600 x 600 dan mengubahnya ke JPG di browser, sehingga foto
// kamera HP yang besar tetap bisa dikirim dan data lokasi di dalam foto ikut terbuang.
export async function kecilkanFoto(file: File): Promise<Blob> {
  const gambar = await createImageBitmap(file)
  const sisi = Math.min(gambar.width, gambar.height)
  const kanvas = document.createElement('canvas')
  kanvas.width = kanvas.height = SISI
  const ctx = kanvas.getContext('2d')!
  ctx.fillStyle = '#ffffff' // latar untuk PNG transparan
  ctx.fillRect(0, 0, SISI, SISI)
  // Foto tegak dipotong lebih banyak dari bawah supaya wajah tidak ikut terpotong
  ctx.drawImage(gambar, (gambar.width - sisi) / 2, (gambar.height - sisi) / 4, sisi, sisi, 0, 0, SISI, SISI)
  gambar.close()
  return new Promise((selesai, gagal) =>
    kanvas.toBlob((blob) => (blob ? selesai(blob) : gagal(new Error('Foto gagal diproses.'))), 'image/jpeg', 0.85)
  )
}
