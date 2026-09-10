import { APIConfig, Lead } from '@/types'
import { makeFigure } from './makeFigure'

export function makeLead(item: any, config: APIConfig): Lead {
  return {
    text: item.text,
    parentId: item.parent_id ?? null,
    targetId: item.target_id ?? null,
    targetLabel: item.target_label ?? null,
    targetType: item.target_type ?? null,
    position: item.position ?? null,
    figures: item.figures?.map((figure: any) => makeFigure(figure, config)) || []
  }
}
