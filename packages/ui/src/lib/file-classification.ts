/**
 * File type classification for the link interceptor.
 *
 * Classifies file paths by extension to determine whether the app can show
 * an in-app preview overlay, and if so, which type of preview to use.
 * Used by useLinkInterceptor to decide between in-app preview vs. opening externally.
 */

/** Preview types that map to specific overlay components */
export type FilePreviewType = 'image' | 'code' | 'markdown' | 'json' | 'text' | 'pdf'

export interface FileClassification {
  /** The preview type, or null if no in-app preview is available */
  type: FilePreviewType | null
  /** Whether the file can be previewed in-app */
  canPreview: boolean
}

/**
 * Image formats — rendered in ImagePreviewOverlay via data URL.
 * Only includes formats Chromium can natively decode.
 * HEIC/HEIF and TIFF are excluded — Chromium has no codec for these,
 * so they fall through to system open (external app).
 */
const IMAGE_EXTENSIONS = new Set([
  'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'ico', 'avif',
])

/**
 * Code file extensions — rendered in CodePreviewOverlay with syntax highlighting.
 * Mirrors LANGUAGE_MAP from file-utils.ts but as a flat set for classification only.
 */
const CODE_EXTENSIONS = new Set([
  'ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs',
  'py', 'rb', 'rs', 'go', 'java', 'kt', 'swift',
  'c', 'cpp', 'h', 'hpp', 'cs',
  'css', 'scss', 'less',
  'html', 'htm', 'xml', 'svg',  // SVG is also code-viewable, but image takes priority
  'yaml', 'yml', 'toml',
  'sh', 'bash', 'zsh', 'fish',
  'sql', 'graphql',
  'dockerfile',
  'makefile',
  'r', 'lua', 'perl', 'php',
  'vue', 'svelte', 'astro', 'prisma',
])

/** Markdown files — rendered with the Markdown component */
const MARKDOWN_EXTENSIONS = new Set(['md', 'mdx'])

/** JSON files — rendered in JSONPreviewOverlay or code viewer */
const JSON_EXTENSIONS = new Set(['json', 'jsonc', 'json5'])

/** Plain text files — rendered as plaintext in code viewer */
const TEXT_EXTENSIONS = new Set([
  'txt', 'log', 'csv', 'tsv',
  'cfg', 'ini', 'conf',
  'env', 'env.local', 'env.development', 'env.production',
  'gitignore', 'gitattributes', 'editorconfig',
  'npmrc', 'nvmrc',
  'rtf',
])

/** PDF files — rendered in PDFPreviewOverlay via embedded viewer */
const PDF_EXTENSIONS = new Set(['pdf'])

/** Static constant classification results to avoid repeated object allocations */
const CANNOT_PREVIEW: FileClassification = Object.freeze({ type: null, canPreview: false })
const PREVIEW_IMAGE: FileClassification = Object.freeze({ type: 'image', canPreview: true })
const PREVIEW_MARKDOWN: FileClassification = Object.freeze({ type: 'markdown', canPreview: true })
const PREVIEW_JSON: FileClassification = Object.freeze({ type: 'json', canPreview: true })
const PREVIEW_CODE: FileClassification = Object.freeze({ type: 'code', canPreview: true })
const PREVIEW_TEXT: FileClassification = Object.freeze({ type: 'text', canPreview: true })
const PREVIEW_PDF: FileClassification = Object.freeze({ type: 'pdf', canPreview: true })

/**
 * Extract the file extension from a path, lowercased.
 * Handles dotfiles like .gitignore by returning their name without leading dot,
 * while extracting standard trailing extensions from files like .eslintrc.json or App.tsx.
 *
 * Performance optimization: Uses index scanning (lastIndexOf) instead of
 * string.split('/') to avoid allocating arrays and segment strings.
 */
function getExtension(filePath: string): string {
  // Find last path separator (Unix / or Windows \)
  const lastSlash = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'))
  const basename = lastSlash === -1 ? filePath : filePath.slice(lastSlash + 1)
  if (!basename) return ''

  const dotIndex = basename.lastIndexOf('.')
  if (dotIndex === -1) return ''
  // For dotfiles with no further extension (e.g. .gitignore), return name without leading dot
  if (dotIndex === 0) return basename.slice(1).toLowerCase()

  return basename.slice(dotIndex + 1).toLowerCase()
}

/**
 * Classify a file path by extension to determine preview capability.
 *
 * Priority order when an extension matches multiple sets (e.g. svg):
 * image > code > markdown > json > text > pdf
 *
 * Performance optimization: Returns static constant result objects to
 * prevent Garbage Collection (GC) overhead during frequent link processing.
 */
export function classifyFile(filePath: string): FileClassification {
  const ext = getExtension(filePath)
  if (ext) {
    if (IMAGE_EXTENSIONS.has(ext))    return PREVIEW_IMAGE
    if (MARKDOWN_EXTENSIONS.has(ext)) return PREVIEW_MARKDOWN
    if (JSON_EXTENSIONS.has(ext))     return PREVIEW_JSON
    if (CODE_EXTENSIONS.has(ext))     return PREVIEW_CODE
    if (TEXT_EXTENSIONS.has(ext))     return PREVIEW_TEXT
    if (PDF_EXTENSIONS.has(ext))      return PREVIEW_PDF
  }

  // Fallback for compound dotfiles (e.g., .env.local -> primary ext 'local' isn't in TEXT_EXTENSIONS,
  // but full dotfile name without dot 'env.local' is in TEXT_EXTENSIONS).
  const lastSlash = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'))
  const basename = lastSlash === -1 ? filePath : filePath.slice(lastSlash + 1)
  if (basename.startsWith('.')) {
    const dotfileExt = basename.slice(1).toLowerCase()
    if (TEXT_EXTENSIONS.has(dotfileExt)) return PREVIEW_TEXT
    if (CODE_EXTENSIONS.has(dotfileExt)) return PREVIEW_CODE
  }

  return CANNOT_PREVIEW
}

/**
 * Regex alternation of all known file extensions (e.g. "ts|tsx|js|...").
 * Derived from the classification sets above so link detection stays in sync
 * with preview support automatically.
 */
export const FILE_EXTENSIONS_PATTERN = [
  ...IMAGE_EXTENSIONS,
  ...CODE_EXTENSIONS,
  ...MARKDOWN_EXTENSIONS,
  ...JSON_EXTENSIONS,
  ...TEXT_EXTENSIONS,
  ...PDF_EXTENSIONS,
].join('|')
