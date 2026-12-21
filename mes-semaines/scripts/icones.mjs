// Génère favicon.svg et les icônes PNG de l'appli (écran d'accueil iPhone et Android).
// Usage : npm run icons   (utilise Playwright / Chromium déjà installé sur la machine)
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')

function svg({ padding = 0, radius = 0 } = {}) {
  const size = 512
  const inner = size - padding * 2
  const bars = [0.42, 0.5, 0.58, 0.66, 0.76, 0.9]
  const colW = inner / 7
  const barW = colW * 0.56
  const base = padding + inner * 0.76
  const maxH = inner * 0.56
  const rects = bars
    .map((h, i) => {
      const x = padding + colW * i + (colW - barW) / 2
      const hh = maxH * h
      return `<rect x="${x.toFixed(1)}" y="${(base - hh).toFixed(1)}" width="${barW.toFixed(1)}" height="${hh.toFixed(1)}" rx="${(barW / 2).toFixed(1)}" fill="#ff7a2f"/>`
    })
    .join('')
  const dotX = padding + colW * 6 + colW / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#0b0b0c"/>${rects}<circle cx="${dotX.toFixed(1)}" cy="${(base - barW / 2).toFixed(1)}" r="${(barW / 2).toFixed(1)}" fill="#6f6e69"/></svg>`
}

writeFileSync('public/favicon.svg', svg({ padding: 40, radius: 112 }))

const browser = await chromium.launch()
const page = await browser.newPage()
async function png(file, size, markup) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{width:${size}px;height:${size}px;display:block}</style>${markup}`)
  await page.screenshot({ path: `public/${file}`, omitBackground: true })
}
await png('icon-192.png', 192, svg({ padding: 56 }))
await png('icon-512.png', 512, svg({ padding: 56 }))
await png('icon-maskable-512.png', 512, svg({ padding: 104 }))
await png('apple-touch-icon.png', 180, svg({ padding: 56 }))
await browser.close()
console.log('Icônes générées dans public/')
