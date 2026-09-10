import { Metadata } from '@/types'

export function makeMetadata(item: any): Metadata {
  return {
    server: item?.server ?? null,
    version: item?.key_version ?? item?.version ?? null,
    title: item?.title ?? null,
    originCitation: item?.origin_citation ?? null,
    attribution: item?.attribution ?? null,
    taxonomicScope: item?.taxonomic_scope ?? null,
    source: item ?? null
  }
}
