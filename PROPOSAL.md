# Big reveal for Android 1.3.0: website proposal (DRAFT, 16 Dec 2026)

LOCAL ONLY. Nothing is pushed or deployed. The owner approves before anything goes live.

- Branch: `proposal/big-reveal-1.3.0`, worktree `C:\tracker\site-reveal-1.3.0`
- Based on the LIVE site, `origin/main` 2c1ca6d (privacy page for 1.3.0, 16 Dec). Note: the local `C:\tracker\Chessosaurus-site` main is at b9ee71d, 19 commits behind what is live, so it was not used as the base.
- Local preview: http://127.0.0.1:8742/features.html#lessons and http://127.0.0.1:8742/index.html
- Screenshots: `proposal-shots/` (desktop 1366 wide, phone 390 wide)

## What "the big reveal" is

The curtain section ("Lessons that grow with your child"): a leaf curtain with blurred lesson names, a "Peek at the 30+ lessons coming next" button, and behind it the lesson path (today's basics, then Levels 1 to 3) with the "More lessons" first-look clip (site-reveal cc7eaa1, 5 Dec; reworked and put live on 8 Dec, c31b757; on the Features page since 14 Dec). Until now everything behind the curtain said "coming". The reveal is the curtain opening: the lessons are now in the app.

## Changes, page by page

**features.html**
- The curtain is open when the page loads (the lesson path shows straight away, also without JavaScript). The button now hides and shows the list.
- Heading, intro, path text, clip caption and the three level tags say the lessons are in the app on Android, not coming. Level contents unchanged (they match the 37 lessons in 1.3.0).
- New section after the curtain: "Also new in the latest Android update", with four pictures from the 1.3.0 store screenshots (new lesson, Danger Radar, Dino trail to Junior Chessosaurus, grown-up checks), made small as WebP in `img/new-1.3.0/`.
- Page menu: "Coming lessons" is now "New lessons"; "Also new" added. Meta description and og:description no longer say "coming next".

**index.html** (the lessons band "One payment. Lessons that keep growing.", heading kept)
- Button, intro and the two rows changed from "being built / Coming" to "now in the app".

**home.js**: the curtain button's words. **style.css**: two small rules for the new list. The cache numbers on index and features go to 20261216.

**Not changed:** help, FAQ, grown-ups, privacy, about, shop, llms.txt, sitemaps. Every "iPhone and iPad: not available yet, but on the way" line stays.

## DRAFT: every new sentence, for the owner

Features page, curtain section
1. Heading: "30+ new chess lessons are now in the app."
2. "Chessosaurus already taught the basics, step by step. The new lessons go back over the basics, then go further: first wins, tactics and endgames. They are in the latest update on Google Play and the Amazon Appstore, included in your one-off purchase, with nothing more to buy. The iPhone and iPad version is on its way."
3. "All in the app now, on Android. The new levels go back over the basics, then go further."
4. Clip caption: "The new lesson list. Level 1 to Level 3, filmed in a test version of the app before release."
5. Level tags: "New: level 1", "New: level 2", "New: level 3".
6. "Levels 1 to 3 are in the latest update on Google Play and the Amazon Appstore. The iPhone and iPad version is on its way. Included in your one-off purchase, with nothing more to buy."
7. Button: "Hide the lesson list" / "Show the 30+ new lessons".
8. Hidden label for the blurred names: "Some of the new lessons".

Features page, new section
9. Heading: "Also new in the latest Android update"
10. "The update is out now on Google Play and the Amazon Appstore. As well as the new lessons, it brings:"
11. "Danger Radar: practice at spotting a piece that can be taken (in English)."
12. "From egg to Junior Chessosaurus: follow the Dino trail and your dino grows from an egg to a Junior Chessosaurus (in English)."
13. "New piece sets and boards: pick a set and the app can offer a board to match."
14. "A second language you can hear: the Dino games now talk, in a second language too if you like. No voice for that language? A grown-up can tap Install voice. Not every device has a voice for every language."
15. "Grown-up checks you choose: links, buying and sending ratings always ask a grown-up first. For other things, such as sharing or deleting a saved game, you choose which checks stay on."
16. "Faster screens: screens open faster, especially on slower devices."
17. Picture heading: "From the new update". Captions: "A new lesson, with a second language", "Danger Radar", "From egg to Junior Chessosaurus", "Grown-up checks you choose" (plus alt text for each picture).
18. Menu: "New lessons", "Also new". Meta description: "Everything in the Chessosaurus dinosaur chess app: Hint, lessons and 30+ new ones, puzzles, learning games, a second language, 2D and 3D boards."

Home page, lessons band
19. Button: "See the new lessons"
20. "Over 30 new lessons are now in the app on Google Play and the Amazon Appstore, with nothing more to buy. iPhone and iPad: on the way."
21. Rows: "From the start" (was "In it today") and "New now" (was "Coming").

## For the owner to decide

- The first-look clip was filmed on a test version on an iPhone (iPhone status bar at the top), and before release. It sits beside "All in the app now, on Android". Keep it, or swap it for the real Android 1.3.0 lesson-list screenshot?
- "Buying" in line 15 is Google Play only (the Amazon version has nothing to buy inside).
- Danger Radar and the egg-to-Junior journey are English only in the app, so the lines say "(in English)".

## Live lines that are now false for Android 1.3.0 (not changed here; help and FAQ wording for the owner)

These say a check always happens, but in 1.3.0 a grown-up can untick it (the store text and the grown-up checks screen show this; privacy.html was already updated on 16 Dec):
- help.html, "How do two children play on two devices?" (and the same text in its JSON-LD): "A grown-up check comes first, every time."
- faq.html, two-device play: "A grown-up check comes first, every time."
- grown-ups.html: "Starting a game on two devices always asks a grown-up."
- help.html "Delete all games" answer (and JSON-LD), and faq.html saved games: "Deleting one saved game always asks a grown-up first."
- faq.html "Skipping checks, and what always asks": the list includes sharing, two-device play and deleting a saved game. grown-ups.html "These always ask a grown-up, even if checks are skipped" includes "sharing the app or a game". The "skip checks for one dino or every dino" description may also be out of date now that there are tick boxes.
- faq.html picture alt text: "with a sum that takes 24 hours" (the store text was corrected to "a sum and a 24-hour wait").
