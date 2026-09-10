import { describe, expect, test } from 'bun:test'
import { classifyFile, FILE_EXTENSIONS_PATTERN } from '../file-classification'

describe('classifyFile', () => {
  test('classifies image files', () => {
    expect(classifyFile('photo.jpg')).toEqual({ type: 'image', canPreview: true })
    expect(classifyFile('/path/to/diagram.png')).toEqual({ type: 'image', canPreview: true })
    expect(classifyFile('C:\\Users\\admin\\icon.svg')).toEqual({ type: 'image', canPreview: true })
  })

  test('classifies markdown files', () => {
    expect(classifyFile('README.md')).toEqual({ type: 'markdown', canPreview: true })
    expect(classifyFile('/docs/guide.mdx')).toEqual({ type: 'markdown', canPreview: true })
  })

  test('classifies code files', () => {
    expect(classifyFile('App.tsx')).toEqual({ type: 'code', canPreview: true })
    expect(classifyFile('/src/utils/index.ts')).toEqual({ type: 'code', canPreview: true })
    expect(classifyFile('C:\\project\\main.py')).toEqual({ type: 'code', canPreview: true })
    expect(classifyFile('.babelrc.js')).toEqual({ type: 'code', canPreview: true })
    expect(classifyFile('.test.ts')).toEqual({ type: 'code', canPreview: true })
  })

  test('classifies json files including dotfiles with json extension', () => {
    expect(classifyFile('package.json')).toEqual({ type: 'json', canPreview: true })
    expect(classifyFile('tsconfig.jsonc')).toEqual({ type: 'json', canPreview: true })
    expect(classifyFile('.eslintrc.json')).toEqual({ type: 'json', canPreview: true })
  })

  test('classifies text files and dotfiles', () => {
    expect(classifyFile('notes.txt')).toEqual({ type: 'text', canPreview: true })
    expect(classifyFile('/logs/app.log')).toEqual({ type: 'text', canPreview: true })
    expect(classifyFile('.env.local')).toEqual({ type: 'text', canPreview: true })
    expect(classifyFile('.gitignore')).toEqual({ type: 'text', canPreview: true })
  })

  test('classifies pdf files', () => {
    expect(classifyFile('document.pdf')).toEqual({ type: 'pdf', canPreview: true })
  })

  test('handles unknown extensions or no extension', () => {
    expect(classifyFile('binary.exe')).toEqual({ type: null, canPreview: false })
    expect(classifyFile('LICENSE')).toEqual({ type: null, canPreview: false })
    expect(classifyFile('.hidden_no_ext')).toEqual({ type: null, canPreview: false })
  })

  test('reuses frozen static classification result objects', () => {
    const res1 = classifyFile('a.ts')
    const res2 = classifyFile('b.ts')
    expect(res1).toBe(res2)

    const unk1 = classifyFile('a.xyz')
    const unk2 = classifyFile('b.xyz')
    expect(unk1).toBe(unk2)
  })

  test('exports valid extension pattern string', () => {
    expect(typeof FILE_EXTENSIONS_PATTERN).toBe('string')
    expect(FILE_EXTENSIONS_PATTERN).toContain('ts')
    expect(FILE_EXTENSIONS_PATTERN).toContain('png')
    expect(FILE_EXTENSIONS_PATTERN).toContain('md')
  })
})
