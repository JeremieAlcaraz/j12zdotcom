import type { AuthViewClassNames } from '@daveyplate/better-auth-ui'

export const authViewClassNames: AuthViewClassNames = {
  base: 'w-full',
  content: 'card border border-base-300 bg-base-100/95 shadow-xl backdrop-blur-sm',
  header: 'card-body gap-1 pb-2',
  title: 'text-2xl font-bold text-base-content',
  description: 'text-sm text-base-content/70',
  continueWith: 'text-xs uppercase tracking-wide text-base-content/50',
  separator: 'text-xs uppercase tracking-wide text-base-content/50',
  footer: 'card-body pt-0',
  footerLink: 'link link-primary font-semibold underline-offset-4',
  form: {
    base: 'card-body grid gap-4 pt-2',
    label: 'text-sm font-medium text-base-content/80',
    input: 'input input-bordered w-full bg-base-100 text-base-content',
    checkbox: 'checkbox checkbox-primary',
    icon: 'text-base-content/70',
    error: 'mt-1 text-sm text-error',
    button: 'btn btn-primary w-full',
    primaryButton: 'btn btn-primary w-full',
    secondaryButton: 'btn btn-outline w-full',
    outlineButton: 'btn btn-ghost w-full',
    providerButton: 'btn btn-outline w-full justify-start',
    forgotPasswordLink: 'link link-primary text-sm',
    otpInputContainer: 'flex items-center justify-center gap-2',
    otpInput: 'input input-bordered h-12 w-12 text-center text-lg font-semibold',
  },
}
