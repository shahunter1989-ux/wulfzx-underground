const origin = 'https://wzxu.pro'
const pages = {
  '': ['WZXU Link Hub | Wulfzx.Underground', 'Find WZXU apps, games, Fallout 76 guides, music, creator profiles and the official Wulfzx.Underground website.', 'hub'],
  main: ['WZXU | Websites, Apps, Games and AI Art', 'Explore websites, useful apps, original games and digital artwork by Wulfzx.Underground. Find a project or get in touch about your own.'],
  'main/what-i-do': ['Projects and Services | WZXU', 'Browse WZXU games, business apps, website demos and creative tools. Explore custom websites, link hubs and AI art services.', 'work'],
  'main/contact': ['Contact Wulfzx.Underground | WZXU', 'Ask about a website, app or artwork, propose a collaboration or share feedback about a WZXU game or guide.'],
  'main/gallery': ['Creative Gallery | WZXU', 'Explore WZXU game art, gameplay screenshots and website designs. View each image up close and open the project behind it.'],
  'main/community-agreement': ['Community Agreement | WZXU', 'Read the Wulfzx.Underground community agreement and guidelines for using WZXU websites and resources.'],
  'main/wasteland-companion-guide': ['Fallout 76 Wasteland Companion Guide | WZXU', 'Explore the WZXU Fallout 76 companion guide for builds, resources and survival tips in Appalachia.', 'guide'],
  games: ['WZXU Arcade | Wulfzx.Underground', 'Play Wasteland Dead Run, Duck Duck Bros., Starfighter and more browser games from WZXU.', 'games'],
  office: ['WZXU Office | Documents and File Viewer', 'Open files, create editable documents and download Word templates in your browser with WZXU Office.'],
  privacy: ['Privacy Policy for WZXU QR Code Maker | WZXU', 'Read how WZXU QR Code Maker handles your information when you create QR codes.'],
  'privacy/wzxu-seller-inventory': ['Privacy Policy for WZXU Seller Inventory | WZXU', 'Privacy Policy for WZXU Seller Inventory, an offline-first inventory application for independent sellers.'],
}
const aliases = { arcade: 'games', 'main/arcade': 'games' }
const redirects = ['admin', 'main/owner', 'main/painter-of-dreams']
export const routes = [...Object.keys(pages), ...Object.keys(aliases), ...redirects]
const url = route => origin + '/' + (route ? route + '/' : '')
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

export function pageHtml(html, route) {
  if (redirects.includes(route)) return html.replace('</head>', '<meta name="robots" content="noindex">\n  </head>')
  const key = Object.hasOwn(aliases, route) ? aliases[route] : route
  if (!Object.hasOwn(pages, key)) return html
  const [title, description, art = 'main'] = pages[key]
  const image = origin + '/assets/social/' + art + '.jpg'
  const tags = {
    description, 'og:type': 'website', 'og:site_name': 'Wulfzx.Underground',
    'og:title': title, 'og:description': description, 'og:url': url(key),
    'og:image': image, 'og:image:width': '1200', 'og:image:height': '630',
    'twitter:card': 'summary_large_image', 'twitter:title': title,
    'twitter:description': description, 'twitter:image': image,
  }
  const metadata = Object.entries(tags).map(([name, value]) =>
    `<meta ${name.startsWith('og:') ? 'property' : 'name'}="${name}" content="${escape(value)}">`).join('\n    ')
  return html.replace(/<meta\s+name="description"[^>]*>/, () => metadata)
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(title)}</title>\n    <link rel="canonical" href="${url(key)}">`)
}

const standalone = ['creator-studio', 'card-skin-studio', 'network-interface', 'resident-registration', 'gta-vi-boarding-pass', 'play', 'games/duck-duck-bros']
export const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...Object.keys(pages), ...standalone].map(key => `  <url><loc>${url(key)}</loc></url>`).join('\n')}
</urlset>
`
export const robots = `User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`
