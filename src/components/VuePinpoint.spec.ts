import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { h } from 'vue'
import VuePinpoint from './VuePinpoint.vue'

const props = {
  leadId: 103,
  baseUrl: 'http://localhost:3000/api/v1',
  projectToken: 'TOKEN'
}

function renderKey(slots = {}) {
  return render(VuePinpoint, { props, slots })
}

async function loaded() {
  await waitFor(() =>
    expect(screen.getByText('Large Test Data')).toBeTruthy()
  )
}

describe('VuePinpoint', () => {
  it('renders the key title and the first couplet', async () => {
    renderKey()
    await loaded()

    expect(screen.getByText(/Intermediate lead text\./)).toBeTruthy()
    expect(screen.getByText(/Another intermediate lead text\./)).toBeTruthy()
  })

  it('renders the figures of the current lead, which used to be dropped', async () => {
    renderKey()
    await loaded()

    expect(screen.getByAltText('Root Fig')).toBeTruthy()
  })

  it('does not render a target label when the API returns null', async () => {
    renderKey()
    await loaded()

    expect(screen.queryByText('[null]')).toBeNull()
  })

  it('navigates into a couplet and back up', async () => {
    const user = userEvent.setup()

    renderKey()
    await loaded()

    await user.click(screen.getAllByRole('button', { name: 'Go' })[0])

    await waitFor(() => expect(screen.getByText(/Couplet 2/)).toBeTruthy())

    await user.click(screen.getByRole('button', { name: 'Up' }))

    await waitFor(() => expect(screen.queryByText(/Couplet 2/)).toBeNull())
  })

  describe('figure slots', () => {
    it('lets a consumer replace the whole gallery', async () => {
      renderKey({
        figures: `<template #figures="{ figures }">
            <div data-testid="custom-gallery">{{ figures.length }} figure(s)</div>
          </template>`
      })
      await loaded()

      expect(screen.getByTestId('custom-gallery').textContent).toContain(
        '1 figure(s)'
      )
      expect(screen.queryByAltText('Root Fig')).toBeNull()
    })

    it('lets a consumer replace a single thumbnail', async () => {
      renderKey({
        figure: `<template #figure="{ figure, index }">
            <span data-testid="custom-thumb">{{ index }}:{{ figure.label }}</span>
          </template>`
      })
      await loaded()

      expect(screen.getByTestId('custom-thumb').textContent).toBe('0:Root Fig')
    })

    it('passes the normalized figure to the slot', async () => {
      const received: any[] = []

      render(VuePinpoint, {
        props,
        slots: {
          figures: (slotProps: any) => {
            received.push(slotProps)
            return h('div', 'gallery')
          }
        }
      })
      await waitFor(() => expect(received.length).toBeGreaterThan(0))

      const figure = received[0].figures[0]

      expect(figure).toMatchObject({
        label: 'Root Fig',
        thumb: 'https://example.com/root_thumb.jpg',
        image: 'https://example.com/root_medium.jpg',
        contentType: 'image/jpeg'
      })
      expect(figure.original).toContain('project_token=TOKEN')
      expect(typeof received[0].open).toBe('function')
    })
  })

  describe('built-in figure viewer', () => {
    it('opens when a thumbnail is activated and closes with Escape', async () => {
      const user = userEvent.setup()

      renderKey()
      await loaded()

      await user.click(screen.getByRole('button', { name: /Root Fig/ }))

      const dialog = await screen.findByRole('dialog')

      expect(dialog).toBeTruthy()

      await user.keyboard('{Escape}')

      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    })

    it('can be replaced by a custom viewer', async () => {
      const user = userEvent.setup()

      renderKey({
        'figure-viewer': `<template #figure-viewer="{ figure, close }">
            <div data-testid="custom-viewer">
              {{ figure.original }}
              <button type="button" @click="close">dismiss</button>
            </div>
          </template>`
      })
      await loaded()

      await user.click(screen.getByRole('button', { name: /Root Fig/ }))

      expect(screen.getByTestId('custom-viewer')).toBeTruthy()
      expect(screen.queryByRole('dialog')).toBeNull()

      await user.click(screen.getByRole('button', { name: 'dismiss' }))

      expect(screen.queryByTestId('custom-viewer')).toBeNull()
    })
  })

  it('delivers slot props camelized regardless of how they are authored', async () => {
    renderKey({
      'couplet-title': `<template #couplet-title="{ coupletNumber, node }">
          <span data-testid="couplet-title">{{ node.id }}/{{ coupletNumber }}</span>
        </template>`
    })
    await loaded()

    const user = userEvent.setup()
    await user.click(screen.getAllByRole('button', { name: 'Go' })[0])

    await waitFor(() =>
      expect(screen.getByTestId('couplet-title').textContent).toBe('2/2')
    )
  })

  it('renders lead text as html so taxon markup survives', async () => {
    render(VuePinpoint, {
      props: {
        ...props,
        leadId: 1,
        fetcher: () =>
          Promise.resolve({
            metadata: { title: 'Markup key' },
            data: {
              entries: {
                '1': { children: [2], parent_id: null, couplet_number: '1.1', depth: 1 }
              },
              leads: {
                '1': { text: 'Root', parent_id: null },
                '2': { text: 'Lead with <i>Aus bus</i>', parent_id: 1 }
              }
            }
          })
      }
    })

    await waitFor(() => expect(screen.getByText('Aus bus').tagName).toBe('I'))
  })

  describe('couplet numbers in the breadcrumb', () => {
    it('labels each step with the couplet it was chosen at', async () => {
      const user = userEvent.setup()

      renderKey()
      await loaded()

      // 1 -> lead 2 (couplet 2) -> lead 4 (couplet 3)
      await user.click(screen.getAllByRole('button', { name: 'Go' })[0])
      await waitFor(() => expect(screen.getByText(/Couplet 2/)).toBeTruthy())
      await user.click(screen.getAllByRole('button', { name: 'Go' })[0])
      await waitFor(() => expect(screen.getByText(/Couplet 3/)).toBeTruthy())

      const breadcrumb = document.querySelector('.pinpoint-previous-couplets')

      expect(breadcrumb?.textContent).toContain('[1]')
      expect(breadcrumb?.textContent).toContain('[2]')
      expect(breadcrumb?.textContent).not.toContain('[0]')
    })

    it('does not drift when the chosen branch is not the first sibling', async () => {
      const user = userEvent.setup()

      renderKey()
      await loaded()

      // Lead 3 is couplet 5 but is chosen at couplet 1.
      await user.click(screen.getAllByRole('button', { name: 'Go' })[1])
      await waitFor(() => expect(screen.getByText(/Couplet 5/)).toBeTruthy())

      const breadcrumb = document.querySelector('.pinpoint-previous-couplets')

      expect(breadcrumb?.textContent).toContain('[1]')
      expect(breadcrumb?.textContent).not.toContain('[4]')
    })
  })

  describe('loading slot', () => {
    it('renders while the key is in flight and disappears afterwards', async () => {
      let release: (value: unknown) => void = () => {}
      const { keyResponse } = await import('@/mock/responses')

      render(VuePinpoint, {
        props: {
          ...props,
          fetcher: () =>
            new Promise((resolve) => {
              release = resolve
            }) as Promise<any>
        },
        slots: {
          loading: '<template #loading><p>Cargando...</p></template>'
        }
      })

      expect(screen.getByText('Cargando...')).toBeTruthy()

      release(keyResponse)

      await waitFor(() => expect(screen.queryByText('Cargando...')).toBeNull())
      expect(screen.getByText('Large Test Data')).toBeTruthy()
    })

    it('receives the lead id being loaded', async () => {
      render(VuePinpoint, {
        props: { ...props, leadId: '77', fetcher: () => new Promise(() => {}) },
        slots: {
          loading: `<template #loading="{ leadId }">
              <p>loading {{ leadId }}</p>
            </template>`
        }
      })

      expect(screen.getByText('loading 77')).toBeTruthy()
    })

    it('stops on failure so the error can be shown', async () => {
      render(VuePinpoint, {
        props: { ...props, fetcher: () => Promise.reject(new Error('boom')) },
        slots: {
          loading: '<template #loading><p>Cargando...</p></template>'
        }
      })

      await waitFor(() => expect(screen.getByText('boom')).toBeTruthy())
      expect(screen.queryByText('Cargando...')).toBeNull()
    })

    it('renders nothing extra when the slot is not provided', async () => {
      const { container } = render(VuePinpoint, {
        props: { ...props, fetcher: () => new Promise(() => {}) }
      })

      expect(container.querySelector('.pinpoint-loading')).toBeNull()
    })
  })

  describe('fetcher', () => {
    it('replaces the request while still using the TaxonWorks config', async () => {
      const { keyResponse } = await import('@/mock/responses')
      const fetcher = vi.fn().mockResolvedValue(keyResponse)

      render(VuePinpoint, { props: { ...props, leadId: 1, fetcher } })

      await waitFor(() =>
        expect(screen.getByText('Large Test Data')).toBeTruthy()
      )
      expect(fetcher).toHaveBeenCalledWith(1)
    })

    it('still resolves relative figure urls against baseUrl', async () => {
      const { keyResponse } = await import('@/mock/responses')
      const user = userEvent.setup()
      const received: any[] = []

      render(VuePinpoint, {
        props: {
          ...props,
          leadId: 1,
          fetcher: () => Promise.resolve(keyResponse)
        },
        slots: {
          figures: (slotProps: any) => {
            received.push(slotProps)
            return h('div', 'gallery')
          }
        }
      })

      await waitFor(() => expect(received.length).toBeGreaterThan(0))

      // Lead 4 hangs off couplet 2 and carries the relative path the real API
      // returns. Without baseUrl it could not be turned into a fetchable url,
      // which is why baseUrl stays required even with a custom fetcher.
      await user.click(screen.getAllByRole('button', { name: 'Go' })[0])

      await waitFor(() =>
        expect(
          received
            .flatMap((entry) => entry.figures)
            .some((figure: any) => figure.label === 'Child Fig')
        ).toBe(true)
      )

      const relative = received
        .flatMap((entry) => entry.figures)
        .find((figure: any) => figure.label === 'Child Fig')

      expect(relative.original).toBe(
        'http://localhost:3000/api/v1/images/1122945/scale_to_box/0/0/999/563?project_token=TOKEN'
      )
    })
  })

  it('does not request anything until baseUrl and projectToken are supplied', async () => {
    const fetcher = vi.fn()

    render(VuePinpoint, {
      props: { leadId: 103, baseUrl: '', projectToken: '', fetcher }
    })

    await waitFor(() => expect(fetcher).not.toHaveBeenCalled())
  })
})
