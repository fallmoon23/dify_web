import type { App } from '@/types/app'
import { AccessMode } from '@/models/access-control'
import { AppModeEnum } from '@/types/app'
import { filterVisibleWorkflowApps, isWorkflowLikeApp } from '../visibility'

const createApp = (overrides: Partial<App>): App => ({
  id: 'app-id',
  name: 'App',
  description: '',
  author_name: 'Author',
  icon_type: 'emoji',
  icon: '🤖',
  icon_background: '#FFFFFF',
  icon_url: null,
  use_icon_as_answer_icon: false,
  mode: AppModeEnum.CHAT,
  enable_site: false,
  enable_api: false,
  api_rpm: 0,
  api_rph: 0,
  is_demo: false,
  model_config: {} as App['model_config'],
  app_model_config: {} as App['app_model_config'],
  created_at: 0,
  updated_at: 0,
  site: {} as App['site'],
  api_base_url: '',
  tags: [],
  access_mode: AccessMode.SPECIFIC_GROUPS_MEMBERS,
  ...overrides,
})

describe('workflow app visibility', () => {
  it('should identify workflow and chatflow apps as workflow-like', () => {
    expect(isWorkflowLikeApp(createApp({ mode: AppModeEnum.WORKFLOW }))).toBe(true)
    expect(isWorkflowLikeApp(createApp({ mode: AppModeEnum.ADVANCED_CHAT }))).toBe(true)
    expect(isWorkflowLikeApp(createApp({ mode: AppModeEnum.CHAT }))).toBe(false)
  })

  it('should keep all apps visible for workspace managers', () => {
    const apps = [
      createApp({ id: 'own-workflow', mode: AppModeEnum.WORKFLOW, created_by: 'user-1' }),
      createApp({ id: 'other-workflow', mode: AppModeEnum.WORKFLOW, created_by: 'user-2' }),
      createApp({ id: 'chat-app', mode: AppModeEnum.CHAT, created_by: 'user-2' }),
    ]

    const visibleApps = filterVisibleWorkflowApps(apps, {
      currentUserId: 'user-1',
      canViewAll: true,
    })

    expect(visibleApps.map(app => app.id)).toEqual(['own-workflow', 'other-workflow', 'chat-app'])
  })

  it('should hide workflow-like apps owned by other users from regular members', () => {
    const apps = [
      createApp({ id: 'own-workflow', mode: AppModeEnum.WORKFLOW, created_by: 'user-1' }),
      createApp({ id: 'other-workflow', mode: AppModeEnum.WORKFLOW, created_by: 'user-2' }),
      createApp({ id: 'own-chatflow', mode: AppModeEnum.ADVANCED_CHAT, created_by: 'user-1' }),
      createApp({ id: 'other-chatflow', mode: AppModeEnum.ADVANCED_CHAT, created_by: 'user-2' }),
      createApp({ id: 'regular-chat', mode: AppModeEnum.CHAT, created_by: 'user-2' }),
    ]

    const visibleApps = filterVisibleWorkflowApps(apps, {
      currentUserId: 'user-1',
      canViewAll: false,
    })

    expect(visibleApps.map(app => app.id)).toEqual(['own-workflow', 'own-chatflow', 'regular-chat'])
  })
})
