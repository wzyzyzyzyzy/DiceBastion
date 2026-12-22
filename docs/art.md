# 1.5 动画与场景

从主菜单进入「角色图鉴」，左右切换 37 个角色。点选动作查看其全部帧，点选单帧暂停，再点恢复。进入「城防建筑」查看六座设施，悬停可看技能说明。

## 角色动画

这批动画采用玩家提供的 34 份原画。赤蓝双子分别出图，精英重甲与精英射手沿用普通兵轮廓并单独配色。标准指挥官使用霸主骑士。四位特性指挥官只在菜单和图鉴出现，图鉴可预览全部动作。稻草人作为城防设施在实战中固定部署。

动画由程序拆分原画并按关节和武器支点绘制独立 PNG 帧，再使用 FrameRonin 合并。武器、护甲、衣摆和地面阴影来源于平面样板，部分接缝和遮挡在高倍率查看时仍可见。不同职业共用部分步态和动作曲线。图鉴按固定速度展示，实战按实际伤害时刻对齐攻击，挥击和走动中受击用短促后移表现，停步后受击才播放完整受击动作。倍速时会跳过部分中间帧。

每张 atlas 图集为 1632 × 1260，单帧 204 × 180，脚点在 (102,132)。前五行依次为待机、移动、攻击、受伤和死亡。第六、七行分别为移动与攻击的中间帧，与原行逐列交错播放。1–34 沿用原画编号，28 为赤魔，35 为蓝魔，36 和 37 分别为精英重甲与精英射手。完整名称见 main.gd 的 CAST_NAMES。

头颈保留在躯干原画上，腿部纹理从髋到鞋底连续弯曲。移动相位按屏幕位移更新，攻击按冷却时间分出前摇与回收。近战围攻同一目标时按纵深散开，再按角色尺寸做椭圆避让。显示偏移不回写规则坐标。重锤与陨石预警会在判定范围内的守军脚下标红，便于辨认。连击伤害在 0.48 秒窗口内按目标合计。

v1.4 沿用 2,072 张原有帧，在 Godot 中增加按目标方向前探、受击时保持攻击朝向和分职业弹道。战魂符号、集火标记和粒子均由代码绘制。

## 离线重建

运行源码不需要重新生成图集。重建时需 Node.js 24、@napi-rs/canvas 0.1.100、Python 3、Pillow 和 FrameRonin。将临时帧目录放在仓库之外。可按本机配置替换下方可执行文件路径。

```powershell
node tools/bake.cjs ../frames
./tools/pack.ps1 -Python python -FrameRonin "$HOME/.codex/skills/frame-ronin-postprocess/scripts/ronin.py" -Frames ../frames
godot --headless --editor --import
godot --headless --path . -s res://tests/frames.gd
```

最后一项测试检查帧尺寸、透明边距、空帧和每组动作内的重复帧。游戏运行时只读取烘焙完成的图集。额外的测试录像参数为 `--verify=外部目录 --lesson --film`（教学炮击）或 `--verify=外部目录 --campaign --battle-film`（第 10 波），请在输出目录预先建好 clip 子目录。

## 场景与城防

城墙与六座设施由内置 imagegen 生成。战场为 realm/keep.png，设施为 realm/forts.png，分别使用顶部与底部三格。战斗中沿左墙显示建筑，稻草人在选定点部署。设施激活时显示光效。屏幕上方标明已组成的阵容，悬停查看条件。徽章、侧击、盾震、霜火扩散等反馈跟随战斗逻辑。

### 战场生成提示词

An original ultra-wide 2.3:1 pixel art tactical game battleground background, full bleed. High quality handcrafted detailed 32-bit medieval fantasy strategy RPG. A horizontal fortified castle causeway running from left to right at night. Direct overhead looking slightly towards the north at 65 degrees, orthographic, flat parallel lines, NOT isometric. The entire center 85 percent is clear, quiet, empty, low contrast dark blue-gray weathered rectangular paving stones, sparse cracks, tufts of grass, light traces of brass inlaid lines. Keep the main playing surface flat with no obstacles, symbols or grids of UI. The leftmost narrow 9 percent is a vertical battlement wall with two dramatic stout blue slate roofed guard towers, a portcullis, royal blue banners with gold trim and glowing orange braziers facing RIGHT. The extreme top and bottom edges only have richly detailed crenellated stone borders hanging over shadowy pine forest. The rightmost 5 percent fades into a broken forest path with faint violet glowing embers where invaders enter. Atmospheric midnight blue moonlight with sharp highlights and warm localized torchlight. Beautiful immersive fantasy location, clean readability with dark desaturated open floor. NO characters, monsters, UI, icons, writing, no cards, no frames, no watermark. Landscape wide composition.

### 建筑生成提示词

A SINGLE production-ready transparent atlas of six different medieval fantasy defense buildings, 3 columns by 2 rows in equal square cells, EXACTLY 6 full sprites. Landscape 1536x1024 canvas. Each sprite centered with 12% transparent padding on every side, big gaps, separate silhouettes. No text or UI anywhere. Highly detailed handcrafted 32-bit pixel art like an elegant strategy RPG with chunky highlights, dark outlines, rich sapphire slate roofs, golden brass trim, warm window light, high contrast, cool navy stone foundations. Slightly overhead front view at a consistent scale. Top row: (1) a straw scarecrow with a red painted target, wooden barricades and iron spikes on a round base (2) a compact winged wooden ballista archer turret with white feather pennants and long golden crossbow (3) a wizard spire of glowing ice-blue angular crystals with two orbiting rings. Bottom row: (4) a floating brass combat airship with red balloon and two heavy cannons (5) a radiant golden white cathedral with tall luminous healing cross and green gems (6) an ominous purple assassin shrine, a stone crescent with two crossed silver daggers, violet candles. No ground outside the individual tiny bases, no shadows on the transparent background, no people, no numbers, no grid, no lettering.
