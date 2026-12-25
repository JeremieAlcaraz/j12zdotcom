import type { AuthViewClassNames, SettingsCardClassNames } from '@daveyplate/better-auth-ui'

export const authViewClassNames: AuthViewClassNames = {
  base: 'w-full max-w-[44rem] overflow-hidden rounded-[1.75rem] border border-base-300/70 bg-base-100 shadow-[0_24px_70px_-38px_rgba(0,0,0,0.45)]',
  content: 'grid gap-6 px-6 pb-6 md:px-8 md:pb-8',
  header: 'grid gap-1 px-6 pt-6 md:px-8 md:pt-8',
  title: 'text-2xl font-bold tracking-tight text-base-content md:text-[2rem]',
  description: 'text-sm text-base-content/75 md:text-base',
  continueWith: 'flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-base-content/75',
  separator: 'bg-base-300/80',
  footer: 'justify-center px-6 pb-6 pt-0 text-sm md:px-8 md:pb-8',
  footerLink: 'font-semibold text-[var(--ds-primary-ink)] underline underline-offset-4 transition-colors hover:text-[var(--ds-text)]',
  form: {
    base: 'grid w-full gap-4 p-0',
    label: 'text-sm font-semibold text-base-content/80',
    input:
      'input input-bordered h-12 w-full rounded-xl border-base-300/80 bg-base-100/95 text-base-content placeholder:text-base-content/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_0_0_1px_rgba(255,255,255,0.08)] transition-all duration-200 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_0_1px_rgba(255,255,255,0.14)] focus:border-primary/70 focus:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_0_0_1px_rgba(255,255,255,0.24),0_0_0_4px_rgba(255,255,255,0.12)] focus:outline-none focus-visible:border-primary/65 focus-visible:ring-[2px] focus-visible:ring-primary/20',
    checkbox: 'checkbox checkbox-primary',
    icon: 'text-base-content/70',
    error: 'mt-1 text-xs font-medium text-error',
    button: 'btn h-12 w-full rounded-xl border-0 bg-primary text-primary-content shadow-[0_10px_24px_-14px_rgba(0,0,0,0.5)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary/90',
    primaryButton: 'btn h-12 w-full rounded-xl border-0 bg-primary text-primary-content shadow-[0_10px_24px_-14px_rgba(0,0,0,0.5)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary/90',
    secondaryButton: 'btn h-11 w-full rounded-xl border border-base-300 bg-base-100 text-base-content hover:bg-base-200',
    outlineButton: 'btn h-11 w-full rounded-xl border border-base-300 bg-base-100 text-base-content hover:bg-base-200',
    providerButton: 'btn h-11 w-full justify-start rounded-xl border border-base-300 bg-base-100 text-base-content hover:bg-base-200',
    forgotPasswordLink: 'text-sm font-medium text-[var(--ds-primary-ink)] underline underline-offset-4 transition-colors hover:text-[var(--ds-text)]',
    otpInputContainer: 'flex items-center justify-center gap-2',
    otpInput:
      'input input-bordered h-12 w-12 rounded-xl border-base-300/80 bg-base-100/95 text-center text-lg font-semibold text-base-content shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_0_0_1px_rgba(255,255,255,0.08)] transition-all duration-200 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_0_1px_rgba(255,255,255,0.14)] focus:border-primary/70 focus:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_0_0_1px_rgba(255,255,255,0.24),0_0_0_4px_rgba(255,255,255,0.12)] focus:outline-none focus-visible:border-primary/65 focus-visible:ring-[2px] focus-visible:ring-primary/20',
  },
}

/** Pages Connexion et Inscription : formulaire sans carte, voir ui/auth-page.css. */
export const authPageClassNames: AuthViewClassNames = {
  base: 'auth-form w-full max-w-none border-0 bg-transparent p-0 shadow-none',
  content: 'grid gap-0 p-0',
  header: 'p-0',
  continueWith: 'auth-form__or',
  separator: 'hidden',
  footer: 'auth-form__alt justify-center p-0',
  footerLink: 'soft-link',
  form: {
    base: 'grid w-full gap-5 p-0',
    label: 'auth-form__label',
    input: 'soft-field',
    error: 'auth-form__error',
    primaryButton: 'soft-button auth-form__submit',
    providerButton: 'soft-button soft-button--outline w-full',
    forgotPasswordLink: 'soft-link auth-form__forgot',
  },
}

export const authSettingsCardClassNames: SettingsCardClassNames = {
  base: 'rounded-2xl border border-base-300/70 bg-base-100 shadow-sm',
  header: 'grid gap-1 px-5 pt-5',
  title: 'text-base font-semibold text-base-content',
  description: 'text-sm text-base-content/75',
  instructions: 'px-5 text-xs text-base-content/75',
  content: 'grid gap-3 px-5 pb-4',
  footer: 'flex flex-wrap items-center gap-2 px-5 pb-5',
  label: 'text-sm font-medium text-base-content/80',
  input:
    'input input-bordered h-11 w-full rounded-xl border-base-300/80 bg-base-100/95 text-base-content placeholder:text-base-content/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_0_0_1px_rgba(255,255,255,0.08)] transition-all duration-200 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_0_1px_rgba(255,255,255,0.14)] focus:border-primary/70 focus:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_0_0_1px_rgba(255,255,255,0.24),0_0_0_4px_rgba(255,255,255,0.12)] focus:outline-none focus-visible:border-primary/65 focus-visible:ring-[2px] focus-visible:ring-primary/20',
  icon: 'text-base-content/60',
  checkbox: 'checkbox checkbox-primary',
  cell: 'rounded-xl border border-base-300/70 bg-base-100 p-3',
  button:
    'btn h-10 rounded-xl border-0 bg-primary text-primary-content shadow-[0_10px_24px_-14px_rgba(0,0,0,0.5)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary/90',
  primaryButton:
    'btn h-10 rounded-xl border-0 bg-primary text-primary-content shadow-[0_10px_24px_-14px_rgba(0,0,0,0.5)] transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary/90',
  secondaryButton: 'btn h-10 rounded-xl border border-base-300 bg-base-100 text-base-content hover:bg-base-200',
  outlineButton: 'btn h-10 rounded-xl border border-base-300 bg-base-100 text-base-content hover:bg-base-200',
  destructiveButton: 'btn h-10 rounded-xl border-0 bg-error text-error-content hover:bg-error/90',
  error: 'text-xs font-medium text-error',
  skeleton: 'animate-pulse rounded-xl bg-base-300/70',
}

export const authSettingsCardsClassNames = {
  cards: 'grid gap-4',
  card: authSettingsCardClassNames,
} as const
