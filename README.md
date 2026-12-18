# STELLA: A Benchmark and Skill Harness for Adaptive Long-Horizon Task Planning and Execution in VLM Agents

[Open STELLA](https://cmu-agentic-library.github.io/stella-website/) · [中文](https://cmu-agentic-library.github.io/stella-website/zh/) · [Benchmark repository](https://github.com/CMU-Agentic-Library/ZenoBench)

This repository contains the static STELLA website. Select a task number and a variant to view the instruction, scene images, scoring conditions and reference skill sequence. In the [skill browser](https://cmu-agentic-library.github.io/stella-website/#contracts), choose a group and a skill, or search by name.

## Local preview

From the repository root, run

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open the [English test catalog](http://127.0.0.1:8000/#tasks), [Chinese test catalog](http://127.0.0.1:8000/zh/#tasks), [English training catalog](http://127.0.0.1:8000/training/#tasks) or [Chinese training catalog](http://127.0.0.1:8000/zh/training/#tasks).

## Site files

- `index.html`, `training/index.html`, `zh/index.html` and `zh/training/index.html` contain the pages and task cards.
- `assets/task-browser.js` and `assets/skills.js` control task and skill selection.
- `assets/paper.css` and `assets/task-browser.css` style the site. The Outfit font is bundled with its [license](assets/fonts/OFL.txt).
- `assets/` also contains the scene renders, skill contracts and downloadable data.

Serve the repository root directly. The site needs no build step and supports a project subdirectory such as `/stella-website/`. Keep the directory structure intact when deploying.
