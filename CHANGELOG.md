# Changelog

All notable changes to this module will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.2] — 2026-12-16

### Changed
- **Icons:** the class, the Overlord subclass, every feature, the *animate dead*
  spell and the Charnel Aura effects now use themed icons from Foundry's core
  icon set instead of the generic placeholder icons. Characters that already
  have these features keep their old icons until the items are re-added.

## [1.1.1] — 2026-12-16

### Fixed
- **Critical Spellcasting:** critical-failure damage for cantrips now includes
  cantrip scaling (e.g. *sacred flame* at level 5 rolls 4d8, not 2d8).
- **Critical Spellcasting:** for spells without damage, the card no longer
  tells you to roll critical damage below.
- **Animate Dead (Necromancer):** if the actor only has the standard *animate
  dead* spell, the shortcut now warns that the Necromancer version is missing
  instead of casting the standard spell.
- **Bloodlurk:** removed a stray 5etools tag from *Blood Splash*.

## [1.1.0] — 2026-12-16

### Fixed
- **Thralls:** portraits and tokens now use art bundled with the dnd5e system
  (they pointed at files from a local Plutonium install and at 5e.tools, so
  they were broken for everyone else).
- **Thralls:** creature type is now a real *Undead* (subtype "Thrall") instead of
  a custom text, so features that check for Undead work.
- **Thralls:** summoned thralls (Animate Thralls and *animate dead*) now use the
  necromancer's spell attack modifier and spell save DC, as the class requires.
- **Deadnaught:** the Warhammer attack no longer references a Plutonium-only
  roll-data path that made the roll fail.
- Stray 5etools tags (`@variantrule[...]`, `@item[...]`) in thrall text are now
  plain text; Plutonium flags, duplicated weapon properties and the author's
  user id were removed from the pack data.
- **Critical Spellcasting:** critical-failure damage now respects the cast's
  upcast level; save detection relies on dnd5e's roll type instead of the
  message text; the improved crit range (19+/18+) now also applies to spell
  attacks made by features such as Charnel Touch.
- **Animate Dead:** casting at higher levels summons two extra undead per
  level above 3, and the creatures are placed directly on cast. The feature
  shortcut always casts the Necromancer version even if the actor also has
  the standard spell.
- **Release workflow:** `module.json` now points its manifest at the latest
  release, so installed copies detect updates.
- Lichdom truesight uses the current dnd5e senses key.

### Added
- **Sacrificial Thralls** and **Undying Servitude** are now usable activities:
  the reaction spends the feature's use (Undying Servitude also rolls the
  `1 + 2 × level` healing), and a *Restore Use (Spell Slot)* activity expends a
  level 2+/3+ slot and restores the use automatically.
- Animate Thralls only offers stat blocks allowed at the necromancer's level
  (CR 1/4 at 2, CR 1 at 5, Deadnaught at 7, Bloodlurk at 9).
- English and Portuguese (Brazil) translations for every message the module
  shows; dialog relabels work in any client language.

## [1.0.1] — 2026-05-07

### Fixed
- Release workflow now compiles the LevelDB compendium packs in CI before
  zipping. The 1.0.0 release shipped empty compendiums because the
  workflow only zipped the YAML sources (which `.gitignore` excludes from
  the artifact via the `-x packs/_source/*` flag).

## [1.0.0] — 2026-05-07

Initial release. The Necromancer class and Overlord subclass from
*Valda's Spires of Secrets* (2024 ruleset) are fully playable from level 1
through level 20, with native dnd5e advancement, two compendium packs, and
JavaScript automation for the features whose UX requires it.
