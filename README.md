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

Open the [English test catalog](http://127.0.0.1:8000/#tasks), [Chinese test catalog](http://127.0.0.1:8000/zh/#tasks), [English training catalog](http://127.0.0.1:8000/training/#tasks) or [Chinese training catalog](http://127.0.0.1:8000/zh/training/#tasks).

For timestamp seeking, use a local server that supports HTTP byte ranges or open the deployed site.

## Site files

- `index.html`, `training/index.html`, `zh/index.html` and `zh/training/index.html` contain the pages and task cards.
- `assets/task-browser.js` and `assets/skills.js` control task and skill selection.
- `assets/paper.css` and `assets/task-browser.css` style the site. The Outfit font is bundled with its [license](assets/fonts/OFL.txt).
- `assets/` also contains the scene renders, skill contracts and downloadable data.

Serve the repository root directly. The site needs no build step and supports a project subdirectory such as `/stella-website/`. Keep the directory structure intact when deploying.
