import type { AcpDialect } from './acp-dialect'
import { acpErrorDataWords, type AcpAgentError } from '../transport/acp-errors'

const JUNIE_AUTH_PATTERN =
  /jetbrains\s+account|junie\s+account|authentication\s+required|not\s+signed\s+in|unauthorized|invalid\s+api\s+key/i

function junieErrorMessage(error: AcpAgentError): string {
  return [error.message, acpErrorDataWords(error.data)].filter(Boolean).join(': ')
}

export const JUNIE_ACP_DIALECT: AcpDialect = {
  // Its `mode` option is Default/Plan and has no category; approvals are Brave Mode's.
  permissionConfig: { category: 'mode', defaultId: 'brave_mode' },
  // Probe model-specific efforts on demand so listing does not open extra turns.
  probesModelEfforts: 'on-demand',
  authenticationRequired: (error) => JUNIE_AUTH_PATTERN.test(junieErrorMessage(error)),
  promptErrorDetail: (error) => junieErrorMessage(error) || undefined
}
