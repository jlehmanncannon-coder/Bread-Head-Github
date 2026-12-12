# progression

Habits (skills by doing), Feats (challenges), Regional Standing (reputation), and unlocks as queryable facts.
No XP, no levels, no grind. Spec: `design/systems.md` 15; data `progression.json`, `honor.json effects.unlocks`.

## Plain data

`ProgressionState {habits{id: count}, ranks{id: 0..3}, feats{id: {progress, done, tags}}, standing{region},
unlocks[], last_standing_day}`.

## API

- `recordActivity(data, s, activity, {bus})`: the one entry point. Activities are the `ProgressActivity` union in
  `ports.ts` (damage survived, meals, sprint/swim metres, focus used, brawls, lockpicks, robberies, skinning,
  Palaver, Fibs, rough acts, parlour games, agency escapes, mansions, bounties, lawful jobs, help encounters,
  crimes, or a generic `{type:'feat', key, amount?, tag?}`).
- `attachProgression(bus, data, s)`: listens for `progression_activity` (integration emits it, translating other
  modules' events), `camp_upgraded`, `gunplay.gilded_hour_start` (Cool Head) and `agency.escaped` (Slippery).
- Habits: `habitRank`, `capBonuses` (feed `player.setCapBonus`), and reads: `peltFloor`, `lockpickTimeMult`,
  `tillRobberySeconds`, `fibPlausibilityBonus`, `struggleStrength`, `roughDailyCap`.
- Feats: `FEAT_RULES` (targets for all 38, from the ids; the data's reward table does not exist, so rewards are
  `<reward_type>:<feat_id>`), `advanceFeats`.
- Standing: `addStanding`, `standingOf`, `decayStanding(day)` (heals 1/day toward 0), `standingEffects`
  (Palaver +-20, shop discount +-5%, unique jobs at 50). The economy reads standing through its `standing` port.
- Unlocks: `noteDecencyBand(s, band, honorUnlocks)`, `chapterUnlocks(data, chapter)`, `listUnlocks`, `hasUnlock(fact)`.
  Fact names: `habit:<id>:<reward>`, `<reward_type>:<feat_id>`, honor ids (`outfit_white_hat`, `perk_good_word`),
  `chapter:camp_relocation`, `chapter:small_banks`, `chapter:gilded_limited`, `chapter:wire_home_tiers:N`.

## Events

Emits `skill_unlocked {habit, rank, reward}`, `challenge_progressed {feat, progress, target}`,
`challenge_completed {feat, category, reward}`. Input event declared here: `progression_activity`.
