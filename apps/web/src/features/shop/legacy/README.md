# Shop Legacy Namespace

This directory stores the previous shop implementation (grid, product cards, sidebar filters, and related filter models) while the new pastel experience is migrated incrementally.

Goals:
- Keep current behavior stable during migration.
- Prevent V1 and V2 code from being mixed in the same files.
- Allow explicit removal once V2 is fully wired and validated.

Notes:
- `@features/shop/ui/EquipmentGrid.astro`, `@features/shop/ui/EquipmentCard.astro`, and
  `@features/shop/ui/EquipmentFiltersSidebar.astro` are temporary compatibility wrappers that
  forward to this namespace.
- New development should import legacy assets explicitly from `@features/shop/legacy/...`.
