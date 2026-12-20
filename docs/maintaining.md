# Maintaining the STELLA website

[Website](https://cmu-agentic-library.github.io/stella-website/) · [中文官网](https://cmu-agentic-library.github.io/stella-website/zh/) · [Repository overview](../README.md)

## Preview and test

Serve the repository root as a static site.
The bundled Bun server supports the HTTP byte ranges the video players use for seeking.
Run these commands from the repository root in separate terminals, using Node 22 or newer for the tests.

```sh
bun tools/preview.mjs
```

```sh
node --test tools/*.test.mjs
```

1. Open the [dinner replay](http://127.0.0.1:4173/#overview). Jump to T15 and switch languages. Playback should resume at the same point.
2. Open [scoring in the method figure](http://127.0.0.1:4173/method.html?panel=score). The first visible panel should show the T15 score table.
3. Open [pick](http://127.0.0.1:4173/skills.html#contract_025) and change languages. Check that the same skill stays selected.
4. In the [task explorer](http://127.0.0.1:4173/catalog.html#tasks), select T01 and a variant. Check the training split and the [legacy T15 link](http://127.0.0.1:4173/#task-t15).

GitHub Pages serves the root of `main` under `/stella-website/`.
Use relative asset paths and keep `.nojekyll` in the root.

## Adaptive planning walkthrough

The English and Chinese landing pages share the same content and trace data.
Check both languages when editing the comparison or scoring examples.

- `#pipeline` pairs the T15 recordings. Keep counts tied to the recorded episodes in `content.js`.
- `#scoring` lets readers try the T15 rules. The choices illustrate possible outcomes and do not add observations to the results table.
- `#planning` links to the decision to use a plate and the action that exposes its rim. The five substitution examples point to catalog variants.
- `#overview` retains the 12-task replay. The project introduction is at `#project`.
- `#skill-library` groups the skills by activity. Choosing a skill opens `#skill-graph`, which shows two levels of connected skills. Hover over a branch to preview it or select it to follow the path. In the ReAct runs the model chooses the next call. The evaluator checks the scene independently of the graph.

## Recordings and scores

| Material | What the viewer sees | Source |
| --- | --- | --- |
| [Astra replays](https://cmu-agentic-library.github.io/stella-website/#gallery) | Nine runs with GPT-6.3 Astra + ReAct, with sampled Isaac Sim poses, accelerated tracking shots and camera input thumbnails | [Per-turn data and video](../assets/paired/) |
| [Original episodes](https://cmu-agentic-library.github.io/stella-website/#scores) | Cycles reenactments of nine Isaac Sim runs across eight tasks, with public model responses and tool calls | [Videos and transcripts](../assets/demos/) · [Scorecards](../assets/home/traces/scorecards.json) |
| [Dinner chapters](https://cmu-agentic-library.github.io/stella-website/#overview) | Twelve independent reference runs with assisted carrying, each starting from a fresh scene | [Chapter metadata and clips](../assets/home/chapters/) |
| [Archived dinner mission](https://cmu-agentic-library.github.io/stella-website/#mission-m12/deep) | Three continuous MuJoCo runs of 12 tasks each, with a rule-based RGB-D controller | [25 fps videos and timelines](../assets/home/m12/tree-media/) · [Comparison index](../assets/home/m12/data/index.json) |
| [Illustrated walkthroughs](https://cmu-agentic-library.github.io/stella-website/#mission-dinner) | Blender reconstructions linked to individual recorded turns | [Scenes](../assets/home/film/) · [Story mappings](../assets/home/stories.js) |

For scored episodes, the highest matching final-state tier for the recorded layout determines the score.
If no tier matches, the score is zero.
**Independent reruns** are under [assets/paired](../assets/paired). Each run used a new GPT-6.3 Astra + ReAct session with the original seed and layout, under the `sticky/benchmark` profile. The two seed 18 T15 sessions predate the other seven seed 10 reruns. Each follow video uses poses sampled from its own simulation. The three WebP views for each turn are compressed copies of the Isaac Sim head and wrist inputs. The public model text and tool name belong to that turn. Video time is accelerated, while the comparison table uses harness wall time. Different simulator revisions and shared GPU loads limit direct time comparisons.

A link such as [T02](https://cmu-agentic-library.github.io/stella-website/#run-stack) selects a rerun. Its `run.json` pairs the run IDs, seed, layout, counts and scores. Keep the timestamps, camera views, call status and video together when updating a run. Run `node --test tools/reruns.test.mjs` to check the pairs. Keep credentials, system prompts and raw request logs out of the public site.

**Original recordings** are under [assets/demos](../assets/demos). The videos use accelerated playback and captions summarize the decisions.
For T07, `originalRun` identifies the Astra session that produced the scores and `recording` identifies a separate execution of its saved actions. Use the Astra session ID for the comparison table.
The nine archive videos follow the archived turn timing. A new simulation executes the recorded skill calls and captures the robot, articulated links and objects. Cycles renders the head and both wrist cameras at turn boundaries, plus the moving follow camera. New poses, contacts and viewpoints may differ from the original observations. The captions, tool calls and scores refer to the original runs. See [replay metadata](../assets/demos/replay.json) for status differences by turn.

For T27, selecting fresh parking poses changed the outcome of the first slide and grasp. For the reconstruction we prioritize the recorded base pose among available candidates and use the original search budget in candidates. The simulator still checks and executes each motion. The archive score describes the original experiment. The current planner can produce different results.

The opening player combines separate scripted examples on a 30-minute timeline. Its language switch links to `#tree-m12/dinner/<elapsed seconds>`. The chapter index contains the task, layout, seed, playback rate, result and skill timestamps. Never pool these examples with the Astra scores or the continuous MuJoCo mission. The standalone skill animations are illustrations.

After changing chapter videos or timing, run `python3 tools/dinner-stills.py` with FFmpeg installed. Check the four selected timestamps per chapter in `SCENES`. The first supplies the chapter thumbnail. The other three appear on hover. The script also captures one frame halfway through each skill for the timeline and skill menu.

The opening tree follows the chapter timestamps. Its skill thumbnails seek within the selected chapter. The other branches preview adjacent chapters and their recorded actions. The background is an unscored montage of 16 clips from the dinner and Astra replays. Rebuild it with `python3 tools/dinner-wall.py` after replacing any source clip. Test pause and reduced motion with the still poster.

The [breakfast interaction](https://cmu-agentic-library.github.io/stella-website/#question) uses a Blender Cycles close-up of the microwave in the test kitchen.
Its [25 full-scene frames](../assets/home/hinge/) show the pot and lid in the `microwave_holds_pot` layout.
The hinge travels from 0 to 1.4 radians. The decision changes at frame 12.
The original run used a button. The updated replay follows its timestamps with a pull handle and an extended search budget for the door movement. The rice-container reenactment uses the archived base pose and the logged candidate counts to reproduce the failed attempts.
Both T15 recordings use seed 18 and retain simulator state across a client reconnect.

The illustrated T15 sequence uses staged actions and retargeted MuJoCo reference motion from seed 10.
The dinner, morning and play walkthroughs connect separate episodes, each with its own initial state and score.
Each continuous MuJoCo recording preserves the scene across tasks.
Its completion counter reflects the simulation’s own final checks.

The M12 player also shows demo points, separate from STELLA evaluation.
Each completed task adds 100 points and each recorded controller call during a task costs one point.
An observation counts as a call, while switching plans carries no extra charge.
The opening survey and closing commands are outside the task intervals.
Intervals include their start frame and exclude their end frame, so the next task can incur a cost on the same frame as a completion.
Both players reconstruct this display from the [recorded timelines](../assets/home/m12/tree-media/) and [point calculation](../assets/home/m12/points.js).
The sum in the Isaac Sim score sheet covers only the selected episodes.

## Updating assets

Run generators only when refreshing media.
They write derived files and require Node, FFmpeg, ffprobe and cwebp.
Review the generated diff before committing.

### Scored episodes and skills

Use a clean [ZenoBench checkout](https://github.com/CMU-Agentic-Library/ZenoBench) at the revision you intend to publish.
The first script reads the working tree and the second reads a Git commit.

```sh
node tools/prepare-landing.mjs ../ZenoBench
node tools/prepare-missions.mjs ../ZenoBench HEAD
```

- Register each episode’s layout, seed, score and key actions in [content.js](../assets/home/content.js).
  Supply its MP4, poster and timed transcript, then remove any superseded preview.
- Keep the nine-row table in the [README](../README.md) aligned with the recordings.
  The scorecard generator finds each row by its `#demo-` link and checks the seed, score, skill calls and model calls.
- Update [Chinese skill labels](../tools/skill-labels.zh.json) when a skill changes.
  The [skill sequence](../assets/home/traces/skills.json) tracks the benchmark skill library.
  Refresh both contract downloads, both skill pages and the method figures together.
  Run `node --test tools/research.test.mjs` to check skill IDs, graph relations and policy counts.
- Use `--graph-only` with the first script to rebuild the graph alone.
  Use `--posters-only` to refresh film posters and smaller versions while skipping transcript frame extraction.

### Continuous dinner mission

The published website already includes the three web recordings.
Regeneration requires a separate M12 export directory with `results.json` and the `deep_10`, `tall_17` and `full_10` run folders.
Each folder supplies the uncut follow video, observation images, timeline, policy log and audit.
Set `M12_RUNS` to that directory.

```sh
node tools/prepare-m12-tree.mjs "${M12_RUNS:?Set M12_RUNS to the source runs directory}"
node tools/prepare-m12.mjs "$M12_RUNS"
node tools/prepare-m12-tree.mjs "$M12_RUNS" --check
```

The final command checks frame counts, keyframes, image sheets and timing against the original logs without writing files.
On localhost the comparison player can use the full-resolution `follow.mp4` files.
Git excludes these optional masters.

### Reference pages

[Robot skills](../skills.html) and [How STELLA works](../method.html) each have a separate page in both languages. Link directly to the appropriate document to avoid loading task data. The legacy catalog redirects for skill, method and evaluation links run before the task template is parsed.

### Task catalogs

The [test](../catalog.html) and [training](../training/index.html) catalogs have matching pages under `zh/`.
Their [test image manifest](../assets/renders/current-v6/manifest.json) and [training image manifest](../assets/training-renders/manifest.json) record seeds and checksums for the initial layouts.
Keep task, variant and contract links working in both languages when changing [the task browser](../assets/task-browser.js).

### GT skill sequences

Run `python tools/export-gt.py /path/to/ZenoBench` with the benchmark Python environment.
Use `--check` to verify a release without writing files.
The exporter checks the example calls in both languages against `episode.catalog.reference_steps` at each render seed.
It embeds the list of valid seeds and any alternate calls directly in each catalog.
Changing the seed updates the sequence and download. The scene images stay on the example seed.

The T07 handle images show a separate prototype check and a replay of its saved poses.
The original microwave uses a door key. The download preserves the benchmark calls in `steps`
and keeps the prototype actions in `manual_door_preview`. These annotations do not contribute
calls, scores or recorded results.

### Wall clearance in follow videos

In earlier simulations the wall finish extended beyond the collision surface. A close-up in each affected passage reconstructs the original physical boundary from the shell. The camera cut changes the view and the visible wall profile. It preserves the measured robot transforms. Head and wrist inputs, model responses, task scores and timestamps remain unchanged. These recordings predate the new wall colliders.

[Frame ranges](../assets/home/clearance.json) identify each cut in the full videos. The [previous release](https://github.com/CMU-Agentic-Library/stella-website/tree/4541926e0301f57be65f19b5afd26b01b107f98e/assets) retains the original views. The microwave and return-to-stove shorts also use new camera angles to avoid blocked views.
