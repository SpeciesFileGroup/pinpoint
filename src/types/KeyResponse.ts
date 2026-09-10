export type KeyResponse = {
  metadata: Record<string, any>
  data: {
    entries: Record<string, any>
    leads: Record<string, any>
  }
}

export type KeyFetcher = (id: number) => Promise<KeyResponse>
