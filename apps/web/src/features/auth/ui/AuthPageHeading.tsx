import { authViewClassNames } from './auth-ui.theme'

/** En-tête de la carte sur une page entière : même apparence que l'en-tête par défaut, avec un vrai h1. */
export const AuthPageHeading = ({ title, description }: { title?: string; description?: string }) => (
  <>
    <h1 className={authViewClassNames.title}>{title}</h1>
    {description && <p className={authViewClassNames.description}>{description}</p>}
  </>
)
