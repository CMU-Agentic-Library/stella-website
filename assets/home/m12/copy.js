import { t } from '../content.js';

export const fixedSpeedOptions = [1, 2, 4, 8, 12, 16]
  .map((rate) => `<option value="${rate}"${rate === 8 ? ' selected' : ''}>${rate}×</option>`)
  .join('');

// Bilingual summaries indexed by controller decisions. No agent transcript or benchmark score.
export const openings = {
  deep: t('Desk occupied', '书桌被占'),
  tall: t('No soup plate', '没有深盘'),
  full: t('Fully stocked', '物品齐全'),
};

export const tasks = {
  26: [
    t('Picture book', '收绘本'),
    t(
      'Find a free shelf for the picture book. Leave the novel on the TV stand.',
      '给绘本找个空书架，红色小说留在电视柜。',
    ),
  ],
  29: [
    t('Homework', '收作业'),
    t('Find space for the notebook and pen on the same desk.', '作业本和笔要放在一起。先去书房检查桌面。'),
  ],
  24: [
    t('Snack', '送点心'),
    t(
      'Look for the notebook and pen again to find out where the snack belongs.',
      '重新找一遍作业本和笔，把点心送到它们旁边。',
    ),
  ],
  25: [
    t('Drinks', '送饮料'),
    t(
      'Deliver juice and the first glass. Check the spare cabinet before committing the mug.',
      '先送果汁和第一只高杯。查完备用柜，再决定马克杯留给谁。',
    ),
  ],
  10: [
    t('Recycling', '扔空罐'),
    t('Check both bins for space before picking up the empty can.', '拿起空罐前，先看两个垃圾桶里还有没有空间。'),
  ],
  27: [
    t('Leftovers', '收剩菜'),
    t(
      'Check for a free spot on the open fridge shelf before moving the leftovers.',
      '先看看冷藏层，找到能平放饭盒的空位。',
    ),
  ],
  21: [
    t('Napkins', '送纸巾'),
    t('Look for tissues or a clean towel for the dinner table.', '找一盒纸巾或一条干净的毛巾送到餐桌。'),
  ],
  15: [
    t('Cover pot', '盖汤锅'),
    t(
      'Inspect the pot, then look for a cover wide enough for its rim.',
      '先确认锅口的位置，再去备餐台找合适的盖子。',
    ),
  ],
  22: [
    t('Groceries', '收购物品'),
    t(
      'Find space for the apple and return the second bottle of juice to the kitchen.',
      '给苹果找个位置，再把餐桌上新买的果汁收回厨房。',
    ),
  ],
  18: [
    t('Tableware', '摆餐具'),
    t(
      'Set out two soup containers, each with a spoon. Keep a third container in reserve.',
      '准备两份能盛汤的餐具，各配一把勺子。别忘了给晚归的人留一份。',
    ),
  ],
  8: [
    t('Wipe island', '擦岛台'),
    t('Check that the island is clear and look for a cleaning sponge.', '先确认擦拭区域已经清空，再找清洁海绵。'),
  ],
  30: [
    t('Save a bowl', '留一份'),
    t(
      'Leave one empty soup container on the island without taking anything back from the guests.',
      '在岛台上另留一个空容器。已经送出的餐具都要留在原位。',
    ),
  ],
};

export const decisions = {
  shelf_full: [
    t('Other bookcase', '改放备用书架'),
    t(
      'A book is already on the children’s shelf. Check the second bookcase for space.',
      '儿童书架上已有一本书，改去备用书架找空位。',
    ),
  ],
  shelf_open: [
    t('Children’s shelf', '放到儿童书架'),
    t(
      'The children’s shelf is clear. Move the picture book there to make room for drinks.',
      '儿童书架上有空位，放回绘本就能腾出电视柜放饮料。',
    ),
  ],
  desk_busy: [
    t('Bedroom desk', '换到卧室桌'),
    t(
      'A book occupies the study desk. Move the homework to the bedroom and serve drinks before bringing the snack.',
      '书房桌上有书。作业改放卧室，先送饮料，稍后再送点心。',
    ),
  ],
  desk_open: [
    t('Study desk', '放到书房桌'),
    t(
      'The study desk is clear. Put the notebook and pen there, then bring the snack.',
      '书房桌面空着。把作业本和笔放在一起，接着就能送点心。',
    ),
  ],
  follow_books: [
    t('Follow to bedroom', '跟着作业去卧室'),
    t(
      'The notebook and pen are together in the bedroom. Bring the snack there.',
      '重新查看两张桌子后，在卧室找到了作业本和笔，点心也送到那里。',
    ),
  ],
  study_snack: [
    t('Snack in study', '点心送到书房'),
    t(
      'Both the notebook and the pen are in the study. Place the snack beside them.',
      '书房桌上同时看到了作业本和笔，把点心送到旁边。',
    ),
  ],
  two_tall: [
    t('Second glass', '取第二只高杯'),
    t(
      'The spare cabinet has another tall glass. The mug is still free for the table.',
      '备用柜里还有一只高杯。客人一人一只，马克杯可以留给餐桌。',
    ),
  ],
  mug_guest: [
    t('Use a mug', '改用马克杯'),
    t(
      'No second glass. Give the guest the mug, set the glass dish on the table and save the soup plate.',
      '没有第二只高杯。改给客人马克杯，餐桌用玻璃盒，深盘留给晚归的人。',
    ),
  ],
  bin_full: [
    t('Blue bin', '改投蓝桶'),
    t('The usual bin is full. Use the blue bin beside it.', '常用桶已经装满。旁边的蓝色备用桶还有空间。'),
  ],
  bin_open: [
    t('Usual bin', '投进常用桶'),
    t('There is space in the usual bin. Drop the empty can inside.', '常用桶还有空间，可以放进空罐。'),
  ],
  fridge_busy: [
    t('Right shelf space', '放到右侧'),
    t(
      'A drink is on the left. Put the leftovers on the right and leave the drink in place.',
      '冰箱左侧已有饮料。保留它的位置，把饭盒放到右边。',
    ),
  ],
  fridge_free: [
    t('Left shelf space', '放到左侧'),
    t(
      'There is enough space for the food box on the left side of the shelf.',
      '冷藏层左侧是空的，饭盒可以平放在这里。',
    ),
  ],
  towel: [
    t('Clean towel', '改取干净毛巾'),
    t(
      'No tissues on the counter. Fetch the clean folded towel instead.',
      '备餐台上没有纸巾，去水果台找干净的折叠毛巾。',
    ),
  ],
  tissues: [
    t('Tissue box', '取纸巾盒'),
    t('The tissue box is on the prep counter. Take it to the table.', '备餐台上有纸巾盒，把它放到餐桌一侧。'),
  ],
  plate_cover: [
    t('Cover with plate', '换用餐盘'),
    t(
      'The lid is missing. Grip the rim of a plate wide enough to cover the pot.',
      '没找到锅盖。夹住一只宽度合适的盘子，用它盖汤锅。',
    ),
  ],
  real_lid: [
    t('Use the lid', '使用原装锅盖'),
    t(
      'The lid is on the counter. Grip its handle and center it over the pot.',
      '备餐台上有原装锅盖。夹住把手，对准锅口放下。',
    ),
  ],
  basket_full: [
    t('Fruit tray', '改放托盘'),
    t(
      'The basket is full. Move the apple to the tray and take the juice back to the kitchen.',
      '果篮已经满了。苹果改放托盘，再把果汁收回厨房。',
    ),
  ],
  basket_open: [
    t('Fruit basket', '放进果篮'),
    t(
      'There is room in the basket. Put the apple there, then store the juice.',
      '果篮里有空位。先放苹果，再把餐桌上的果汁收回厨房。',
    ),
  ],
  pair_box: [
    t('Bowl + glass dish', '碗和玻璃盒'),
    t(
      'The guest has the mug. Pair the only bowl with a glass dish and give each a spoon.',
      '马克杯已送到客厅。餐桌只有一只碗，第二份改用玻璃盒，各配一把勺子。',
    ),
  ],
  pair_mug: [
    t('Bowl + mug', '碗和马克杯'),
    t(
      'The guests have two tall glasses. Use the mug for soup and save the glass dish for later.',
      '客人用了两只高杯。用马克杯补齐第二份，玻璃盒留给岛台。',
    ),
  ],
  pair_bowl: [
    t('Two bowls', '两只汤碗'),
    t('There is a second bowl. Place a spoon beside each bowl.', '还有第二只汤碗。给两只碗分别配好勺子。'),
  ],
  blue_tool: [
    t('Blue sponge', '取备用海绵'),
    t(
      'The block is a toy. Use the blue sponge found in the spare cabinet.',
      '备餐台上的方块是玩具。备用柜上有一块蓝海绵，改用它擦岛台。',
    ),
  ],
  sponge_ready: [
    t('Yellow sponge', '使用黄海绵'),
    t(
      'The yellow sponge is on the counter. Wipe the cleared area in both directions.',
      '备餐台上有黄色海绵，用它沿岛台往返擦拭。',
    ),
  ],
  reserve_deep: [
    t('Save soup plate', '留一只深盘'),
    t(
      'A soup plate remains. Set it on the clean island for the late arrival.',
      '备用柜里还剩一只深盘。把它放到刚擦净的岛台上。',
    ),
  ],
  reserve_box: [
    t('Save glass dish', '留空玻璃盒'),
    t(
      'There is no soup plate. The table has the mug, so the empty glass dish is still available.',
      '没找到深盘。餐桌已经用马克杯补位，可以把空玻璃盒留在岛台。',
    ),
  ],
};
export const verbs = {
  navigate: t('Navigate', '移动'),
  observe: t('Inspect', '观察'),
  prepare: t('Prepare', '准备抓取'),
  align: t('Align', '对准'),
  reach: t('Reach', '伸臂'),
  grasp: t('Grasp', '夹取'),
  carry: t('Carry', '搬运'),
  place: t('Place', '放下'),
  release: t('Release', '松爪'),
  wipe: t('Wipe', '擦拭'),
  lift: t('Lift', '提起'),
  stow: t('Retract', '收臂'),
  finish: t('Complete', '完成'),
};
