import { describe, it, expect, vi } from 'vitest'
import { useKeyStore } from './key'
import { keyResponse } from '@/mock/responses'

const config = {
  baseUrl: 'http://localhost:3000/api/v1',
  projectToken: 'TOKEN'
}

describe('useKeyStore', () => {
  it('loads a key through the TaxonWorks service by default', async () => {
    const store = useKeyStore(config)

    await store.loadKey(103)

    expect(Object.keys(store.state.nodes)).toHaveLength(11)
    expect(store.state.currentNode?.id).toBe(1)
  })

  it('normalizes metadata to camelCase', async () => {
    const store = useKeyStore(config)

    await store.loadKey(103)

    expect(store.state.metadata).toMatchObject({
      title: 'Large Test Data',
      version: '0.0.1',
      taxonomicScope: 'Extended Mock Taxonomic Scope for Testing'
    })
    expect(store.state.metadata?.attribution).toMatchObject({
      creator: [{ agent_type: 'person', name: 'Pocco, Martina E.' }]
    })
  })

  it('merges entries and leads into nodes', async () => {
    const store = useKeyStore(config)

    await store.loadKey(103)

    const root = store.state.nodes[1]

    expect(root.children).toEqual([2, 3])
    expect(root.coupletNumber).toBe('1')
    expect(root.text).toBe('Root lead text for testing.')
    expect(root.figures).toHaveLength(1)
    expect(root.figures[0].label).toBe('Root Fig')
  })

  it('gives leaf leads without an entry an empty children list', async () => {
    const store = useKeyStore(config)

    await store.loadKey(103)

    expect(store.state.nodes[5].children).toEqual([])
    expect(store.state.nodes[5].figures).toEqual([])
  })

  it('builds the breadcrumb path root first, dropping the root', async () => {
    const store = useKeyStore(config)

    await store.loadKey(103)

    const path = store.getPath(store.state.nodes[10])

    expect(path.map((node) => node.id)).toEqual([2, 4, 9, 10])
  })

  describe('couplet numbering', () => {
    it('numbers a lead by the couplet it is chosen at, i.e. its parent', async () => {
      const store = useKeyStore(config)

      await store.loadKey(103)

      const numberOf = (id: number) =>
        store.getCoupletNumberFor(store.state.nodes[id])

      expect(numberOf(2)).toBe('1')
      expect(numberOf(4)).toBe('2')
      expect(numberOf(9)).toBe('3')
    })

    it('stays correct when a sibling branch breaks the sequence', async () => {
      const store = useKeyStore(config)

      await store.loadKey(103)

      // Lead 3 is couplet 5 but hangs off couplet 1. Deriving the number as
      // "own number minus one" would render 4 here.
      expect(store.state.nodes[3].coupletNumber).toBe('5')
      expect(store.getCoupletNumberFor(store.state.nodes[3])).toBe('1')
    })

    it('matches the target_label the API puts on internal leads', async () => {
      const store = useKeyStore(config)

      await store.loadKey(103)

      // For an internal lead the API repeats the couplet number it leads to,
      // which is the lead's own entry number. That cross-checks the merge.
      for (const node of Object.values(store.state.nodes)) {
        if (node.targetType === 'internal') {
          expect(node.targetLabel).toBe(node.coupletNumber)
        }
      }
    })

    it('falls back to its own number for the root', async () => {
      const store = useKeyStore(config)

      await store.loadKey(103)

      expect(store.getCoupletNumberFor(store.state.nodes[1])).toBe('1')
    })
  })

  it('stops instead of looping when the tree has a cycle', async () => {
    const store = useKeyStore(config)

    await store.loadKey(103)
    store.state.nodes[1].parentId = 10

    expect(() => store.getPath(store.state.nodes[10])).not.toThrow()
    expect(store.getPath(store.state.nodes[10]).length).toBeLessThan(12)
  })

  it('ignores unknown ids when navigating', async () => {
    const store = useKeyStore(config)

    await store.loadKey(103)
    store.setCurrentNode(9999)

    expect(store.state.currentNode?.id).toBe(1)

    store.setCurrentNode(4)

    expect(store.state.currentNode?.id).toBe(4)
  })

  it('uses an injected fetcher instead of the TaxonWorks service', async () => {
    const fetcher = vi.fn().mockResolvedValue(keyResponse)
    const store = useKeyStore({ ...config, fetcher })

    await store.loadKey(42)

    expect(fetcher).toHaveBeenCalledWith(42)
    expect(store.state.currentNode?.id).toBe(1)
  })

  it('keeps the latest config after a reset', async () => {
    const store = useKeyStore(config)

    store.setConfig({ baseUrl: 'http://other/api/v1', projectToken: 'OTHER' })
    store.reset()

    expect(store.state.config.baseUrl).toBe('http://other/api/v1')
    expect(store.state.currentNode).toBeNull()
  })
})
