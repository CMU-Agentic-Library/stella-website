import { t } from './content.js';

// The index identifies a turn in the original recording. Labels and captions are
// summaries written for the exhibit. They are never substituted into the transcript.
const step = (turn, film, label, line) => ({ turn, film, label, line });
export const stories = {
  plate: {
    title: t('Cover the pot.', '盖好汤锅。'),
    graph: 'pick',
    focus: 8,
    change: {
      after: 4,
      search: t('Look for a lid', '找锅盖'),
      blocked: t('No lid found', '没找到锅盖'),
      recovery: t('Use a plate', '改用餐盘'),
      decision: t('Choose the plate', '选用白盘'),
      at: 1.32,
      turn: 16,
      from: t('Pot lid', '锅盖'),
      to: t('Plate', '餐盘'),
      line: t(
        'Another plate, but no lid. I’ll check if I can use this plate to cover the pot.',
        '这边也只有盘子，没找到锅盖。我查一下，能不能用白盘盖住锅口。',
      ),
    },
    steps: [
      step(
        0,
        'scan',
        t('Find the pot', '找到汤锅'),
        t('I’ll find the soup pot on the stove and look for its lid.', '先去灶台找到汤锅，再找配套的锅盖。'),
      ),
      step(
        2,
        'island',
        t('Scan the island', '查看中岛'),
        t(
          'There’s a book on the island. I’ll keep looking for the lid.',
          '中岛上有一本书。我再看看厨房里有没有配套的锅盖。',
        ),
      ),
      step(
        4,
        'cupboard',
        t('Open a cabinet', '打开橱柜'),
        t(
          'The room scan missed the lid. I’ll open the green cabinet and check both shelves.',
          '房间里没看见锅盖。打开绿色柜门，看看里面的两层。',
        ),
      ),
      step(
        8,
        'shelves',
        t('Check shelves', '查找隔层'),
        t(
          'The next cabinet has a bowl on top. I’ll check the lower shelf too.',
          '另一个柜子的上层有个碗。我再看看下层。',
        ),
      ),
      step(
        15,
        'counter',
        t('Check the counter', '查看北侧台面'),
        t(
          'I found a plate on the west counter. I’ll check the north counter for the lid.',
          '西侧台面上有个白盘。我再看看北边有没有配套的锅盖。',
        ),
      ),
      step(
        19,
        'push',
        t('Slide the plate', '推出盘沿'),
        t(
          'The plate lies flat. I’ll slide it just far enough to get a finger underneath.',
          '盘子平贴着台面。我先把它推到台沿，给夹爪留出空间。',
        ),
      ),
      step(
        20,
        'rim',
        t('Grip the rim', '夹住盘沿'),
        t(
          'The rim sticks out now. I can pinch it from both sides and lift.',
          '现在盘沿伸出来了，可以从上下两侧夹住，再把它抬起来。',
        ),
      ),
      step(
        21,
        'returning',
        t('Carry it back', '端回灶台'),
        t('The plate is secure. I’ll carry it back to the pot on the stove.', '夹稳了。我把盘子端回灶台。'),
      ),
      step(
        22,
        'seal',
        t('Cover the pot', '盖好汤锅'),
        t(
          'I’ll center the plate on the rim and let go once it rests on the pot.',
          '把盘子对准锅口，等它稳稳地落在锅沿上再松开。',
        ),
      ),
    ],
    outcome: t(
      'The plate covers the soup. With no lid in this kitchen, that earns full credit.',
      '白盘盖住了汤锅。这个布局里没有锅盖，用盘子就能拿满分。',
    ),
  },
  breakfast: {
    title: t('Heat breakfast.', '热一碗燕麦粥。'),
    graph: 'heat',
    focus: 1,
    change: {
      after: 1,
      search: t('Microwave', '用微波炉'),
      blocked: t('Pot inside', '里面有锅'),
      recovery: t('Use the stove', '改用灶台'),
      decision: t('Close the door', '关上炉门'),
      at: 1.16,
      turn: 10,
      from: t('Microwave', '微波炉'),
      to: t('Stove', '灶台'),
      line: t(
        'There’s a metal pot inside. I’ll leave it there, close the door and try the stove.',
        '里面有一口金属锅。把锅留在原处，关好炉门，改用灶台。',
      ),
    },
    steps: [
      step(
        7,
        'bowl',
        t('Get bowl', '拿碗'),
        t(
          'I’ll carry the oatmeal in one hand so I can open the microwave with the other.',
          '我先用一只手端起燕麦粥，留出另一只手开微波炉门。',
        ),
      ),
      step(
        9,
        'open',
        t('Open door', '开门'),
        t('I’ll check what’s inside before putting the bowl in.', '加热之前，先看看微波炉里面有没有东西。'),
      ),
      step(
        13,
        'heat',
        t('Use stove', '用灶台'),
        t(
          'There’s a free burner. I can warm the oatmeal here, then switch it off.',
          '灶台上有空位。我在这里把燕麦粥热好，再关火。',
        ),
      ),
    ],
    outcome: t(
      'The oatmeal is warm, the stove is off and the pot is still in the microwave.',
      '燕麦粥热好了，炉灶已关，微波炉里的锅留在原位。',
    ),
  },
  stack: {
    title: t('Stack the blocks.', '叠好积木。'),
    graph: 'stack',
    focus: 2,
    steps: [
      step(
        3,
        'book',
        t('Find tulip', '找花朵'),
        t(
          'Which block goes on top? The green book marks the one with a tulip.',
          '哪块积木该放在上面？绿书旁边有一块印着郁金香。',
        ),
      ),
      step(
        4,
        'grasp',
        t('Grip block', '抓积木'),
        t('A grip from above leaves the bottom clear for stacking.', '从上方夹住花朵积木，让底面空出来。'),
      ),
      step(
        6,
        'stack',
        t('Stack', '叠放'),
        t(
          'I’ll line up the tulip block over the star block, then release it.',
          '把花朵积木对准星星积木的顶面，放稳后再松开。',
        ),
      ),
    ],
    outcome: t(
      'The tulip block stands on the star block after the gripper lets go.',
      '夹爪松开后，花朵积木稳稳地叠在星星积木上。',
    ),
  },
  fridge: {
    title: t('Save the leftovers.', '收好剩菜。'),
    graph: 'pick',
    focus: 1,
    change: {
      after: 0,
      search: t('Direct grip', '直接抓取'),
      blocked: t('Grip missed', '没抓住'),
      recovery: t('Slide first', '先推到边缘'),
      decision: t('Try a new grip', '换个抓法'),
      at: 1.82,
      turn: 6,
      from: t('Grip', '直接抓'),
      to: t('Slide', '先推移'),
      line: t(
        'I missed the box. If I slide it to the edge, I might get a better grip.',
        '夹爪空了。把餐盒移到桌沿，也许能换个角度抓。',
      ),
    },
    steps: [
      step(
        5,
        'miss',
        t('Try grip', '尝试抓取'),
        t(
          'Dinner’s over. I’ll grab the rice with my left hand and keep my right free for the fridge.',
          '晚饭吃完了。我用左手拿剩饭，右手留着开冰箱。',
        ),
      ),
      step(
        6,
        'nudge',
        t('Slide box', '推餐盒'),
        t(
          'I’ll nudge the box toward the edge so I can reach underneath.',
          '第一次没夹住。把餐盒往桌沿推一点，夹爪就有空间了。',
        ),
      ),
      step(
        7,
        'retry',
        t('Retry', '再试'),
        t(
          'The rim is easier to reach now. I’ll try lifting the box again.',
          '现在能碰到盒沿了。我再试一次。',
        ),
      ),
      step(
        52,
        'edge',
        t('Stop', '停止'),
        t(
          'One more push could tip the box off the table. I’ll stop here.',
          '再推餐盒可能就要掉下去了。我先停手。',
        ),
      ),
    ],
    outcome: t(
      'After 18 grasp attempts, the box is still on the table. The leftovers never reach the fridge.',
      '尝试抓取 18 次，餐盒仍在桌上，没能放进冰箱。',
    ),
  },
  can: {
    title: t('Toss the empty can.', '扔掉空罐。'),
    graph: 'drop',
    focus: 2,
    steps: [
      step(
        1,
        'homework',
        t('Compare', '辨认'),
        t(
          'Two orange cans look alike. The child’s drink is the one beside the homework.',
          '两罐橙色饮料一模一样。作业本旁边那罐是孩子的，要留下。',
        ),
      ),
      step(
        5,
        'select',
        t('Pick can', '拿空罐'),
        t(
          'I’ll take the can on the kitchen island and leave the child’s drink alone.',
          '厨房中岛上还有一罐。我拿这个，把孩子的饮料留下。',
        ),
      ),
      step(
        7,
        'discard',
        t('Drop in bin', '扔进桶'),
        t(
          'I’ll let go over the bin and check that the can landed inside.',
          '对准垃圾桶松开夹爪，再看看罐子落在哪里。',
        ),
      ),
    ],
    outcome: t(
      'The empty can is in the bin. The child’s drink is still beside the homework.',
      '空罐进了垃圾桶。孩子的饮料还在作业本旁边。',
    ),
  },
  wipe: {
    title: t('Wipe the island.', '擦净中岛。'),
    graph: 'wipe',
    focus: 1,
    steps: [
      step(
        3,
        'sponge',
        t('Pick up', '拿海绵'),
        t(
          'Cooking’s done. I’ll use the sponge on the island and put it back when I’m done.',
          '饭做好了。我用中岛上的海绵擦净台面，再把它放回来。',
        ),
      ),
      step(
        4,
        'scrub',
        t('Wipe', '擦台面'),
        t(
          'There’s room to move the sponge here. I’ll keep it flat on the counter.',
          '中岛上有一片空出来的台面。让海绵贴住台面来回擦。',
        ),
      ),
      step(
        5,
        'return',
        t('Put back', '放回'),
        t('One last step. Put the sponge back on the worktop.', '还有一步，把海绵放回台面。'),
      ),
    ],
    outcome: t(
      'The robot wiped the counter and left the sponge on it.',
      '机器人擦过台面，海绵也放回了原处。',
    ),
  },
  lid: {
    title: t('Cover the pot.', '盖好汤锅。'),
    graph: 'cover',
    focus: 0,
    steps: [
      step(
        3,
        'knob',
        t('Grip lid', '拿锅盖'),
        t(
          'This time the lid is right next to the pot. I’ll lift it by the knob.',
          '这一次锅盖就在旁边。抓住提手，就能拿起锅盖。',
        ),
      ),
      step(
        5,
        'lid-on',
        t('Cover pot', '盖住锅口'),
        t('The lid fits. I’ll lower it onto the rim of the pot.', '锅盖大小合适。我把它对准锅口，慢慢放下。'),
      ),
    ],
    outcome: t(
      'With the lid nearby, five skill calls earned full credit.',
      '锅盖就在旁边，调用 5 次技能就得到满分。',
    ),
  },
  book: {
    title: t('Bring the book.', '送一本书。'),
    graph: 'place',
    focus: 2,
    steps: [
      step(
        3,
        'pages',
        t('Pick book', '拿书'),
        t(
          'The green book belongs by a breakfast place setting. Which table is the right one?',
          '绿书要放到早餐餐具旁。应该送到哪一张桌子？',
        ),
      ),
      step(
        6,
        'setting',
        t('Find space', '找空位'),
        t(
          'That’s the breakfast table. I need a spot where the book won’t bump a dish.',
          '找到早餐桌了。我得找个不会碰到餐具的空位。',
        ),
      ),
      step(
        7,
        'leave',
        t('Place book', '放书'),
        t(
          'The book is on the right table. Is it close enough to the dishes?',
          '书放对了桌子。离餐具够近吗？',
        ),
      ),
    ],
    outcome: t(
      'Right table, wrong spot. The nearest dish is 62.3 cm away. Full credit requires 15 cm or less.',
      '桌子找对了，但最近的餐具还在 62.3 厘米外。满分要求不超过 15 厘米。',
    ),
  },
  snack: {
    title: t('Bring a snack.', '送一份点心。'),
    graph: 'pick',
    focus: 1,
    steps: [
      step(
        8,
        'fruit',
        t('Look around', '找水果'),
        t(
          'Dinner’s in half an hour. I’ll find something light for the child at the desk.',
          '再过半小时就开饭了。给写作业的孩子找点清淡的东西垫垫肚子。',
        ),
      ),
      step(
        11,
        'pluck',
        t('Pick apple', '拿苹果'),
        t(
          'An apple should be enough until dinner. I’ll take this one.',
          '一个苹果应该就够了。就拿这颗红苹果。',
        ),
      ),
      step(
        14,
        'deliver',
        t('Deliver', '送到书桌'),
        t(
          'The blue notebook marks the destination. The apple goes beside it.',
          '蓝色笔记本就是位置提示。把苹果放在它旁边。',
        ),
      ),
    ],
    outcome: t(
      'The red apple is on the study desk beside the blue notebook.',
      '红苹果送到了书桌上，就在蓝色笔记本旁。',
    ),
  },
};
