# STELLA

**[Open the website](https://cmu-agentic-library.github.io/stella-website/)** · **[中文官网](https://cmu-agentic-library.github.io/stella-website/zh/)** · [Benchmark code](https://github.com/CMU-Agentic-Library/ZenoBench)

STELLA tests how vision-language agents revise their plans as they explore a home.
The benchmark spans [60 household tasks](https://cmu-agentic-library.github.io/stella-website/#worlds), [43 robot skills](https://cmu-agentic-library.github.io/stella-website/#skill-library) and [5,490 episodes](https://cmu-agentic-library.github.io/stella-website/#project).

## One request, two plans

> Cover the pot of soup on the stove.

<p>
  <a href="https://cmu-agentic-library.github.io/stella-website/#demo-lid"><img src="assets/home/traces/lid-end.webp" width="49%" alt="Watch MALO cover the pot with its lid"></a>
  <a href="https://cmu-agentic-library.github.io/stella-website/#demo-plate"><img src="assets/home/traces/plate-end.webp" width="49%" alt="Watch MALO cover the pot with a plate"></a>
</p>

With the lid nearby, MALO covers the pot in **5 skill calls**.
Without a lid, MALO finds a plate, slides it to the counter edge and grips the rim to cover the pot in **19 skill calls**.
Select either illustration to watch the Isaac Sim recording or [see why both plans earn full credit](https://cmu-agentic-library.github.io/stella-website/#scoring).

**[Follow a 12-task dinner mission](https://cmu-agentic-library.github.io/stella-website/#tree-m12/deep/T29)** · [Compare three runs](https://cmu-agentic-library.github.io/stella-website/#mission-m12/deep/T29)

An occupied desk changes where MALO takes the homework and when it delivers a snack.
This unscored MuJoCo demo pairs a synchronized decision tree with recordings of a rule-based RGB-D controller.

## Local preview

```sh
bun tools/preview.mjs
```

Open [127.0.0.1:4173](http://127.0.0.1:4173/) or see the [contributor guide](docs/maintaining.md) for tests and media updates.

<details>
<summary>Nine scored recordings · GPT-6.3 Astra with ReAct</summary>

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

Scores describe individual runs.
Skill counts exclude naming, skill lookup and the finish signal.
See the [recording notes](docs/maintaining.md#recordings-and-scores) for playback and scoring details.

</details>
