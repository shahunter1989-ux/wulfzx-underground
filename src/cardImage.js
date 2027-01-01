import variants from './cardImages.json'

// Original files remain available for full-resolution use outside card grids.
export function cardImage(src, sizes = '(max-width: 650px) 95vw, (max-width: 1000px) 48vw, 400px') {
  const images = variants[src]
  if (!images) return { src }
  return {
    src: images.at(-1)[0],
    srcSet: images.map(([url, width]) => `${url} ${width}w`).join(', '),
    sizes,
    decoding: 'async',
  }
}
