import { join } from 'node:path'
import type { AcpLaunchSpec } from '../acp/launch/acp-launch-contract'
import { JUNIE_ACP_DIALECT } from '../acp/acp-dialects/junie-dialect'
import { directoryAccountBinding } from '../acp/launch/acp-account-binding'
import { ACP_CHAT_COMMAND_IGNORING_TERMINAL } from '../../shared/agent-launch/catalog/acp-chat-command-display'
import { agentSessionSetupFor } from '../../shared/agent-session/lifecycle/launch/agent-session-setup-commands'
import { windowsLocalAppDataBinDirectories } from '../acp/launch/acp-windows-install-directories'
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
  installDirectories: ({ env, homePath }) =>
    process.platform === 'win32'
      ? windowsLocalAppDataBinDirectories(env, homePath, 'junie')
      : [join(homePath, '.local', 'bin'), join(homePath, '.junie', 'bin'), '/usr/local/bin'],
  minimumVersions: ['26.12.0'],
  modelDiscovery: { kind: 'session', listingNamesConfiguredModel: false },
  compaction: true,
  transcriptImport: null,
  sessionHistory: JUNIE_SESSION_HISTORY
}
