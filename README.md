# STELLA: A Benchmark and Skill Harness for Adaptive Long-Horizon Task Planning and Execution in VLM Agents

[Open STELLA](https://cmu-agentic-library.github.io/stella-website/) · [中文](https://cmu-agentic-library.github.io/stella-website/zh/) · [Benchmark repository](https://github.com/CMU-Agentic-Library/ZenoBench)

This repository contains the static STELLA website. Select a task number and a variant to view the instruction, scene images, scoring conditions and reference skill sequence. In the [skill browser](https://cmu-agentic-library.github.io/stella-website/#contracts), choose a group and a skill, or search by name.

## Simulation demos

[Watch the test episodes](https://cmu-agentic-library.github.io/stella-website/#demos) with GPT-6.3 Astra and ReAct. Select a clip to jump to a key action, review the model’s public responses and tool calls, or open the matching task layout. The two T15 clips show the same request with and without a pot lid.

| Episode | Seed | Task score | Skill calls | Model calls |
| --- | ---: | ---: | ---: | ---: |
| [T07 · Switch to the stove](https://cmu-agentic-library.github.io/stella-website/#demo-breakfast) | 10 | 1.0 | 13 | 15 |
| [T15 · Use the pot lid](https://cmu-agentic-library.github.io/stella-website/#demo-lid) | 18 | 1.0 | 5 | 7 |
| [T15 · Use a plate instead](https://cmu-agentic-library.github.io/stella-website/#demo-plate) | 18 | 1.0 | 19 | 24 |
| [T02 · Stack two blocks](https://cmu-agentic-library.github.io/stella-website/#demo-stack) | 10 | 1.0 | 5 | 8 |
| [T08 · Wipe the island](https://cmu-agentic-library.github.io/stella-website/#demo-wipe) | 10 | 1.0 | 5 | 7 |
| [T01 · Make room to read](https://cmu-agentic-library.github.io/stella-website/#demo-book) | 10 | 0.6 | 7 | 9 |
| [T10 · Which can is empty?](https://cmu-agentic-library.github.io/stella-website/#demo-can) | 10 | 1.0 | 7 | 10 |
| [T24 · A snack before dinner](https://cmu-agentic-library.github.io/stella-website/#demo-snack) | 10 | 1.0 | 13 | 16 |
| [T27 · When a grasp fails](https://cmu-agentic-library.github.io/stella-website/#demo-fridge) | 10 | 0.0 | 50 | 53 |

These are selected examples. Scores and call counts describe individual runs. Skill counts exclude naming, skill lookup and the finish signal. Playback is sped up and the checklist summarizes the actions.

T07 replays recorded actions with Malo’s updated finish. The observations and public responses come from the original run. The client reconnected during both T15 recordings. The simulator kept the episode state.

- `assets/demos/` contains the videos, posters, timed transcripts and player.
- The [test](assets/renders/current-v6/manifest.json) and [training](assets/training-renders/manifest.json) manifests list the sample seeds and SHA-256 hashes for 3,256 and 2,816 images respectively. Each gallery shows the initial scene, objects, destinations and relevant details for one layout in the updated house. The reference actions use the same seed.

## Local preview

From the repository root, run

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open the [homepage](http://127.0.0.1:8000/), [Chinese homepage](http://127.0.0.1:8000/zh/), [English test catalog](http://127.0.0.1:8000/#tasks), [Chinese test catalog](http://127.0.0.1:8000/zh/#tasks), [English training catalog](http://127.0.0.1:8000/training/#tasks) or [Chinese training catalog](http://127.0.0.1:8000/zh/training/#tasks).

For timestamp seeking, use a local server that supports HTTP byte ranges or open the deployed site.

### Continuous dinner mission

The [English homepage](http://127.0.0.1:4173/) and [Chinese homepage](http://127.0.0.1:4173/zh/) open with one continuous 12-task MuJoCo recording.
Start a local preview with byte-range support for the timeline and decision links.

```sh
bun tools/preview.mjs
```

The follow camera, head-camera images and action history come from the same run and use its 25 fps clock.
The highlighted path follows the RGB-D rule-based controller.
Captions summarize its logged choices.
The side branches show completed tasks and other tasks the scheduler marked ready.
A dimmed original plan records a change of plan, without implying the controller executed both alternatives.
The final completion count reports the simulation's own checks and is separate from STELLA scores.

- [Desk occupied](http://127.0.0.1:4173/#tree-m12/deep) opens by default.
  [Watch the book pickup](http://127.0.0.1:4173/#tree-m12/deep/T26/f1600) to see MALO park before raising its arm, carry the book close and lower its arm before leaving.
  In [T29](http://127.0.0.1:4173/#tree-m12/deep/T29), the controller moves homework to another desk, advances T25 and defers T24.
  In [T15](http://127.0.0.1:4173/#tree-m12/deep/T15), it uses a plate to cover the pot after finding no lid.
- Select `tall` or `full` in the URL, or switch recordings in the footer, to compare the same task in another opening.
  Task numbers follow each run's actual order.
  Task links start just before the decision.
  Append `/start`, `/choice`, `/action` or a recorded frame such as `/f1600` to choose a precise point.
- Auto speed keeps turns and arm movements at 1× and speeds up straight travel to 4× empty or 2× while carrying an object.
  Select 1× for original timing, or scrub in either direction to reconstruct the tree at that frame.
  Only the selected recording loads a video.

The compressed camera videos, two image sheets per recording and timelines live in `assets/home/m12/tree-media/`.
Run the playback tests with Node 22 or newer.
Regeneration additionally requires the source recordings, FFmpeg, ffprobe and cwebp.
The generator accepts a runs directory and defaults to `../工程/dinner12/runs/`.
The check command validates the existing exports against the controller logs, frame counts, keyframes and final task audits without writing files.

```sh
node --test tools/m12-tree.test.mjs
node tools/prepare-m12-tree.mjs ../工程/dinner12/runs
node tools/prepare-m12-tree.mjs --check
```

The [comparison player](http://127.0.0.1:4173/zh/#mission-m12) and the mission tree share the three full-length web recordings.
Switching between the two views preserves the current frame.
The [76-second book pickup and delivery](assets/home/m12/motion.mp4) shows the arm movements and turns at normal speed.
Run `node tools/prepare-m12.mjs` with the same inputs to regenerate the comparison index, thumbnails and observations in `assets/home/m12/data/`.
The player also uses full-resolution exports on localhost when available.
Those optional `follow.mp4` files stay out of Git.

## Site files

- `index.html` and `zh/index.html` are the English and Chinese landing pages. Existing task, variant and contract links forward to `catalog.html` or `zh/catalog.html`, preserving the selected layout.
- `training/index.html` and `zh/training/index.html` contain the training catalogs.
- `assets/home/` contains shared landing page styles, scripts and optimized previews. The gallery clips are excerpts from the corresponding recordings in `assets/demos/`. The complete recordings and their transcripts remain available in the player.
- `assets/home/content.js` lists published recordings and pending scene previews separately. When adding a recording, link its exact layout, seed, score and key actions, supply an MP4 preview and WebP poster with the same stem, then remove the corresponding scene preview.
- The mission menu also offers three editorial missions connecting nine separate Isaac Sim recordings across eight tasks.
  The dinner story moves from covering the soup to serving a snack, wiping the island and putting leftovers away.
  Link to `#mission-dinner`, `#mission-morning` or `#mission-play` to start with the illustrated plan.
  Each plan opens its first recording automatically unless playback is paused.
  Select a task name or a still on a dim branch to jump to that part of the tree.
  The agent’s decision summary sits between the mission and the tree.
  Scenes and recorded turns appear as the selected task progresses.
  A blocked plan dims in place and a new path grows from the same decision point.
  Select the obstacle to replay the change, or use the turn menu to jump to a scene.
  Link to `#replan-plate`, `#replan-breakfast` or `#replan-fridge` to start just before a change of plan.
  The tree uses one video player and supports manual stepping with reduced motion.
  The introductory camera move for dinner ends at the opening T15 camera pose.
  Each task starts from its own recorded state and has a separate score.
  No continuous mission execution or overall mission score is implied.
  Use `#episode-plate`, `#episode-lid`, `#episode-breakfast` or `#episode-fridge` to link directly to a recording.
  The first T15 story condenses 24 turns and 19 skill calls into nine scenes.
  Each scene in `assets/home/stories.js` anchors a zero-based turn in the original.
  “Your Robot Use Agent” identifies the role under evaluation. STELLA is the benchmark.
  The captions summarize decisions. Select the model timestamp to see the recorded response.
  The dashed fork opens another recording, a skill relation or a scoring condition.
  The small thumbnails open sampled turns in the original video.
  Use the turn menu to inspect any recorded response and action.
- The score panel reads `assets/home/traces/scorecards.json`.
  The generator resolves each task, variant and seed to its exact layout and reads its ordered goal tiers.
  The highest matching final-state tier determines the score, with zero for no match.
  Selecting a different condition shows its predicate without changing the recorded result.
- The [skill graph](http://127.0.0.1:8000/#graph-pick) follows 43 skills and 115 authored relations in the benchmark's `skill_library`.
  The graph data link identifies the latest available revision for this directory in the source checkout.
  The catalog pages retain their own release of the skill contracts, which differs in membership.
  Follow a first-level edge to preview its next choices, or use the path above the graph to return.
  Paired illustrations can come from different runs or different times in one run.
  Each verb links to original examples when available.
- The [illustrated library](http://127.0.0.1:8000/#skill-library) organizes skills into five families.
  Hover or focus a verb for its short Blender illustration, then select it to open the graph.
  On touch screens, tap once to preview and again to explore.
  A single video element fetches only the active preview.
  Pausing motion leaves the still image visible.
  The three shots in the [breakfast example](http://127.0.0.1:8000/#question) link to the original pick, open and heat calls.
- Blender scenes in `assets/home/film/` and `assets/home/skills/` are illustrations.
  T15 combines retargeted local MuJoCo reference motion (seed 10) with staged actions.
  Both scored T15 recordings use seed 18 in Isaac Sim.
  The other scenes use staged reconstructions.
  `assets/home/hinge/` contains 25 door positions for the interactive T07 example.
  Sampled geometry checks cover selected meshes and poses only.
  They do not establish dynamic feasibility or new scores.
- `assets/task-browser.js` and `assets/skills.js` control task and skill selection.
- `assets/paper.css` and `assets/task-browser.css` style the site. The Outfit font is bundled with its [license](assets/fonts/OFL.txt).
- `assets/` also contains the scene renders, skill contracts and downloadable data.

Serve the repository root directly. The site needs no build step and supports a project subdirectory such as `/stella-website/`. Keep the directory structure intact when deploying.

## Refreshing the homepage media

Run the following commands from the website root with Node, FFmpeg, cwebp and a clean local benchmark checkout.
They read the benchmark skill library, the original recordings and the existing Blender films.

```sh
node tools/prepare-landing.mjs ../ZenoBench
node tools/prepare-missions.mjs ../ZenoBench origin/main
```

The first script rebuilds the run index, frame sheets, Chinese graph labels from `tools/skill-labels.zh.json`, decision and result posters, thumbnails and mobile video variants.
Append `--graph-only` to update just the graph or `--posters-only` to skip extraction from the original recordings.
The second script checks the story mapping, published demo table, scoring conditions and skill relations against a committed benchmark revision, then writes the scorecards.
Use the revision matching your benchmark working tree.
If a skill or condition changes, update the translation file before regenerating.
After replacing a Blender film, update its WebP poster and any projected coordinates before rebuilding the smaller versions.
