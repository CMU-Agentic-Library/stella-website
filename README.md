# STELLA: A Skill-Based Testbed for Evaluating Long-Horizon Adaptation in Vision-Language Agents

**[Open the website](https://cmu-agentic-library.github.io/stella-website/)** · **[中文官网](https://cmu-agentic-library.github.io/stella-website/zh/)** · [Benchmark code](https://github.com/CMU-Agentic-Library/ZenoBench)

**Can a robot change its plan and still achieve the user's goal?** STELLA evaluates adaptive planning in long-horizon mobile manipulation. Vision-language agents use [43 robot skills](https://cmu-agentic-library.github.io/stella-website/#skill-library) across [60 tasks, 549 variants and 5,490 episodes](https://cmu-agentic-library.github.io/stella-website/#worlds) in separate training and test homes.

## Research contributions

1. **Context-dependent functional adaptation.** Agents choose objects, destinations and procedures that preserve user intent as constraints change. [Compare two T15 runs](https://cmu-agentic-library.github.io/stella-website/#pipeline).
2. **Feasibility-aware evaluation of solution quality.** Each layout ranks outcomes according to available resources and constraints. Multiple solutions may earn full credit. [Try the scoring rules](https://cmu-agentic-library.github.io/stella-website/#scoring).
3. **Paired evaluation of semantic adaptation and physical recovery.** In each of [96 pairs of test variants](https://cmu-agentic-library.github.io/stella-website/#planning), one variant adds a manipulation prerequisite to the same planning problem. Both use the same harness of 43 composable robot skills.

## One request, two plans

> The soup will sit a while before we eat. Cover the pot of soup on the stove.

<p>
  <a href="https://cmu-agentic-library.github.io/stella-website/#demo-lid"><img src="assets/home/traces/lid-end.webp" width="49%" alt="Watch MALO cover the pot with its lid"></a>
  <a href="https://cmu-agentic-library.github.io/stella-website/#demo-plate"><img src="assets/home/traces/plate-end.webp" width="49%" alt="Watch MALO cover the pot with a plate"></a>
</p>

Both original [T15 runs](https://cmu-agentic-library.github.io/stella-website/#pipeline) use GPT-6.3 Astra with ReAct in Isaac Sim, seed 18. The lid run took 5 skill calls and the plate run took 19. Each earned 1.0.

- **Goal preservation.** The soup must be covered. The instruction leaves the choice of cover open.
- **Functional substitution.** Selecting a plate when the lid is missing changes the plan. Sliding the plate to expose its rim solves a local grasp problem. [Watch the two decisions](https://cmu-agentic-library.github.io/stella-website/#planning).
- **Feasibility-aware scoring.** Covering the soup with a plate earns 1.0 when the lid is missing and 0.6 when the lid is free beside the stove. [Try the scoring rules](https://cmu-agentic-library.github.io/stella-website/#scoring).

The [Skill Sequence](https://cmu-agentic-library.github.io/stella-website/#skill-graph) section shows how actions can follow or replace one another. In the ReAct recordings the VLM selects each call and its arguments. The evaluator checks the resulting scene against the layout's scoring tiers.

## From tasks to evaluation

[Task explorer](https://cmu-agentic-library.github.io/stella-website/catalog.html) · [Robot skills](https://cmu-agentic-library.github.io/stella-website/skills.html)

[Explore the method figure](https://cmu-agentic-library.github.io/stella-website/method.html) to see how scene construction, skill contracts, adaptive planning and evaluation fit together. Switch between task-level and action-level adaptation to compare decisions from the same pot-covering or can-disposal run. The five excerpts show selected calls from three recorded episodes.

[Episode replays](https://cmu-agentic-library.github.io/stella-website/#gallery) show individual outcomes. [Full benchmark results and more real-world evaluation](https://cmu-agentic-library.github.io/stella-website/#results) are coming soon.

## Dinner replay

[Watch the 30-minute replay](https://cmu-agentic-library.github.io/stella-website/#overview) or [jump to the missing lid](https://cmu-agentic-library.github.io/stella-website/#tree-m12/dinner/1026).
The player links twelve Isaac Sim reference runs rendered in Blender Cycles. Each task starts from a fresh scene and uses assisted carrying. The timeline and skill log follow the chapter recordings. These examples do not contribute to Astra scores.

## Local preview

```sh
bun tools/preview.mjs
```

Open [127.0.0.1:4173](http://127.0.0.1:4173/) or see the [contributor guide](docs/maintaining.md) for tests and media updates.

<details>
<summary>Nine original runs · GPT-6.3 Astra with ReAct</summary>

| Episode | Seed | Task score | Skill calls | Model calls |
| --- | ---: | ---: | ---: | ---: |
| [T15 · Use the pot lid](https://cmu-agentic-library.github.io/stella-website/#demo-lid) | 18 | 1.0 | 5 | 7 |
| [T15 · Use a plate instead](https://cmu-agentic-library.github.io/stella-website/#demo-plate) | 18 | 1.0 | 19 | 24 |
| [T02 · Stack two blocks](https://cmu-agentic-library.github.io/stella-website/#demo-stack) | 10 | 1.0 | 5 | 8 |
| [T08 · Wipe the island](https://cmu-agentic-library.github.io/stella-website/#demo-wipe) | 10 | 1.0 | 5 | 7 |
| [T01 · Make room to read](https://cmu-agentic-library.github.io/stella-website/#demo-book) | 10 | 0.6 | 7 | 9 |
| [T10 · Which can is empty?](https://cmu-agentic-library.github.io/stella-website/#demo-can) | 10 | 1.0 | 7 | 10 |
| [T24 · A snack before dinner](https://cmu-agentic-library.github.io/stella-website/#demo-snack) | 10 | 1.0 | 13 | 16 |
| [T27 · When a grasp fails](https://cmu-agentic-library.github.io/stella-website/#demo-fridge) | 10 | 0.0 | 50 | 53 |

Scores describe individual runs.
Skill counts exclude naming, skill lookup and the finish signal.
The videos reconstruct MALO’s head, wrist and follow cameras in Blender Cycles. The agent responses and scores come from the archived runs. The new views show the current house and can differ from the images the agent saw.

The [archived continuous MuJoCo runs](https://cmu-agentic-library.github.io/stella-website/#mission-m12/deep) use a rule-based RGB-D controller and a separate points system.

The scene viewer follows the Deep, Tall and Full task orders using 36 room views and 156 details from corresponding STELLA layouts. The four short films are slideshows. Cabinet cutaways reveal shelf contents. Changing the playback order reuses the same independent reference chapters. Only the original MuJoCo footage shows continuous execution.

See the [recording notes](docs/maintaining.md#recordings-and-scores) for playback and scoring details.

</details>

## Independent Astra reruns

[Compare all nine runs](https://cmu-agentic-library.github.io/stella-website/#gallery). Each rerun used fresh observations in Isaac Sim and the original layout and seed. The follow videos reconstruct the measured poses in Blender Cycles. Select a turn for the corresponding head and wrist inputs. Each comparison covers one run per version. The two T15 reruns were recorded earlier, before further navigation and scene changes.

| Episode | Seed | Original score | Rerun score | Skills | Model calls | Elapsed (s) |
|---|---:|---:|---:|---:|---:|---:|
| [T01 · Deliver the book](https://cmu-agentic-library.github.io/stella-website/#run-book) | 10 | 0.6 | 0.6 | 7 | 9 | 715.9 |
| [T02 · Stack the blocks](https://cmu-agentic-library.github.io/stella-website/#run-stack) | 10 | 1.0 | 1.0 | 6 | 9 | 252.8 |
| [T07 · Heat and serve breakfast](https://cmu-agentic-library.github.io/stella-website/#run-breakfast) | 10 | — | 0.3 | 39 | 44 | 1418.7 |
| [T08 · Wipe the island](https://cmu-agentic-library.github.io/stella-website/#run-wipe) | 10 | 1.0 | 1.0 | 5 | 7 | 300.7 |
| [T10 · Discard the empty can](https://cmu-agentic-library.github.io/stella-website/#run-can) | 10 | 1.0 | 1.0 | 10 | 12 | 1801.0 |
| [T15 · Lid available](https://cmu-agentic-library.github.io/stella-website/#run-lid) | 18 | 1.0 | 1.0 | 5 | 7 | 258.1 |
| [T15 · Lid missing](https://cmu-agentic-library.github.io/stella-website/#run-plate) | 18 | 1.0 | 1.0 | 39 | 43 | 2491.5 |
| [T24 · Deliver a snack](https://cmu-agentic-library.github.io/stella-website/#run-snack) | 10 | 1.0 | 1.0 | 14 | 17 | 1834.5 |
| [T27 · Store the leftovers](https://cmu-agentic-library.github.io/stella-website/#run-fridge) | 10 | 0.0 | 1.0 | 37 | 40 | 1399.4 |

On [T07](https://cmu-agentic-library.github.io/stella-website/#run-breakfast), the updated task requires delivery. Astra served the bowl cold on the west dining table. The run initially scored 0.0 with only the east table enabled. Rechecking the recorded pose with both dining tables enabled gives 0.3. Earlier heat-only scores are not comparable.

On [T27](https://cmu-agentic-library.github.io/stella-website/#run-fridge), the agent pulled the box closer on turn 32 and lifted it on turn 33 after nine failed grasps. It put the box on the refrigerator shelf and closed the door. The [original trial](https://cmu-agentic-library.github.io/stella-website/#demo-fridge) ended with the box still on the table. These two trials alone cannot explain the change in outcome.

### T15 reruns

Select [lid available](https://cmu-agentic-library.github.io/stella-website/#run-lid) or [lid missing](https://cmu-agentic-library.github.io/stella-website/#run-plate) for two independent GPT-6.3 Astra + ReAct runs on seed 18. The original recordings and scores remain available. The new videos are accelerated Cycles reconstructions from measured poses. Per-turn thumbnails show the Isaac Sim head and wrist inputs alongside the agent's public responses. Skill counts include failed calls and retries and exclude naming. Each condition was run once per version, with changes to the scene, navigation and GPU load.

[Replay notes](docs/maintaining.md#wall-clearance-in-follow-videos) document the close-ups at wall boundaries and link to the original footage.
