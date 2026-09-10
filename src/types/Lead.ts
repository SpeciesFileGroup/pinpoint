import { Figure } from './Figure'

export type Lead = {
  text: string
  parentId: number | null
  position: number | null
  targetType: string | null
  targetLabel: string | null
  targetId: number | null
  figures: Figure[]
}
