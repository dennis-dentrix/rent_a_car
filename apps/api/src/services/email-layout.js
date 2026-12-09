import { brand } from '@fika/shared'

// Every email looks the same: the logo, one card, a small footer. Mail programs ignore stylesheets and drop
// inline SVG, so this is tables, inline styles, and the site's own icon as the logo.

const { page, card, ink, text, muted, tint } = brand.email
const FONT = "font-family:'Hanken Grotesk',-apple-system,'Segoe UI',Roboto,Arial,sans-serif"

export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  )

// The helpers below take HTML: escape anything a person typed before passing it in.
export const paragraph = (content) =>
  `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${text}">${content}</p>`

export const smallPrint = (content) =>
  `<p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:${muted}">${content}</p>`

export const link = (href, label) => `<a href="${href}" style="color:${brand.accent}">${label}</a>`

export const button = (href, label) =>
  `<p style="margin:8px 0 0"><a href="${href}" style="display:inline-block;padding:12px 20px;border-radius:8px;` +
  `background:${brand.primary};color:${card};font-size:15px;font-weight:600;text-decoration:none">${label}</a></p>`

export const codeBox = (code) =>
  `<p style="margin:0;padding:16px;border-radius:8px;background:${tint};color:${brand.navy};` +
  `font-size:30px;font-weight:700;letter-spacing:6px;text-align:center">${code}</p>`

// Without the site's address there is no image to point at; the name beside it still says who is writing.
const logo = (site) =>
  (site
    ? `<img src="${site}/icon" width="32" height="32" alt="" style="vertical-align:middle;margin-right:8px">`
    : '') +
  `<span style="vertical-align:middle;font-size:20px;font-weight:700;color:${ink}">${brand.name}</span>`

const row = (style, content) => `<tr><td style="${style}">${content}</td></tr>`

/** A whole email from its heading and blocks. `site` is the address the logo is loaded from. */
export function emailPage({ site, heading, blocks }) {
  const title = `<h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:${ink}">${heading}</h1>`
  const rows = [
    row('padding:0 4px 16px', logo(site)),
    row(`padding:28px;border-radius:12px;background:${card}`, `${title}${blocks.join('')}`),
    row(
      `padding:16px 4px 0;font-size:12px;line-height:1.6;color:${muted}`,
      `${brand.name}, by ${brand.legalName}<br>${brand.domain}`,
    ),
  ]
  return (
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${page};${FONT}">\n` +
    `<tr><td align="center" style="padding:24px 12px">\n` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;text-align:left">\n` +
    `${rows.join('\n')}\n</table>\n</td></tr>\n</table>\n`
  )
}
