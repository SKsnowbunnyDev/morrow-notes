import { renderMarkdown } from '../utils/markdown'

export function MarkdownPreview({ content }) {
  return renderMarkdown(content || '')
}
