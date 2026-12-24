import { join } from 'node:path'
import type { AcpLaunchSpec } from '../acp/launch/acp-launch-contract'
import { JUNIE_ACP_DIALECT } from '../acp/acp-dialects/junie-dialect'
import { directoryAccountBinding } from '../acp/launch/acp-account-binding'
import { deliverJunieInstructions } from '../acp/launch/acp-instructions'
import { ACP_CHAT_COMMAND_IGNORING_TERMINAL } from '../../shared/agent-launch/catalog/acp-chat-command-display'
import { agentSessionSetupFor } from '../../shared/agent-session/lifecycle/launch/agent-session-setup-commands'
import {
  resumeInvocationFromOptions,
  type StructuredAgentSessionHistory
} from '../native-chat/conversation-adoption/structured-agent-cli-conversations'

const JUNIE_SESSION_HISTORY: StructuredAgentSessionHistory = {
  rowAgents: ['junie'],
  rowSessionId: (link) => link.handle.nativeId,
  parseResumeArgs: (args) =>
    resumeInvocationFromOptions(args, {
      targetless: [],
      markers: ['--session-id', '--resume', '-r']
    })
}

export const JUNIE_LAUNCH_SPEC: AcpLaunchSpec = {
  agent: 'junie',
  command: ACP_CHAT_COMMAND_IGNORING_TERMINAL.junie.command,
  ignoreAgentCommandSetting: true,
  args: () => [...ACP_CHAT_COMMAND_IGNORING_TERMINAL.junie.args],
  env: {},
  dialect: JUNIE_ACP_DIALECT,
  loginCommand: agentSessionSetupFor('junie')?.loginCommand ?? [],
  authMethod: ({ advertised }) =>
    advertised.includes('jetbrains-account') ? 'jetbrains-account' : undefined,
  account: directoryAccountBinding('JUNIE_HOME', (homePath) => join(homePath, '.junie')),
  // The install scripts' default folder on every platform.
  installDirectories: ({ homePath }) =>
    process.platform === 'win32'
      ? [join(homePath, '.local', 'bin')]
      : [join(homePath, '.local', 'bin'), join(homePath, '.junie', 'bin'), '/usr/local/bin'],
  // The oldest release checked to report its Brave Mode over ACP, so Ask is enforced.
  minimumVersions: ['26.12.1'],
  // A saved Brave Mode would skip Ask, so each start turns it off. Junie saves every pick for its
  // later sessions, terminals included, so Orca never turns it on: it answers for Full access.
  permissionModeConfig: {
    values: { ask: 'off', 'full-access': 'off' },
    fullAccessAtLaunch: true,
    fullAccessAnswersRequests: true
  },
  modelDiscovery: { kind: 'session', listingNamesConfiguredModel: false },
  instructions: deliverJunieInstructions,
  compaction: true,
  transcriptImport: null,
  sessionHistory: JUNIE_SESSION_HISTORY
}
