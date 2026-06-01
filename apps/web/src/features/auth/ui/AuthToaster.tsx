import { Toaster } from 'sonner'

/**
 * Global toaster required by Better Auth UI for feedback notifications.
 */
export default function AuthToaster() {
  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      offset={{ top: "5.75rem", right: "1rem" }}
      mobileOffset={{ top: "5.25rem", right: "1rem", left: "1rem" }}
    />
  )
}
