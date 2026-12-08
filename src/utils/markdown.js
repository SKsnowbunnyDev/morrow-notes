import { createElement } from 'react'

function InlineMarkdown({ text }) {
  const tokens = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g)
  return tokens.map((token, index) => {
    if (token.startsWith('`') && token.endsWith('`')) {
      return createElement('code', { key: index }, token.slice(1, -1))
    }
    if (token.startsWith('**') && token.endsWith('**')) {
      return createElement('strong', { key: index }, token.slice(2, -2))
    }
    if (token.startsWith('*') && token.endsWith('*')) {
      return createElement('em', { key: index }, token.slice(1, -1))
    }
    const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (link) {
      const safeUrl = /^(https?:|mailto:)/i.test(link[2])
      return safeUrl
        ? createElement('a', { key: index, href: link[2], target: '_blank', rel: 'noreferrer' }, link[1])
        : createElement('span', { key: index }, link[1])
    }
    return token
  })
}

export function renderMarkdown(content) {
  const lines = content.split('\n')
  const rendered = []
  let listItems = []
  let listType = null
  let codeLines = []
  let inCode = false
  let tableRows = []
  let inTable = false

  const flushList = () => {
    if (!listItems.length) return
    const Tag = listType === 'ol' ? 'ol' : 'ul'
    rendered.push(createElement(Tag, { key: `list-${rendered.length}` }, listItems))
    listItems = []
    listType = null
  }

  const flushTable = () => {
    if (!tableRows.length) return
    const header = tableRows[0]
    const body = tableRows.slice(2)
    rendered.push(
      createElement(
        'table',
        { key: `table-${rendered.length}`, className: 'md-table' },
        createElement('thead', null, createElement('tr', null, header.map((cell, i) => createElement('th', { key: i }, createElement(InlineMarkdown, { text: cell.trim() }))))),
        createElement(
          'tbody',
          null,
          body.map((row, ri) =>
            createElement(
              'tr',
              { key: ri },
              row.map((cell, ci) => createElement('td', { key: ci }, createElement(InlineMarkdown, { text: cell.trim() }))),
            ),
          ),
        ),
      ),
    )
    tableRows = []
    inTable = false
  }

  lines.forEach((line, index) => {
    if (line.trim().startsWith('```')) {
      flushList()
      flushTable()
      if (inCode) {
        rendered.push(createElement('pre', { key: `code-${index}` }, createElement('code', null, codeLines.join('\n'))))
        codeLines = []
      }
      inCode = !inCode
      return
    }
    if (inCode) {
      codeLines.push(line)
      return
    }

    const tableMatch = line.match(/^\|(.+)\|$/)
    if (tableMatch) {
      flushList()
      const cells = tableMatch[1].split('|')
      if (!inTable) inTable = true
      tableRows.push(cells)
      return
    }
    if (inTable) flushTable()

    const ordered = line.match(/^\s*(\d+)\.\s+(.*)$/)
    if (ordered) {
      if (listType && listType !== 'ol') flushList()
      listType = 'ol'
      listItems.push(createElement('li', { key: index }, createElement(InlineMarkdown, { text: ordered[2] })))
      return
    }

    const bullet = line.match(/^\s*[-*]\s+(.*)$/)
    if (bullet) {
      if (listType && listType !== 'ul') flushList()
      listType = 'ul'
      const task = bullet[1].match(/^\[([ xX])\]\s+(.*)$/)
      listItems.push(
        createElement(
          'li',
          { className: task ? 'preview-task' : '', key: index },
          task &&
            createElement(
              'span',
              { className: task[1].toLowerCase() === 'x' ? 'preview-check is-checked' : 'preview-check' },
              task[1].toLowerCase() === 'x' ? '✓' : null,
            ),
          createElement(InlineMarkdown, { text: task ? task[2] : bullet[1] }),
        ),
      )
      return
    }

    flushList()
    if (!line.trim()) return
    if (/^---+$/.test(line.trim()) || /^\*\*\*+$/.test(line.trim())) {
      rendered.push(createElement('hr', { key: index }))
      return
    }
    if (/^###\s/.test(line)) rendered.push(createElement('h3', { key: index }, createElement(InlineMarkdown, { text: line.replace(/^###\s+/, '') })))
    else if (/^##\s/.test(line)) rendered.push(createElement('h2', { key: index }, createElement(InlineMarkdown, { text: line.replace(/^##\s+/, '') })))
    else if (/^#\s/.test(line)) rendered.push(createElement('h1', { key: index }, createElement(InlineMarkdown, { text: line.replace(/^#\s+/, '') })))
    else if (/^>\s?/.test(line)) rendered.push(createElement('blockquote', { key: index }, createElement(InlineMarkdown, { text: line.replace(/^>\s?/, '') })))
    else rendered.push(createElement('p', { key: index }, createElement(InlineMarkdown, { text: line })))
  })

  flushList()
  flushTable()
  if (inCode) rendered.push(createElement('pre', { key: 'code-end' }, createElement('code', null, codeLines.join('\n'))))

  return createElement('div', { className: 'markdown-body' }, rendered)
}
