# STELLA: A Benchmark and Skill Harness for Adaptive Long-Horizon Task Planning and Execution in VLM Agents

[Open STELLA](https://zenobench-task-level-replanning-2026.zihan-liu.chatgpt.site/) · [中文](https://zenobench-task-level-replanning-2026.zihan-liu.chatgpt.site/zh/) · [Benchmark repository](https://github.com/CMU-Agentic-Library/ZenoBench)

This repository contains the static STELLA website. Select a task number and a variant to view the instruction, scene images, scoring conditions and reference skill sequence.

## Local preview

From the repository root, run

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open the [English test catalog](http://127.0.0.1:8000/#tasks), [Chinese test catalog](http://127.0.0.1:8000/zh/#tasks) or [Chinese training catalog](http://127.0.0.1:8000/zh/training/#tasks).

## Site files

- `index.html`, `zh/index.html` and `zh/training/index.html` contain the pages and task cards.
- `assets/task-browser.js` and `assets/task-browser.css` control task selection and layout.
- `assets/` also contains the scene renders, skill contracts and downloadable data.

Serve the repository root directly. The site needs no build step and supports a project subdirectory such as `/stella-website/`. Keep the directory structure intact when deploying.
