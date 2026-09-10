import { Figure, APIConfig } from '@/types'

function resolveUrl(
  path: string | null | undefined,
  baseUrl: string,
  projectToken?: string
): string {
  if (!path) return ''

  try {
    const url = new URL(path, baseUrl)

    if (projectToken && !url.searchParams.has('project_token')) {
      url.searchParams.set('project_token', projectToken)
    }

    return url.toString()
  } catch {
    return path
  }
}

export function makeFigure(
  figure: any,
  { baseUrl, projectToken }: APIConfig
): Figure {
  return {
    id: figure.id ?? null,
    caption: figure.caption ?? null,
    label: figure.figure_label ?? figure.label ?? null,
    position: figure.position,
    contentType: figure.content_type ?? null,
    thumb: resolveUrl(figure.thumb, baseUrl),
    image: resolveUrl(figure.medium, baseUrl),
    original: resolveUrl(figure.original_png, baseUrl, projectToken),
    source: figure
  }
}
