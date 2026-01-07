import { registerCredentialHandlers } from './credentials.ipc'
import { registerCpanelHandlers } from './cpanel.ipc'
import { registerActivityHandlers } from './activity.ipc'

export function registerAllIpcHandlers(): void {
  registerCredentialHandlers()
  registerCpanelHandlers()
  registerActivityHandlers()
}
