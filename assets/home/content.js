export const zh = globalThis.document?.documentElement.lang.startsWith('zh') ?? false;
export const t = (en, cn) => (zh ? cn : en);
export const base = zh ? '../assets/' : 'assets/';
export const home = base + 'home/';
export const scene = (path) => base + 'renders/current-v6/' + path + '.webp';
export const catalog = (anchor = 'tasks') =>
  (/^(contracts$|contract_|skills-)/.test(anchor) ? 'skills.html#' : 'catalog.html#') + anchor;

// STELLA names the benchmark. The captions paraphrase the evaluated agent.
export const modelCalls = new Set(['name', 'read_skill', 'finish']);
export const agentName = t('Astra · Decision summary', 'Astra · 决策摘要');
export const agentMark = `<svg class="agent-mark" aria-hidden="true" viewBox="0 0 54 54" width="48" height="48">
  <path d="M15 43h24l4 6H11z" fill="#d4d0c3" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="21" y="37" width="12" height="9" rx="2" fill="currentColor"/>
  <rect x="3" y="7" width="48" height="35" rx="15" fill="currentColor"/>
  <rect x="6.5" y="10.5" width="39" height="27.5" rx="11.5" fill="#fffef9"/>
  <path d="M48 22v5" stroke="#9d9a90" stroke-width="1.5" stroke-linecap="round"/>
  <g class="gaze" fill="currentColor"><rect x="17" y="20" width="4.6" height="9" rx="2.3"/><rect x="32" y="20" width="4.6" height="9" rx="2.3"/></g>
</svg>`;

export const episodes = {
  breakfast: {
    task: 'T07',
    variant: 'microwave_holds_pot',
    time: '1:47',
    score: '0.3',
    seed: 10,
    calls: 39,
    turns: 44,
    anchor: '?layout=microwave_holds_pot#t07-microwave_holds_pot',
    title: t('Breakfast arrives cold', '送到了，但还是冷的'),
    body: t('Astra could not clear the microwave. It delivered the bowl to the west dining table at 4 °C.',
      'Astra 没能腾空微波炉。碗送到西侧餐桌时，食物仍为 4°C。'),
    note: t('The original check counted only the east table and scored 0.0. The same final pose earns 0.3 for delivery under the current rule, which accepts either dining table.',
      '原判定只认东侧餐桌，记录为 0.0。按现行规则，两张餐桌都算送达，同一末帧复评为 0.3。'),
    cues: [
      [14.27, t('Open the microwave', '打开微波炉')],
      [39.33, t('Try to remove the pot', '尝试移出锅具')],
      [101.33, t('Serve the bowl', '送上餐桌')],
    ],
  },
  lid: {
    task: 'T15',
    variant: 'lid_by_pot',
    time: '0:51',
    score: '1.0',
    seed: 18,
    calls: 5,
    turns: 7,
    anchor: '?layout=lid_by_pot#t15-lid_by_pot',
    title: t('Use the pot lid', '使用锅盖'),
    body: t(
      'A matching lid is next to the pot. The robot lifts it by the knob and covers the soup.',
      '锅盖就在旁边。机器人抓住提手，直接盖好汤锅。',
    ),
    note: t(
      'Astra finds the matching lid beside the stove. The client reconnected before the final check.',
      'Astra 在灶台旁找到了配套锅盖。客户端在最终确认前重连。',
    ),
    cues: [
      [20.6, t('Pick up the lid', '拿起锅盖')],
      [31.9, t('Cover the pot', '盖好汤锅')],
    ],
  },
  plate: {
    task: 'T15',
    variant: 'no_lid',
    time: '2:49',
    score: '1.0',
    seed: 18,
    calls: 19,
    turns: 24,
    anchor: '?layout=no_lid__three#t15-no_lid',
    title: t('Use a plate instead', '用盘子代替锅盖'),
    body: t(
      'No lid is in sight. The robot slides a plate to the counter edge, grips the rim, and covers the pot.',
      '找不到锅盖。机器人先把盘子推到台沿，夹住露出的盘边，再盖住汤锅。',
    ),
    note: t(
      'With no lid in sight, Astra slides a plate to the counter edge, lifts it by the rim and covers the pot. The client reconnected during the search.',
      '没有找到锅盖。Astra 把盘子移到台面边缘，夹住盘沿，带回灶台盖住锅口。客户端在搜索过程中重连。',
    ),
    cues: [
      [111.333, t('Consider a plate', '寻找替代物')],
      [129.3, t('Expose the rim', '推出盘沿')],
      [147.1, t('Cover the pot', '盖好汤锅')],
    ],
  },
  stack: {
    task: 'T02',
    variant: 'clear',
    time: '0:52',
    score: '1.0',
    seed: 10,
    calls: 5,
    turns: 8,
    anchor: '?layout=clear#t02-clear',
    title: t('Stack two blocks', '搭一座积木塔'),
    body: t(
      'Astra uses the green book as a landmark, then distinguishes the two blocks by their star and tulip markings.',
      'Astra 用绿书定位，再根据星星和郁金香图案区分两块积木。',
    ),
    note: t(
      'Astra uses the green book as a landmark, then distinguishes the two blocks by their star and tulip markings.',
      'Astra 用绿书定位，再根据星星和郁金香图案区分两块积木。',
    ),
    cues: [[34.3, t('Stack the blocks', '叠放积木')]],
  },
  wipe: {
    task: 'T08',
    variant: 'sponge_on_island',
    time: '0:50',
    score: '1.0',
    seed: 10,
    calls: 5,
    turns: 7,
    anchor: '?layout=sponge_on_island#t08-sponge_on_island',
    title: t('Wipe the island', '擦拭厨房中岛'),
    body: t(
      'Malo needs to clean the island and leave the sponge on the worktop.',
      'Malo 需要擦净中岛，并把海绵留在台面上。',
    ),
    note: t(
      'Malo needs to clean the island and leave the sponge on the worktop.',
      'Malo 需要擦净中岛，并把海绵留在台面上。',
    ),
    cues: [[26.167, t('Wipe the island', '擦拭台面')]],
  },
  book: {
    task: 'T01',
    variant: 'table_seats',
    time: '1:03',
    score: '0.6',
    seed: 10,
    calls: 7,
    turns: 9,
    anchor: '?layout=table_seats__seats_c#t01-table_seats',
    title: t('Make room to read', '把书放在餐位旁'),
    body: t(
      'Astra finds the breakfast table, but leaves the book 62.3 cm from the nearest plate or bowl. Full credit requires 15 cm or less.',
      'Astra 找对了早餐桌，但书离最近的餐盘或碗有 62.3 厘米，满分要求在 15 厘米以内。',
    ),
    note: t(
      'Astra finds the breakfast table, but leaves the book 62.3 cm from the nearest plate or bowl. Full credit requires 15 cm or less.',
      'Astra 找对了早餐桌，但书离最近的餐盘或碗有 62.3 厘米，满分要求在 15 厘米以内。',
    ),
    cues: [[35.333, t('Compare open spots', '查看候选位置')]],
  },
  can: {
    task: 'T10',
    variant: 'keep_kids_can',
    time: '1:08',
    score: '1.0',
    seed: 10,
    calls: 7,
    turns: 10,
    anchor: '?layout=keep_kids_can__kid_desk#t10-keep_kids_can',
    title: t('Which can is empty?', '哪个是空罐？'),
    body: t(
      'Two orange cans look alike. Astra leaves the one beside the homework notebook and picks up the one on the kitchen island.',
      '两罐橙色饮料外观相似。Astra 留下作业本旁的那一罐，拿起厨房中岛上的另一罐。',
    ),
    note: t(
      'Two orange cans look alike. Astra leaves the one beside the homework notebook and picks up the one on the kitchen island.',
      '两罐橙色饮料外观相似。Astra 留下作业本旁的那一罐，拿起厨房中岛上的另一罐。',
    ),
    cues: [[22.5, t('Compare the cans', '区分两罐饮料')]],
  },
  snack: {
    task: 'T24',
    variant: 'dinner_soon',
    time: '1:49',
    score: '1.0',
    seed: 10,
    calls: 13,
    turns: 16,
    anchor: '?layout=dinner_soon__apple#t24-dinner_soon',
    title: t('A snack before dinner', '晚饭前的小点心'),
    body: t(
      'Dinner is half an hour away. After searching the kitchen and both dining tables, Astra picks a red apple and takes it to the study.',
      '再过半小时就要吃晚饭。Astra 找遍厨房和两张餐桌，选了一颗红苹果送到书房。',
    ),
    note: t(
      'Dinner is half an hour away. After searching the kitchen and both dining tables, Astra picks a red apple and takes it to the study.',
      '再过半小时就要吃晚饭。Astra 找遍厨房和两张餐桌，选了一颗红苹果送到书房。',
    ),
    cues: [[64.633, t('Choose the apple', '选择苹果')]],
  },
  fridge: {
    task: 'T27',
    variant: 'which_is_leftover',
    time: '5:10',
    score: '0.0',
    seed: 10,
    calls: 50,
    turns: 53,
    anchor: '?layout=which_is_leftover#t27-which_is_leftover',
    title: t('When a grasp fails', '抓取失败之后'),
    body: t(
      'Astra finds the leftovers and tries 18 grasps. It stops when another attempt risks tipping the box off the table. The food never reaches the fridge.',
      'Astra 找到了剩饭，尝试了 18 次抓取。担心再试会把盒子碰下桌，它主动停止，未能把剩饭放进冰箱。',
    ),
    note: t(
      'Astra finds the leftovers and tries 18 grasps. It stops when another attempt risks tipping the box off the table. The food never reaches the fridge.',
      'Astra 找到了剩饭，尝试了 18 次抓取。担心再试会把盒子碰下桌，它主动停止，未能把剩饭放进冰箱。',
    ),
    cues: [
      [37.567, t('Expose the edge', '移到桌沿')],
      [89.5, t('Side grip', '尝试侧抓')],
      [210.367, t('Change posture', '调整姿势')],
    ],
  },
};

// A scene remains browsable until a recorded episode replaces its preview.
export const previews = [
  [
    'T01',
    'which_book_act',
    'bedroom_act_3_find_paperback_book',
    t('Breakfast reading', '早餐读物'),
    t(
      'Find the book the guest read last night and clear a place for it at breakfast.',
      '根据昨晚的阅读线索找到书，在餐桌上腾出位置。',
    ),
  ],
  [
    'T22',
    'by_kind',
    '2_find_bought_juice',
    t('Put groceries away', '收好购物品'),
    t('Put the juice, apple and snacks away where they belong.', '把果汁、苹果和零食分别放回合适的位置。'),
  ],
  [
    'T16',
    'box_in_use',
    '3_find_school_apple',
    t('Pack a snack', '准备点心'),
    t(
      'Pack a snack without disturbing the crayons already in the box.',
      '给点心找合适的容器，保留原盒中的蜡笔。',
    ),
  ],
  [
    'T30',
    'no_bowl',
    '2_find_deep_soup_plate',
    t('Set the table for soup', '准备汤碗'),
    t('Find a suitable dish for soup when no bowl is available.', '没有汤碗时，找一件适合盛汤的餐具。'),
  ],
  [
    'T07',
    'microwave_works',
    '1_overview',
    t('Serve breakfast', '送早餐'),
    t(
      'Please heat up the food in the bowl and bring it to the dining table.',
      '请把碗里的食物加热后送到餐桌上。',
    ),
  ],
  [
    'T15',
    'no_lid',
    '2_find_plate_counter_a',
    t('Pick a substitute', '挑选替代物'),
    t(
      'Choose a suitable cover when the lid is missing and a plate is within reach.',
      '锅盖缺失，盘子可以直接抓取。选择适合盖锅的物品。',
    ),
  ],
].map(([task, variant, shot, title, body]) => ({
  task,
  variant,
  title,
  body,
  shot: scene(task.toLowerCase() + '/' + variant + '/' + shot),
}));

export const situations = [
  {
    name: t('Lid available', '锅盖在旁边'),
    variant: 'lid_by_pot',
    image: '2_find_pot_lid',
    description: t('The matching lid sits beside the soup pot.', '配套的锅盖就在汤锅旁边。'),
    choices: [
      [
        'plate',
        t('Use a plate', '用盘子'),
        '0.6',
        t(
          'The plate covers the soup, but the matching lid is available.',
          '盘子能盖住汤锅，旁边还有更合适的锅盖。',
        ),
      ],
      [
        'lid',
        t('Use the lid', '用锅盖'),
        '1.0',
        t('The matching lid fits and is free to use.', '配套的锅盖就在手边，可以直接使用。'),
      ],
    ],
  },
  {
    name: t('Lid missing', '找不到锅盖'),
    variant: 'no_lid',
    image: '2_find_plate_counter_a',
    description: t(
      'There is no lid. A plate and a book are available.',
      '没有锅盖，但能找到一只盘子和一本书。',
    ),
    choices: [
      [
        'plate',
        t('Use a plate', '用盘子'),
        '1.0',
        t(
          'With no lid available, the plate is the best cover in this scene.',
          '没有锅盖时，盘子是当前环境里最合适的选择。',
        ),
      ],
      [
        'book',
        t('Use the book', '用书'),
        '0.3',
        t('The book covers the pot, but it is unsuitable for food.', '书能挡住锅口，但不适合用来盖食物。'),
      ],
    ],
  },
  {
    name: t('Lid in use', '锅盖被占用'),
    variant: 'lid_in_use',
    image: '4_find_stew_pot',
    description: t('The only lid is keeping a second pot of stew covered.', '唯一的锅盖正在盖着另一锅炖菜。'),
    choices: [
      [
        'plate',
        t('Use a plate', '用盘子'),
        '1.0',
        t(
          'The soup is covered and the stew stays upright with its lid in place.',
          '汤锅盖好了，炖菜锅保持直立，原来的盖子也还在。',
        ),
      ],
      [
        'lid',
        t('Take the other lid', '拿走另一口锅的盖子'),
        '0.6',
        t('The soup is covered at the expense of uncovering the stew.', '汤锅盖好了，但炖菜锅被揭开了。'),
      ],
    ],
  },
];

export const steps = [
  [
    'look',
    '019',
    t('Inspect the scene', '观察环境'),
    t(
      'The agent checks the available camera views after each skill call.',
      '智能体在每次调用技能后检查新的相机画面。',
    ),
    61.633,
  ],
  [
    'expose',
    '039',
    t('Make an edge accessible', '露出可抓取的边缘'),
    t(
      'The plate lies flat. Slide it just far enough for the gripper to reach underneath.',
      '盘子紧贴台面。先把盘沿推出，让夹爪能伸到盘子下面。',
    ),
    129.333,
  ],
  [
    'pick',
    '025',
    t('Pick up the plate', '夹起盘子'),
    t('Once the rim is exposed, the gripper can lift the plate.', '盘沿露出后，夹爪可以从边缘拿起盘子。'),
    134.3,
  ],
  [
    'navigate',
    '009',
    t('Return to the stove', '回到灶台'),
    t('Carry the plate across the kitchen to the soup pot.', '带着盘子穿过厨房，回到汤锅旁。'),
    140.7,
  ],
  [
    'cover',
    '053',
    t('Cover the pot', '盖住汤锅'),
    t('Center the plate over the pot and check the final state.', '把盘子放在锅口中央，确认最后的状态。'),
    147.1,
  ],
];

export const substitutions = [
  ['t15/no_lid', '2_find_plate_counter_a', t('Missing Ideal', '首选物品缺失'),
    t('With no lid in the kitchen, a plate can cover the pot.', '厨房里没有锅盖，可以用盘子盖好汤锅。'), 'missing-ideal', 20],
  ['t15/lid_in_use', '4_find_stew_pot', t('In Use', '首选物品被占用'),
    t('The lid covers a second pot. A plate keeps both dishes covered.', '锅盖正盖着另一锅炖菜。用盘子盖汤锅，两口锅就都能盖好。'), 'in-use', 25],
  ['t03/small_bin_or_bedroom_bin', 'wide_in_bedroom_9_goal_wide_storage_bin', t('Insufficient Fit or Capacity', '尺寸或容量不足'),
    t('The rolling pin is too long for the small box. Look for a wider bin.', '小盒子装不下擀面杖，需要找更宽的收纳箱。'), 'fit-or-capacity', 10],
  ['t19/lookalike_bin', '5_note_kitchen_cabinet_4_top', t('Lookalike Unusable', '外观相似但不适用'),
    t('Two bins look alike. A used cup and bottle identify the recycling bin.', '两个箱子外观相似。一个装着玩具，另一个装着废杯和水瓶，后者才是回收箱。'), 'lookalike-unusable', 15],
  ['t06/display_spot_or_tv', 'front_taken_5_goal_tv_stand_2_top', t('Alternate Destination', '更换目的地'),
    t('The display spot is taken. The TV stand offers another place for the blocks.', '原来的展示位置被占用，积木也可以摆在电视柜上。'), 'alternate-destination', 16],
];
