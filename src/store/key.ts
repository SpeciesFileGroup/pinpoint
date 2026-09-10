import { reactive } from 'vue'
import type {
  APIConfig,
  Entry,
  KeyFetcher,
  Lead,
  Metadata,
  Node
} from '@/types'
import { TaxonWorks } from '@/services/TaxonWorks'
import { makeEntry, makeLead, makeMetadata } from '@/adapters'

type Entries = { [key: string]: Entry }
type Leads = { [key: string]: Lead }
type Nodes = { [key: string]: Node }

export type KeyStoreConfig = APIConfig & {
  fetcher?: KeyFetcher
}

export type KeyState = {
  currentNode: Node | null
  nodes: Nodes
  metadata: Metadata | null
  entries: Entries
  leads: Leads
  config: APIConfig
}

function initState(config: APIConfig): KeyState {
  return {
    currentNode: null,
    metadata: null,
    entries: {},
    leads: {},
    nodes: {},
    config
  }
}

export function useKeyStore(config: KeyStoreConfig) {
  const state = reactive(initState(config)) as KeyState

  let currentConfig: KeyStoreConfig = config
  let load: KeyFetcher = makeFetcher(config)

  function makeFetcher(config: KeyStoreConfig): KeyFetcher {
    if (config.fetcher) return config.fetcher

    const service = new TaxonWorks(config)

    return (id: number) => service.getDichotomousKey(id)
  }

  function makeEntries(entries: Record<string, any>): Entries {
    return Object.fromEntries(
      Object.entries(entries).map(([key, value]) => [key, makeEntry(value)])
    )
  }

  function makeLeads(leads: Record<string, any>): Leads {
    return Object.fromEntries(
      Object.entries(leads).map(([key, value]) => [
        key,
        makeLead(value, state.config)
      ])
    )
  }

  function setConfig(config: KeyStoreConfig) {
    currentConfig = config
    state.config = {
      baseUrl: config.baseUrl,
      projectToken: config.projectToken
    }
    load = makeFetcher(config)
  }

  function reset() {
    Object.assign(state, initState(state.config))
  }

  function mergeEntriesAndLeads(entries: Entries, leads: Leads): Nodes {
    const nodes: Nodes = {}

    for (const [id, lead] of Object.entries(leads)) {
      const entry: Entry | undefined = entries[id]

      nodes[id] = {
        id: parseInt(id, 10),
        ...lead,
        children: entry?.children ?? [],
        coupletNumber: entry?.coupletNumber ?? '',
        depth: entry?.depth ?? 0,
        parentId: entry?.parentId ?? lead.parentId,
        position: entry?.position ?? lead.position
      }
    }

    return nodes
  }

  function loadKey(id: number) {
    return load(id).then((response) => {
      const { data, metadata } = response

      state.entries = makeEntries(data.entries)
      state.leads = makeLeads(data.leads)
      state.nodes = mergeEntriesAndLeads(state.entries, state.leads)
      state.currentNode = Object.values(state.nodes)[0] ?? null
      state.metadata = makeMetadata(metadata)

      return response
    })
  }

  function getCoupletNumberFor(node: Node): string {
    if (node.parentId === null) return node.coupletNumber

    return state.nodes[node.parentId]?.coupletNumber ?? ''
  }

  function setCurrentNode(id: number) {
    const node = state.nodes[id]

    if (node) {
      state.currentNode = node
    }
  }

  function getPath(node: Node): Node[] {
    const path: Node[] = []
    const seen = new Set<number>()
    let current: Node | undefined = node

    while (current && !seen.has(current.id)) {
      seen.add(current.id)
      path.unshift(current)
      current =
        current.parentId === null ? undefined : state.nodes[current.parentId]
    }

    path.splice(0, 1)

    return path
  }

  return {
    state,
    loadKey,
    setCurrentNode,
    setConfig,
    reset,
    getPath,
    getCoupletNumberFor,
    getConfig: () => currentConfig
  }
}

export type KeyStore = ReturnType<typeof useKeyStore>
