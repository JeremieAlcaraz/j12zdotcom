import { Toaster } from 'sonner'

/**
 * Global toaster required by Better Auth UI for feedback notifications.
 */
export default function AuthToaster() {
  return <Toaster position="top-right" richColors closeButton offset="5.75rem" />
}
