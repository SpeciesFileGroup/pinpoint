import { makeRequest } from '@/utils'
import type { APIConfig, KeyResponse } from '@/types'

export class TaxonWorks {
  baseUrl: string
  projectToken: string

  constructor(config: APIConfig) {
    this.baseUrl = config.baseUrl
    this.projectToken = config.projectToken
  }

  getDichotomousKey(id: number): Promise<KeyResponse> {
    return makeRequest(`${this.baseUrl}/leads/key/${id}`, {
      parameters: {
        project_token: this.projectToken
      }
    })
  }
}
