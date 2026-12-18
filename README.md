# STELLA: A Benchmark and Skill Harness for Adaptive Long-Horizon Task Planning and Execution in VLM Agents

[Open STELLA](https://cmu-agentic-library.github.io/stella-website/) · [中文](https://cmu-agentic-library.github.io/stella-website/zh/) · [Benchmark repository](https://github.com/CMU-Agentic-Library/ZenoBench)

This repository contains the static STELLA website. Select a task number and a variant to view the instruction, scene images, scoring conditions and reference skill sequence. In the [skill browser](https://cmu-agentic-library.github.io/stella-website/#contracts), choose a group and a skill, or search by name.

## Simulation demos

[Watch the test episodes](https://cmu-agentic-library.github.io/stella-website/#demos) with GPT-6.3 Astra and ReAct. T07 replays recorded actions with Malo’s new finish. The robot observations and public responses come from the original run. The two T15 episodes show how the same request plays out with and without a pot lid. The checklist summarizes the actions. Use the timestamps to review the model’s public text and tool calls.

The videos use time compression. Each score belongs to the individual episode. The client reconnected during both T15 recordings. The simulator kept the episode state.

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
