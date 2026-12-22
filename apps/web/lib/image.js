import { fitWithin } from '@/lib/inspections'

/**
 * Draws a picture afresh in the browser, no larger than `longestSide`. The new file carries none of the original's
 * hidden details (where and when it was taken, the camera), is turned the right way up, and is far smaller than a
 * phone's. JPEG has no see-through parts, so those are drawn white; ask for PNG to keep them. Rejects when the file
 * cannot be read as a picture.
 */
export async function reencode(file, { longestSide, type = 'image/jpeg', quality = 0.85 }) {
  const picture = await createImageBitmap(file)
  const canvas = Object.assign(document.createElement('canvas'), fitWithin(picture, longestSide))
  const pen = canvas.getContext('2d')
  if (type === 'image/jpeg') {
    pen.fillStyle = 'white'
    pen.fillRect(0, 0, canvas.width, canvas.height)
  }
  pen.drawImage(picture, 0, 0, canvas.width, canvas.height)
  picture.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error())), type, quality),
  )
}
