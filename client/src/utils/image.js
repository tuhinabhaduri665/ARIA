// Shrinks an image before upload and makes a small preview that fits in localStorage
const draw = (bitmap, max) => {
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas
}

export const prepareImage = async (file) => {
  const bitmap = await createImageBitmap(file)
  const blob = await new Promise((done) => draw(bitmap, 1280).toBlob(done, 'image/jpeg', 0.85))
  return {
    upload: new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }),
    thumbnail: draw(bitmap, 240).toDataURL('image/jpeg', 0.7),
  }
}
