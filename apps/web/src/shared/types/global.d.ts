// Permet à tsc de résoudre les imports `.astro` sans le plugin de langage Astro.
// Le vrai typage est assuré par `astro check` (via le language server).
declare module '*.astro' {
  import type { AstroComponentFactory } from 'astro/runtime/server/index.js'
  const component: AstroComponentFactory
  export default component
}

declare module '*.svg' {
  import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
  const content: AstroComponentFactory;
  export default content;
}
