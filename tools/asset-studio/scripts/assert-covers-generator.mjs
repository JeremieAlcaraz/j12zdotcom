// TODO: refaire le générateur de covers selon la nouvelle charte graphique, puis retirer cet arrêt.
if (process.env.COVERS_GENERATOR !== '1') {
  console.error(
    '[covers:generate] Générateur désactivé : il écraserait les dessins faits à la main. ' +
      'Voir .agents/skills/create-event/SKILL.md, section 5.'
  )
  process.exit(1)
}
