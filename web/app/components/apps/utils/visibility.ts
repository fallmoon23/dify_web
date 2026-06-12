import type { App } from '@/types/app'
import { AppModeEnum } from '@/types/app'

type FilterVisibleWorkflowAppsOptions = {
  currentUserId?: string
  canViewAll: boolean
}

export function isWorkflowLikeApp(app: App) {
  return app.mode === AppModeEnum.WORKFLOW || app.mode === AppModeEnum.ADVANCED_CHAT
}

export function filterVisibleWorkflowApps(
  apps: App[],
  { currentUserId, canViewAll }: FilterVisibleWorkflowAppsOptions,
) {
  if (canViewAll || !currentUserId)
    return apps

  return apps.filter((app) => {
    if (!isWorkflowLikeApp(app))
      return true

    return app.created_by === currentUserId
  })
}
