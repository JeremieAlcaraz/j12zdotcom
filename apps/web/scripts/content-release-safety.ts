type AstNode = Record<string, unknown>

type SafetyPluginOptions = {
  path: string
}

const SAFE_INTRINSIC_ELEMENTS = new Set([
  'a',
  'blockquote',
  'br',
  'code',
  'details',
  'div',
  'em',
  'figcaption',
  'figure',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'hr',
  'img',
  'li',
  'mark',
  'ol',
  'p',
  'pre',
  'span',
  'strong',
  'sub',
  'summary',
  'sup',
  'table',
  'tbody',
  'td',
  'th',
  'thead',
  'tr',
  'ul',
])

const DANGEROUS_ELEMENTS = new Set([
  'base',
  'embed',
  'iframe',
  'link',
  'meta',
  'object',
  'script',
  'style',
])

const FORBIDDEN_ATTRIBUTES = new Set([
  'action',
  'dangerouslysetinnerhtml',
  'formaction',
  'srcdoc',
  'style',
])

const URL_ATTRIBUTES = new Set([
  'cite',
  'cover',
  'href',
  'image',
  'poster',
  'src',
  'srcset',
  'url',
])

const DANGEROUS_OBJECT_KEYS = new Set(['__html', '__proto__', 'constructor', 'prototype'])
const FRONTMATTER_URL_KEYS = new Set([
  'avatar',
  'canonicalurl',
  'cover',
  'heroimage',
  'href',
  'image',
  'logo',
  'ogimage',
  'poster',
  'src',
  'thumbnail',
  'url',
])
const HREF_SCHEMES = new Set(['http', 'https', 'mailto', 'tel'])
const RESOURCE_SCHEMES = new Set(['http', 'https'])
const ASCII_CONTROL_OR_SPACE_RE = /[\u0000-\u0020\u007f-\u009f]+/g

function nodeLocation(node: AstNode): string {
  const position = node.position as { start?: { line?: number; column?: number } } | undefined
  const line = position?.start?.line
  const column = position?.start?.column
  return line && column ? `:${line}:${column}` : ''
}

function fail(path: string, node: AstNode, message: string): never {
  throw new Error(`[content-release-safety] ${path}${nodeLocation(node)} ${message}`)
}

function decodeHtmlSchemeEntities(value: string): string {
  return value
    .replace(/&#(\d+);?/gi, (_, decimal: string) => String.fromCodePoint(Number(decimal)))
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&colon;?/gi, ':')
    .replace(/&tab;?/gi, '\t')
    .replace(/&newline;?/gi, '\n')
}

function decodeUrlForPolicy(value: string): string {
  let decoded = decodeHtmlSchemeEntities(value).trim()
  for (let pass = 0; pass < 2; pass += 1) {
    try {
      const next = decodeURIComponent(decoded)
      if (next === decoded) break
      decoded = next
    } catch {
      break
    }
  }
  return decoded
}

function urlScheme(value: string): string | null {
  const decoded = decodeUrlForPolicy(value)
  const colon = decoded.indexOf(':')
  if (colon < 0) return null
  const candidate = decoded.slice(0, colon).replace(ASCII_CONTROL_OR_SPACE_RE, '').toLowerCase()
  return /^[a-z][a-z0-9+.-]*$/.test(candidate) ? candidate : null
}

function assertSafeSingleUrl(value: string, attribute: string, path: string, node: AstNode): void {
  const decoded = decodeUrlForPolicy(value)
  if (decoded.startsWith('//')) fail(path, node, `${attribute} uses a protocol-relative URL`)

  const scheme = urlScheme(value)
  if (!scheme) return

  const allowed = ['href', 'url'].includes(attribute) ? HREF_SCHEMES : RESOURCE_SCHEMES
  if (!allowed.has(scheme)) {
    fail(path, node, `${attribute} uses forbidden URL scheme ${JSON.stringify(scheme)}`)
  }
}

function assertSafeUrl(value: string, attribute: string, path: string, node: AstNode): void {
  if (attribute === 'srcset') {
    for (const candidate of value.split(',')) {
      const url = candidate.trim().split(/\s+/, 1)[0]
      if (!url) fail(path, node, 'srcset contains an empty URL candidate')
      assertSafeSingleUrl(url, attribute, path, node)
    }
    return
  }
  assertSafeSingleUrl(value, attribute, path, node)
}

function propertyName(node: AstNode): string | null {
  if (node.type === 'Identifier' && typeof node.name === 'string') return node.name
  if (node.type === 'Literal' && typeof node.value === 'string') return node.value
  return null
}

function assertSafeExpressionAst(node: AstNode, path: string, urlAttribute?: string): void {
  if (urlAttribute && !['Program', 'ExpressionStatement', 'Literal', 'TemplateLiteral'].includes(String(node.type))) {
    fail(path, node, `${urlAttribute} must be a static string URL`)
  }

  switch (node.type) {
    case 'Program':
      for (const child of (node.body as AstNode[]) ?? []) assertSafeExpressionAst(child, path, urlAttribute)
      return
    case 'ExpressionStatement':
      assertSafeExpressionAst(node.expression as AstNode, path, urlAttribute)
      return
    case 'ArrayExpression':
      for (const child of (node.elements as Array<AstNode | null>) ?? []) {
        if (!child) fail(path, node, 'contains a sparse array expression')
        assertSafeExpressionAst(child, path)
      }
      return
    case 'ObjectExpression':
      for (const child of (node.properties as AstNode[]) ?? []) assertSafeExpressionAst(child, path)
      return
    case 'Property': {
      if (node.kind !== 'init' || node.method === true || node.computed === true || node.shorthand === true) {
        fail(path, node, 'contains an unsupported dynamic object property')
      }
      const key = propertyName(node.key as AstNode)
      if (!key) fail(path, node, 'contains an unsupported object property key')
      const normalizedKey = key.toLowerCase()
      if (DANGEROUS_OBJECT_KEYS.has(normalizedKey) || FORBIDDEN_ATTRIBUTES.has(normalizedKey)) {
        fail(path, node, `contains forbidden object key ${JSON.stringify(key)}`)
      }
      const value = node.value as AstNode
      assertSafeExpressionAst(value, path, URL_ATTRIBUTES.has(key.toLowerCase()) ? key.toLowerCase() : undefined)
      return
    }
    case 'Literal':
      if (node.regex || node.bigint) fail(path, node, 'contains an unsupported literal')
      if (urlAttribute) {
        if (typeof node.value !== 'string') fail(path, node, `${urlAttribute} must be a static string URL`)
        assertSafeUrl(node.value, urlAttribute, path, node)
      }
      return
    case 'TemplateLiteral':
      if (((node.expressions as AstNode[]) ?? []).length > 0) {
        fail(path, node, 'contains a dynamic template expression')
      }
      if (urlAttribute) {
        const value = ((node.quasis as Array<{ value?: { cooked?: string } }>) ?? [])
          .map(quasi => quasi.value?.cooked ?? '')
          .join('')
        assertSafeUrl(value, urlAttribute, path, node)
      }
      return
    case 'UnaryExpression':
      if (!['+', '-', '!'].includes(String(node.operator))) {
        fail(path, node, `contains unsupported unary operator ${JSON.stringify(node.operator)}`)
      }
      assertSafeExpressionAst(node.argument as AstNode, path)
      return
    default:
      fail(path, node, `contains executable MDX expression type ${String(node.type)}`)
  }
}

function expressionEstree(node: AstNode, path: string): AstNode {
  const data = node.data as { estree?: AstNode } | undefined
  if (!data?.estree) fail(path, node, 'contains an expression that cannot be validated')
  return data.estree
}

function assertSafeAttribute(attribute: AstNode, elementName: string, path: string): void {
  if (attribute.type === 'mdxJsxExpressionAttribute') {
    fail(path, attribute, `${elementName} uses a spread/expression attribute`)
  }
  if (attribute.type !== 'mdxJsxAttribute') {
    fail(path, attribute, `${elementName} uses unsupported attribute syntax`)
  }

  const name = String(attribute.name ?? '')
  const normalizedName = name.toLowerCase()
  if (!name) fail(path, attribute, `${elementName} has an unnamed attribute`)
  if (normalizedName.startsWith('on')) fail(path, attribute, `${elementName} uses event handler attribute ${name}`)
  if (FORBIDDEN_ATTRIBUTES.has(normalizedName)) {
    fail(path, attribute, `${elementName} uses forbidden attribute ${name}`)
  }

  const value = attribute.value
  if (typeof value === 'string' && URL_ATTRIBUTES.has(normalizedName)) {
    assertSafeUrl(value, normalizedName, path, attribute)
  } else if (value && typeof value === 'object') {
    const expression = value as AstNode
    if (expression.type !== 'mdxJsxAttributeValueExpression') {
      fail(path, expression, `${elementName}.${name} uses unsupported expression syntax`)
    }
    assertSafeExpressionAst(
      expressionEstree(expression, path),
      path,
      URL_ATTRIBUTES.has(normalizedName) ? normalizedName : undefined,
    )
  }
}

function assertSafeElement(node: AstNode, path: string): void {
  const name = String(node.name ?? '')
  if (!name) fail(path, node, 'contains an unnamed MDX element')

  if (name === name.toLowerCase()) {
    if (DANGEROUS_ELEMENTS.has(name)) fail(path, node, `uses forbidden HTML element <${name}>`)
    if (!SAFE_INTRINSIC_ELEMENTS.has(name)) fail(path, node, `uses unsupported HTML element <${name}>`)
  }

  const attributes = (node.attributes as AstNode[]) ?? []
  for (const attribute of attributes) assertSafeAttribute(attribute, `<${name}>`, path)

  if (name === 'a') {
    const target = attributes.find(attribute => String(attribute.name).toLowerCase() === 'target')
    const rel = attributes.find(attribute => String(attribute.name).toLowerCase() === 'rel')
    if (target?.value === '_blank') {
      const relTokens = typeof rel?.value === 'string' ? new Set(rel.value.toLowerCase().split(/\s+/)) : new Set<string>()
      if (!relTokens.has('noopener') || !relTokens.has('noreferrer')) {
        fail(path, node, '<a target="_blank"> must include rel="noopener noreferrer"')
      }
    }
  }
}

function walk(node: AstNode, path: string): void {
  switch (node.type) {
    case 'mdxjsEsm':
      fail(path, node, 'contains unsupported MDX ESM')
    case 'mdxFlowExpression':
    case 'mdxTextExpression':
      assertSafeExpressionAst(expressionEstree(node, path), path)
      break
    case 'mdxJsxFlowElement':
    case 'mdxJsxTextElement':
      assertSafeElement(node, path)
      break
    case 'html':
      fail(path, node, 'contains unsupported raw HTML')
    case 'link':
    case 'image':
    case 'definition':
      if (typeof node.url === 'string') assertSafeUrl(node.url, node.type === 'image' ? 'src' : 'href', path, node)
      break
  }

  for (const child of (node.children as AstNode[] | undefined) ?? []) walk(child, path)
}

function walkFrontmatter(value: unknown, path: string, key = ''): void {
  if (Array.isArray(value)) {
    for (const child of value) {
      if (FRONTMATTER_URL_KEYS.has(key) && typeof child === 'string') {
        assertSafeUrl(child, key === 'url' ? 'url' : 'src', path, {})
      } else {
        walkFrontmatter(child, path, key)
      }
    }
    return
  }
  if (!value || typeof value !== 'object') return

  for (const [childKey, child] of Object.entries(value as Record<string, unknown>)) {
    const normalizedKey = childKey.toLowerCase()
    if (DANGEROUS_OBJECT_KEYS.has(normalizedKey) || FORBIDDEN_ATTRIBUTES.has(normalizedKey)) {
      fail(path, {}, `frontmatter contains forbidden key ${JSON.stringify(childKey)}`)
    }
    if (FRONTMATTER_URL_KEYS.has(normalizedKey) && typeof child === 'string') {
      assertSafeUrl(child, normalizedKey === 'url' ? 'url' : 'src', path, {})
    } else {
      walkFrontmatter(child, path, normalizedKey)
    }
  }
}

export function assertSafeContentReleaseFrontmatter(data: Record<string, unknown>, path: string): void {
  walkFrontmatter(data, path)
}

export function contentReleaseSafetyPlugin(options: SafetyPluginOptions) {
  return () => (tree: AstNode) => walk(tree, options.path)
}
