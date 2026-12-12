# Rules for every writer on the Off the Rails story expansion

## Canon (read first, in full)
- /mnt/project-files/story-v2/repo-canon/BRIEF.md (the game brief; wins over everything)
- /mnt/project-files/story-v2/repo-canon/bible.md (tone, comedy rules, Cover, honor, Habit Checks, Plunketted loop, FOCUS, endings, naming rules, SCRIPT FORMAT and CHOICE block format in section 10)
- /mnt/project-files/story-v2/repo-canon/characters.md (the cast)
- /mnt/project-files/story-v2/repo-canon/plot.md (chapters and the 67 outlined missions)
- One or two scripted examples in /mnt/project-files/story-v2/repo-canon/missions/ch1/ (match their format, length and quality exactly)
- jokes.md and barks.json in the same folder (gag bank; reuse running gags, don't repeat lines)

This is the canon. Hero is "Cash" Calloway (Cornelius Phineas Harrowgate IV). Gang: the Grim Particulars. Railroad: Harrowgate Transcontinental. Agency: Plunkett National Detective Agency ("We Never Nap"). Villain: Uncle Thaddeus Harrowgate and Ironside. City: Grand Terminus. Do not use anything from any earlier draft's names (Dusty Hoof, Vanderhoof, Sundown Seven, Copperline, Pembys, Port Calloway, etc.).

## Scale
The owner wants the story to beat the biggest open-world westerns on size: 112 main missions in total (the repo outlines 67; 45 new ones are being added across chapters), full comedic dialogue trees for every mission, and 700+ named speaking characters across the game.

## Salvage
An earlier draft with a different cast lives in /mnt/project-files/story/ (dialogue/, side/, cast/). You may mine it for jokes, gags, set-piece beats and scene ideas, but every name, place and character must be converted to this canon. Never copy its names.

## Originality
Genre parody only. No names, characters, locations, scripts, dialogue or signature mechanics from any existing game, film or show. No real brands, companies or historical people. Follow bible.md's tone and Do/Don't table and naming rules (section 9). PG-13.

## Format
- Mission scripts: exactly the bible.md section 10 format (header table, numbered cutscenes and objectives, fail conditions, optional and ambient lines, Cover / honor table, rewards, notes for builders), with `[HABIT CHECK: refined / rough | delta]` markers and at least one fenced ```choice block (valid YAML subset, unique ids `<mission_id>.<slug>`). Aim for at least two choices per mission and 1,500 to 2,500 words per mission. Use Cover deltas from bible 6.1 and the three standard Cover answers (6.6).
- New missions: ids `ch<N>_<slug>` that don't collide with plot.md. Also write a plot.md-style outline block for each new mission (giver, start, summary, showcases, Cover/honor, best joke) and say exactly where it slots in the chapter order (after which existing mission id) and what unlocks it.
- New named speaking characters: give each an id `chr_<firstname or nickname>` that doesn't exist in characters.md, and list them in a table at the end of your output file(s): | id | Name | Role | Region / location | Voice note | First appears |. Do not reuse a first name of any character in characters.md. Check your names against characters.md before using them.

## Files
- Your output folder is given in your task. /mnt/project-files is a shared network mount: draft in /tmp/<your-name>/, then `cp` finished files into your output folder, put a trailing slash on /mnt/project-files/ paths, never search the whole mount, and re-read the head of each file about ten seconds after copying. Write only your assigned files. Do not run git.
- Final reply to whoever started you (under 200 words): files written, mission ids and titles, number of new named characters, canon additions or contradictions you had to resolve, anything unfinished.
