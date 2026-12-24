import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BOT_AGENTS } from '../../shared/bots/bot-agents'
import {
  agentChatPermissionModes,
  isNativeChatAgent
} from '../../shared/agent-launch/permissions/agent-chat-permission-support'
import type { SessionConfigOption } from '../acp/generated/acp-protocol.generated'
import {
  acpAnswersRequests,
  acpLaunchPermission,
  resolveAcpTextTaskAskWrite
} from '../acp/launch/acp-launch-permission-modes'
import { acpLaunchSpecFor } from '../acp/launch/acp-launch-registry'
import { AcpStructuredOptions } from '../acp/options/acp-structured-options'
import { JUNIE_LAUNCH_SPEC } from './junie-acp-launch-spec'

const select = (id: string, currentValue: string, values: string[], category?: string) => ({
  type: 'select' as const,
  id,
  name: id,
  ...(category ? { category } : {}),
  currentValue,
  options: values.map((value) => ({ value, name: value }))
})

// As Junie 26.12.2 reports them.
const sessionOptions = (brave: string): SessionConfigOption[] => [
  select('mode', 'default', ['default', 'plan']),
  select('brave_mode', brave, ['brave-auto', 'on', 'off'], 'mode')
]

describe('JUNIE_LAUNCH_SPEC', () => {
  it('registers Junie for chats and bots with Ask and Full access', () => {
    expect(acpLaunchSpecFor('junie')).toBe(JUNIE_LAUNCH_SPEC)
    expect(isNativeChatAgent('junie')).toBe(true)
    expect(agentChatPermissionModes('junie')?.modes).toEqual(['ask', 'full-access'])
    expect(BOT_AGENTS).toContain('junie')
  })

  it('never turns on Brave Mode, which Junie would save for its other sessions', () => {
    const ask = acpLaunchPermission(JUNIE_LAUNCH_SPEC, false, 'ask')
    const full = acpLaunchPermission(JUNIE_LAUNCH_SPEC, true, 'full-access')
    expect(ask.permissionModes).toEqual({ ask: 'off' })
    expect(full.permissionModes).toEqual({ 'full-access': 'off' })
    expect(acpAnswersRequests(JUNIE_LAUNCH_SPEC)).toBe(true)
  })

  it('reads and writes Brave Mode, not the Plan selector', () => {
    const { permissionModes } = acpLaunchPermission(JUNIE_LAUNCH_SPEC, false, 'ask')
    const options = new AcpStructuredOptions(JUNIE_LAUNCH_SPEC.dialect)
    options.adoptConfigOptions(sessionOptions('on'))
    expect(options.permissionConfigId()).toBe('brave_mode')
    expect(options.reportedPermissionMode(permissionModes)).toBeNull()
    options.adoptConfigOptions(sessionOptions('off'))
    expect(options.reportedPermissionMode(permissionModes)).toBe('ask')
    expect(resolveAcpTextTaskAskWrite(JUNIE_LAUNCH_SPEC, sessionOptions('on'))).toEqual({
      configId: 'brave_mode',
      value: 'off'
    })
  })

  it("searches the install script's folder", () => {
    const homePath = join('home', 'me')
    expect(JUNIE_LAUNCH_SPEC.installDirectories({ env: {}, homePath })).toContain(
      join(homePath, '.local', 'bin')
    )
  })
})
