import { describe, it, expect } from 'vitest'
import { makeFigure } from './makeFigure'

const config = {
  baseUrl: 'http://localhost:3000/api/v1',
  projectToken: 'TOKEN'
}

const payload = {
  id: 7,
  caption: 'A caption',
  figure_label: 'Fig 1',
  position: 1,
  thumb: 'https://example.com/thumb.jpg',
  medium: 'https://example.com/medium.jpg',
  content_type: 'image/jpeg',
  original_png: 'https://example.com/original.png'
}

describe('makeFigure', () => {
  it('reads the label from figure_label', () => {
    expect(makeFigure(payload, config).label).toBe('Fig 1')
  })

  it('falls back to label when the API sends that key instead', () => {
    const { figure_label, ...rest } = payload

    expect(makeFigure({ ...rest, label: 'Fig 2' }, config).label).toBe('Fig 2')
  })

  it('keeps every url the API provides', () => {
    const figure = makeFigure(payload, config)

    expect(figure.thumb).toBe('https://example.com/thumb.jpg')
    expect(figure.image).toBe('https://example.com/medium.jpg')
    expect(figure.contentType).toBe('image/jpeg')
    expect(figure.id).toBe(7)
  })

  it('leaves absolute urls intact and only adds the token to the original', () => {
    const figure = makeFigure(payload, config)

    expect(figure.original).toBe(
      'https://example.com/original.png?project_token=TOKEN'
    )
    expect(figure.thumb).not.toContain('project_token')
  })

  it('resolves server relative paths against the base url', () => {
    const figure = makeFigure(
      { ...payload, original_png: '/api/v1/images/1/original.png' },
      config
    )

    expect(figure.original).toBe(
      'http://localhost:3000/api/v1/images/1/original.png?project_token=TOKEN'
    )
  })

  it('exposes the raw payload for consumers rendering their own viewer', () => {
    expect(makeFigure(payload, config).source).toBe(payload)
  })

  it('does not blow up on missing urls', () => {
    const figure = makeFigure({ position: 1 }, config)

    expect(figure.thumb).toBe('')
    expect(figure.original).toBe('')
    expect(figure.label).toBeNull()
  })
})
