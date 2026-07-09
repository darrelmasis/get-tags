export const CARDS_PER_PAGE = 15

export function chunkIntoPages(flat) {
  const cleaned = flat.filter((n) => n && String(n).trim())
  const chunked = []
  for (let i = 0; i < cleaned.length; i += CARDS_PER_PAGE) {
    chunked.push(cleaned.slice(i, i + CARDS_PER_PAGE))
  }
  return chunked.length ? chunked : [[]]
}

export function flattenPages(pages) {
  return pages.flat()
}

export function countFilled(pages) {
  return pages.flat().filter((n) => n && String(n).trim()).length
}

export function absToPos(absIndex) {
  return {
    page: Math.floor(absIndex / CARDS_PER_PAGE),
    card: absIndex % CARDS_PER_PAGE,
  }
}

export function setCard(pages, absIndex, value) {
  const { page, card } = absToPos(absIndex)
  const next = pages.map((p) => [...p])
  while (next.length <= page) next.push([])
  const target = next[page]
  while (target.length <= card) target.push('')
  target[card] = value && String(value).trim() ? String(value).trim().toUpperCase() : ''
  return next
}

export function addToFirstEmpty(pages, name) {
  const value = name && String(name).trim()
  if (!value) return pages
  const flat = flattenPages(pages)
  let target = flat.findIndex((n) => !(n && String(n).trim()))
  if (target === -1) target = flat.length
  return setCard(pages, target, value)
}

export function importIntoPages(pages, newNames) {
  const flat = flattenPages(pages).filter((n) => n && String(n).trim())
  const merged = [...flat, ...newNames.map((n) => String(n).toUpperCase())]
  return chunkIntoPages(merged)
}

export function addPage(pages) {
  return [...pages, []]
}

export function removeLastPage(pages) {
  return pages.length <= 1 ? pages : pages.slice(0, -1)
}

export function clearPages() {
  return [[]]
}
