// Convertit le texte riche Lexical (Payload) en HTML simple et sûr.
type Noeud = { type: string; text?: string; format?: number | string; tag?: string; listType?: string; children?: Noeud[]; fields?: { url?: string; newTab?: boolean } }

const echapper = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function texte(n: Noeud): string {
  let t = echapper(n.text ?? '')
  const f = typeof n.format === 'number' ? n.format : 0
  if (f & 1) t = `<strong>${t}</strong>`
  if (f & 2) t = `<em>${t}</em>`
  if (f & 8) t = `<u>${t}</u>`
  if (f & 16) t = `<code>${t}</code>`
  return t
}

function rendre(n: Noeud): string {
  const enfants = () => (n.children ?? []).map(rendre).join('')
  switch (n.type) {
    case 'root': return enfants()
    case 'text': return texte(n)
    case 'linebreak': return '<br>'
    case 'paragraph': return `<p>${enfants()}</p>`
    case 'heading': { const tag = /^h[2-6]$/.test(n.tag ?? '') ? n.tag : 'h2'; return `<${tag}>${enfants()}</${tag}>` }
    case 'quote': return `<blockquote>${enfants()}</blockquote>`
    case 'list': { const tag = n.listType === 'number' ? 'ol' : 'ul'; return `<${tag}>${enfants()}</${tag}>` }
    case 'listitem': return `<li>${enfants()}</li>`
    case 'link':
    case 'autolink': {
      const url = n.fields?.url ?? '#'
      const sur = /^(https?:|mailto:|tel:|\/|#)/.test(url) ? url : '#'
      return `<a href="${echapper(sur)}"${n.fields?.newTab ? ' target="_blank" rel="noopener"' : ''}>${enfants()}</a>`
    }
    default: return enfants()
  }
}

export const lexicalVersHtml = (contenu: unknown) => (contenu && typeof contenu === 'object' && 'root' in contenu ? rendre((contenu as { root: Noeud }).root) : '')
