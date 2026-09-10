import { describe, it, expect } from 'vitest'
import { useKeyStore } from './key'
import key103 from '@/mock/responses/key103.json'

function loadRealKey() {
  const store = useKeyStore({
    baseUrl: 'https://sfg.taxonworks.org/api/v1',
    projectToken: 'TOKEN',
    fetcher: () => Promise.resolve(key103 as any)
  })

  return store.loadKey(103).then(() => store)
}

describe('key 103 (Diponthus) numbering', () => {
  it('keeps the couplet numbers the API assigned', async () => {
    const store = await loadRealKey()
    const numbers = Object.values(store.state.nodes)
      .filter((node) => node.children.length)
      .map((node) => [node.id, node.coupletNumber])

    expect(Object.fromEntries(numbers)).toEqual({
      103: '1',
      104: '2',
      106: '3',
      108: '4',
      109: '5',
      107: '6',
      113: '7',
      115: '8',
      116: '9',
      119: '10',
      120: '11',
      121: '12',
      117: '13',
      127: '14',
      129: '15'
    })
  })

  it('numbers every lead by the couplet it is chosen at', async () => {
    const store = await loadRealKey()

    for (const node of Object.values(store.state.nodes)) {
      if (node.parentId === null) continue

      const parent = store.state.nodes[node.parentId]

      expect(store.getCoupletNumberFor(node)).toBe(parent.coupletNumber)
    }
  })

  it('agrees with the target_label the API puts on internal leads', async () => {
    const store = await loadRealKey()
    let checked = 0

    for (const node of Object.values(store.state.nodes)) {
      if (node.targetType !== 'internal') continue

      expect(node.targetLabel).toBe(node.coupletNumber)
      checked += 1
    }

    expect(checked).toBe(15)
  })

  it('renders the branch that used to drift with the right numbers', async () => {
    const store = await loadRealKey()
    const path = store.getPath(store.state.nodes[119])

    expect(
      path.map((node) => [node.id, store.getCoupletNumberFor(node)])
    ).toEqual([
      [104, '1'],
      [107, '2'],
      [113, '6'],
      [115, '7'],
      [116, '8'],
      [119, '9']
    ])
  })

  it('resolves relative figure urls against the server', async () => {
    const store = await loadRealKey()
    const figure = store.state.nodes[105].figures[0]

    expect(figure.label).toBe('Fig. 1a (female)')
    expect(figure.original).toBe(
      'https://sfg.taxonworks.org/api/v1/images/1122945/scale_to_box/0/0/999/563/999/563?project_token=TOKEN'
    )
    expect(figure.thumb).toBe('https://sfg.taxonworks.org/s/t3t0il')
  })

  it('hides the numeric target labels internal leads carry', async () => {
    const store = await loadRealKey()
    const { isDisplayableLabel } = await import('@/utils')

    expect(isDisplayableLabel(store.state.nodes[104].targetLabel)).toBe(false)
    expect(isDisplayableLabel(store.state.nodes[105].targetLabel)).toBe(true)
  })
})
