/**
 * Remark plugin: transforms ==highlighted text== into <mark> HTML elements.
 */
import { visit } from 'unist-util-visit'
import type { Root, Text } from 'mdast'

const HIGHLIGHT_RE = /==([^=]+)==/g

export default function remarkHighlight() {
  return (tree: Root) => {
    visit(tree, 'text', (node: Text, index, parent) => {
      if (!parent || index === undefined) return
      if (!HIGHLIGHT_RE.test(node.value)) return

      HIGHLIGHT_RE.lastIndex = 0
      const children: import('mdast').PhrasingContent[] = []
      let lastIndex = 0
      let match: RegExpExecArray | null

      while ((match = HIGHLIGHT_RE.exec(node.value)) !== null) {
        if (match.index > lastIndex) {
          children.push({ type: 'text', value: node.value.slice(lastIndex, match.index) })
        }
        children.push({
          type: 'html',
          value: `<mark>${match[1]}</mark>`,
        } as import('mdast').HTML)
        lastIndex = HIGHLIGHT_RE.lastIndex
      }

      if (lastIndex < node.value.length) {
        children.push({ type: 'text', value: node.value.slice(lastIndex) })
      }

      parent.children.splice(index, 1, ...children)
    })
  }
}
