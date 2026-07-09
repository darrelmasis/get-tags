export const FONTS = [
  { name: 'Futura LT Condensed', family: "'Futura LT Condensed Bold', 'Barlow Condensed', sans-serif", google: null },
  { name: 'Barlow Condensed', family: "'Barlow Condensed', sans-serif", google: 'Barlow+Condensed:wght@700' },
  { name: 'Oswald', family: "'Oswald', sans-serif", google: 'Oswald:wght@700' },
  { name: 'Anton', family: "'Anton', sans-serif", google: 'Anton&display=swap' },
  { name: 'Montserrat', family: "'Montserrat', sans-serif", google: 'Montserrat:wght@700' },
  { name: 'Roboto Condensed', family: "'Roboto Condensed', sans-serif", google: 'Roboto+Condensed:wght@700' },
  { name: 'Raleway', family: "'Raleway', sans-serif", google: 'Raleway:wght@700' },
  { name: 'Lato', family: "'Lato', sans-serif", google: 'Lato:wght@700' },
  { name: 'Open Sans', family: "'Open Sans', sans-serif", google: 'Open+Sans:wght@700' },
  { name: 'Poppins', family: "'Poppins', sans-serif", google: 'Poppins:wght@700' },
]

export function loadGoogleFont(font) {
  if (!font.google) return
  const href = `https://fonts.googleapis.com/css2?${font.google.replace('&display=swap', '')}&display=swap`
  const safeId = font.name.replace(/\s+/g, '-').toLowerCase()
  const id = `gf-${safeId}`
  if (document.getElementById(id)) return
  const link = document.createElement('link')
  link.id = id
  link.rel = 'stylesheet'
  link.href = href
  document.head.appendChild(link)
}
