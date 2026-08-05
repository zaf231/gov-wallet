const MAX_EDGE = 720
const JPEG_QUALITY = 0.82
const MAX_BYTES = 900_000

export async function compressImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('NOT_IMAGE')
  }

  const bitmap = await loadBitmap(file)
  const { width, height } = fitInside(bitmap.width, bitmap.height, MAX_EDGE)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('CANVAS')

  ctx.drawImage(bitmap, 0, 0, width, height)
  if ('close' in bitmap && typeof bitmap.close === 'function') {
    bitmap.close()
  }

  let quality = JPEG_QUALITY
  let dataUrl = canvas.toDataURL('image/jpeg', quality)

  while (dataUrl.length > MAX_BYTES && quality > 0.45) {
    quality -= 0.08
    dataUrl = canvas.toDataURL('image/jpeg', quality)
  }

  if (dataUrl.length > MAX_BYTES) {
    throw new Error('TOO_LARGE')
  }

  return dataUrl
}

function fitInside(w: number, h: number, maxEdge: number) {
  if (w <= maxEdge && h <= maxEdge) return { width: w, height: h }
  const ratio = Math.min(maxEdge / w, maxEdge / h)
  return {
    width: Math.round(w * ratio),
    height: Math.round(h * ratio),
  }
}

async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(file, { imageOrientation: 'from-image' })
  }

  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('LOAD'))
      el.src = url
    })
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}
