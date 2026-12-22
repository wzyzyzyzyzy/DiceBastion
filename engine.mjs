export const RULES_REVISION=79, MAX_WAVE=30, ENGRAVE_LIMIT=8;
export const TRAIN_BONUS=.10, TRAIN_LIMIT=3, TRAIN_COST=6, MARK_BONUS=.30, RITUAL_COST=3, RITUAL_LATE_COST=4;
export const ESSENCE={atk:{name:"力量",label:"攻击 / 治疗",rate:3,color:"#e89b83"},hp:{name:"生命",label:"最大生命",rate:4,color:"#9acb94"},haste:{name:"迅捷",label:"攻击 / 治疗频率",rate:2.5,color:"#e7c36c"},guard:{name:"坚韧",label:"伤害减免",rate:2.5,color:"#99c3ee"}};
export const ROLE_ESSENCE={1:["hp","guard"],2:["atk","haste"],3:["haste","guard"],4:["atk","hp"],5:["hp","haste"],6:["haste","atk"],7:["haste","atk"],8:["guard","hp"]};
export const essenceChoices=units=>[...new Set(units.flatMap(u=>ROLE_ESSENCE[u.role]||[]))];
export const MARK_NAMES={gold:"镀金",atk:"攻击",hp:"生命",haste:"迅捷",ritual:"祭祀",drill:"战备"};
export const DRILL_BONUS={single:4,pair:5,two:6,three:8,small:9,big:10,full:11,four:12};
export const BOMB_FUSE=1.4;
export const DIFFICULTIES={standard:{name:"征战",desc:"第4–10波高压构筑 · 成型后收割",hp:1,atk:1},veteran:{name:"险境",desc:"在征战基础上，第4波起额外生命+15%、伤害+12%",hp:1.15,atk:1.12},night:{name:"永夜",desc:"险境规则，附带轮换敌方强化",hp:1.15,atk:1.12}};
export function omen(s){
 return s.difficulty==="night"?["疾行","铁甲","狂怒"][(s.wave-1)%3]:"";
}
export function setStance(s,order){
 if(s.phase!=="form"||!["normal","guard","rush"].includes(order))return false;
 s.stance=order;return true;
}
export const SUPPLIES={ward:{name:"铁壁护符",cost:2,icon:"⬡",desc:"全军获得35%最大生命护盾"},heal:{name:"急救军旗",cost:3,icon:"✚",desc:"全军恢复40%最大生命并提高攻速15%，持续5秒"},bomb:{name:"破甲火雷",cost:3,icon:"✹",desc:"1.8格范围炮击，短暂降低护甲15点"}};
export function chapter(w){return Math.ceil(w/5)}
export function facilityLimit(s){return s.wave>=11?2:1}
export function facilities(s){return [s.facility,s.facility2].filter(Boolean)}
export const DECOY_DEPTHS={front:{label:"前线",x:8.5},middle:{label:"中线",x:6.8}};
export const DECOY_LANES=[{label:"上路",y:.8},{label:"中路",y:2},{label:"下路",y:3.2}];
export function decoyPlacement(s){let p=s.decoyPosition||{depth:"front",lane:1};return {depth:DECOY_DEPTHS[p.depth]?p.depth:"front",lane:DECOY_LANES[p.lane]?p.lane:1,x:DECOY_DEPTHS[p.depth]?.x??8.5,y:DECOY_LANES[p.lane]?.y??2}}
export function placeDecoy(s,depth,lane){if(!["roll","form"].includes(s.phase)||!facilities(s).some(f=>f.type===1)||!Object.hasOwn(DECOY_DEPTHS,depth)||!Number.isInteger(lane)||!DECOY_LANES[lane])return false;s.decoyPosition={depth,lane};return true}
export function decoyHP(s,lv){return lv===2?450:350}
export function trainingUsed(s){return Object.values(s.training||{}).filter(t=>(t.atk||0)+(t.hp||0)>0).length}
export function trainingCost(s,role){let t=s.training?.[role];return s.wave>=3&&ROLES[role]&&(!t||!(t.atk||t.hp))&&trainingUsed(s)<TRAIN_LIMIT?TRAIN_COST:null}
export function train(s,role,stat){if(!["roll","form"].includes(s.phase)||!ROLES[role]||!["atk","hp"].includes(stat)||s.wave<3||!s.units.some(u=>u.role===role))return false;let cost=trainingCost(s,role);if(!cost||!pay(s,cost))return false;s.training??={};s.training[role]??={atk:0,hp:0};s.training[role][stat]++;s.shopSpend=(s.shopSpend||0)+cost;return true}
export function buySupply(s,type){let q=SUPPLIES[type];if(!q||!["roll","form"].includes(s.phase)||s.wave<2||s.supplyBought||s.supplies.length>=2||!pay(s,q.cost))return false;s.supplies.push(type);s.supplyBought=true;s.shopSpend=(s.shopSpend||0)+q.cost;return true}

export const ROLES={1:{name:"盾卫",long:"盾卫骰",hp:210,atk:14,range:.6,cd:1.05,speed:1.55,color:"#86a5b0",icon:"🛡",skill:"前排拦截攻城车 · 自身减伤8%。有牧师时盾卫每第三击对附近两名普通敌人追加盾震"},2:{name:"弓手",long:"弓手骰",hp:108,atk:23,range:3.5,cd:.93,speed:1.6,color:"#83b571",icon:"🏹",skill:"优先攻城车 · 对其伤害+30%；残血非Boss补刀+20%"},3:{name:"冰法",long:"冰法骰",hp:120,atk:22,range:3.15,cd:1.15,speed:1.45,color:"#79c5e4",icon:"❄",skill:"30%减速（攻城车45%）· 优先炮手目标，霜印供其他职业增伤15%，炮手额外增伤15%"},4:{name:"炮手",long:"炮手骰",hp:135,atk:31,range:3.2,cd:1.50,speed:1.35,color:"#da9857",icon:"💣",skill:"弹道炮击，落点向外衰减，可切换弹药 · 对重甲增伤25%/40% · 炮击霜印触发冻裂：短距击退普通敌军（每3秒扩散至1名邻近普通敌军并追加85%攻击伤害）、破甲15点、降低攻击频率30%（Boss不击退，攻频降低20%）；冻裂锤将蓄力可弱化重锤；附近盾卫/五虎获得10%生命护盾（3秒共用冷却，上限25%）"},5:{name:"牧师",long:"牧师骰",hp:118,atk:20,range:2.8,cd:1.15,speed:1.5,color:"#ded0a3",icon:"✚",skill:"治疗伤员 · 无需治疗时弱攻击"},6:{name:"刺客",long:"刺客骰",hp:116,atk:24,range:.6,cd:.96,speed:2.05,color:"#bb86ba",icon:"†",skill:"切入后排 · 对后排伤害+25%，正面首领伤害−25%，队友牵制时改为+20%，有队友时首次首领伤害减半"},7:{name:"雷电先锋",hp:185,atk:28,range:2.8,cd:1.1,speed:1.6,color:"#73bed7",icon:"ϟ",skill:"闪电链 · Lv.3多目标，Lv.5提高跳跃伤害"},8:{name:"五虎统领",hp:275,atk:30,range:.8,cd:1.05,speed:1.55,color:"#e6b559",icon:"♜",skill:"战阵光环 · Lv.3/5强化光环、震击"}};
export const FAC={1:{name:"嘲讽稻草人",icon:"🪵",desc:"350/450 HP · 战前部署至前线/中线，主动吸引附近非Boss（含射手、攻城车）；技能扩大嘲讽范围并获得护盾"},2:{name:"圣羽哨兵",icon:"🏹",desc:"城防射击 · 过载连射"},3:{name:"永冬冰核",icon:"❄",desc:"区域减速 40% · 持续5秒"},4:{name:"浮空炮艇",icon:"💥",desc:"区域炮击 · 基础110伤害"},5:{name:"圣光神殿",icon:"✚",desc:"全军回复 28% 最大生命"},6:{name:"暗杀祭坛",icon:"☾",desc:"处决生命低于14%的普通敌人"}};
export const COMMANDERS={standard:{name:"标准指挥官",desc:"无独特能力，体验基础规则。",icon:"♜"},gambler:{name:"老千赌徒",desc:"每波额外免费重投一颗指定骰子。",icon:"🎲"},witch:{name:"血祭巫医",desc:"濒死献祭免金币；军团精华强化全军，附近友军攻速 +25%。",icon:"☾"},smith:{name:"大匠师",desc:"第一座设施自动免费升至 Lv.2。",icon:"⚒"},merchant:{name:"吝啬商人",desc:"每波首件随机商品减价 2G。",icon:"◈"}};
export const ITEMS={
 I01:{name:"重铸许可",rar:"普通",cost:3,type:"单次",icon:"⟳",desc:"增加1次常规重投，可自选锁骰；每波最多用1张"},
 I02:{name:"磁铁贴片",rar:"普通",cost:4,type:"单次",icon:"±",desc:"当前点数 +1 或 −1"},
 I03:{name:"顺子胶水",rar:"普通",cost:3,type:"单次",icon:"≈",desc:"补齐一个顺子缺口"},
 I04:{name:"双子镜像",rar:"稀有",cost:4,type:"单次",icon:"◫",desc:"复制另一颗骰子点数"},
 I05:{name:"万能临时贴",rar:"传说",cost:7,type:"单次",icon:"★",desc:"当前一骰变为百搭"},
 I06:{name:"命运锚",rar:"普通",cost:3,type:"单次",icon:"⚓",desc:"保存一颗非百搭点数到下波首掷，不带印记，每波一次"},
 I07:{name:"逆转沙漏（旧库存）",rar:"稀有",cost:2,type:"单次",icon:"⌛",desc:"旧库存可免费兑现回溯；恢复上次常规重投前骰面，每波一次"},
 E01:{name:"定向刻印",rar:"普通",cost:5,type:"刻印",icon:"✧",desc:"永久把一个面改为指定职业点数（1–6）"},
 E02:{name:"镀金骰面",rar:"稀有",cost:4,type:"刻印",icon:"◈",desc:"掷出镀金面结算 +3G/枚，单波最多6G"},
 E03:{name:"强化印记",rar:"稀有",cost:5,type:"刻印",icon:"✥",desc:"该面参与招募，赋予攻击或生命 +30%（最多60%）"},
 E04:{name:"万能百搭面",rar:"传说",cost:12,type:"刻印",icon:"★",desc:"永久改造一个百搭面"},
 E05:{name:"祭祀印记",rar:"稀有",cost:5,type:"刻印",icon:"☾",desc:"参与候补献祭时费用减2G（每波最多一次，不减旧兵献祭）"},
 E06:{name:"战备印记",rar:"普通",cost:4,type:"刻印",icon:"⚑",desc:"参与候补演练，所选属性额外+2个百分点（每波一次）"},
 E07:{name:"迅捷印记",rar:"稀有",cost:5,type:"刻印",icon:"ϟ",desc:"参与招募赋予攻击/治疗频率+12%，每棋子最多24%"},
 T01:{name:"对子扩编",rar:"普通",cost:7,type:"纹章",icon:"♧",desc:"单骰、对子、两对招募的主将属性 +20%"},
 T02:{name:"葫芦共鸣",rar:"稀有",cost:7,type:"纹章",icon:"∞",desc:"葫芦双人存活时互增12%攻速；阵亡共鸣更强"},
 T03:{name:"四条统帅",rar:"传说",cost:9,type:"纹章",icon:"♛",desc:"四条霸主自身攻击+10%，附近友军攻速+10%"},
 T04:{name:"霜火共鸣",rar:"稀有",cost:7,type:"纹章",icon:"✹",desc:"炮击霜印触发范围冻裂与70%追加炮击；冻裂护盾强化为15%最大生命（最近盾卫/五虎、上限25%，全军3秒冷却）"},
 T05:{name:"铁壁誓约",rar:"稀有",cost:7,type:"纹章",icon:"⬡",desc:"牧师首次治疗每名低于35%生命的盾卫额外回复其10%最大生命，每波一次"},
 T06:{name:"顺子共鸣",rar:"稀有",cost:7,type:"纹章",icon:"ϟ",desc:"雷电先锋攻击五虎统领2.5格内敌人时，本次攻击伤害+10%，连锁距离+25%"}
};
export const ENEMIES={
wood:{name:"木偶杂兵",hp:100,atk:12,speed:1,range:.4,cd:1.3,armor:0,color:"#b97555",tip:"普通近战，集中火力"},
dog:{name:"疾风猎犬",hp:85,atk:16,speed:1.85,range:.4,cd:1.05,armor:0,color:"#c38b65",tip:"高速绕行，冰法减速与前排拦截"},
armor:{name:"铁皮重甲",hp:320,atk:20,speed:.75,range:.45,cd:1.5,armor:.30,color:"#969ba4",tip:"30%护甲，炮手或破甲火雷"},
bomb:{name:"自爆攻城车",hp:125,atk:65,speed:1.20,range:1,cd:1,armor:0,color:"#d77b34",tip:"盾卫或稻草人接近时强制停车，1.4秒后爆炸；提前击杀可拆除。弓手优先射击、冰法加强减速。漏车仍扣2点城堡生命。"},
shooter:{name:"暗影射手",hp:160,atk:24,speed:.98,range:3.1,cd:1.35,armor:0,color:"#977fba",tip:"远射优先攻击牧师，刺客切入"},
mother:{name:"裂变母体",hp:360,atk:0,speed:.62,range:0,cd:4.2,armor:.10,color:"#ad8065",tip:"持续召唤木偶，优先击杀母体"},
eliteArmor:{name:"精英重甲",hp:540,atk:30,speed:.72,range:.48,cd:1.5,armor:.38,color:"#c1ad7c",elite:true,tip:"38%护甲，突破扣2血"},
eliteShooter:{name:"精英射手",hp:250,atk:33,speed:.98,range:3.1,cd:1.25,armor:.05,color:"#c2a1e7",elite:true,tip:"远程高伤，突破扣2血"},
boss:{name:"破城锤将",hp:3000,atk:50,speed:.88,range:.8,cd:1.35,armor:0,color:"#b35839",boss:true,tip:"每7秒蓄力重锤；盾卫自动格挡减伤35%，蓄力中被霜火冻裂额外减伤15%"},
red:{name:"焚城双子·赤",hp:3250,atk:55,speed:.94,range:.8,cd:1.3,armor:.10,color:"#d66c43",boss:true,tip:"强力近战，蓝魔蓄力为它治疗；冰法或刺客命中蓝魔可打断"},
blue:{name:"焚城双子·蓝",hp:1750,atk:30,speed:.8,range:2.8,cd:1.45,armor:0,color:"#6199ce",boss:true,tip:"蓄力1.8秒治疗赤魔；冰法或刺客命中即可打断，优先击杀蓝魔"},
final:{name:"终焉骰神",hp:5200,atk:55,speed:.73,range:2.6,cd:1.55,armor:.18,color:"#b78edb",boss:true,tip:"陨石、召唤、护盾交替；冰法命中蓄力时弱化陨石25%，炮手攻击护盾效率+60%；半血狂暴，登场42秒后每12秒伤害+20%（最多60%），牧师治疗−25%"}
};
export const LENGTHS=[5,10,15,20,25,30];
export const campaignLength=s=>LENGTHS.includes(s.total)?s.total:15;
export const FORGE={
 shield:{name:"前阵塔盾",unlock:16,cost:24,desc:"盾卫、刺客与五虎统领在开战时获得最大生命 20% 的护盾。"},
 signal:{name:"烽火令旗",unlock:21,cost:32,desc:"集火冷却从 12 秒缩短到 8 秒。集火期间，守军对标记目标增伤 15%。"},
 breach:{name:"破阵锻刃",unlock:26,cost:40,desc:"守军命中精英与首领时忽略 12 个百分点护甲，最低降至零。"}
};
export function forge(s,key){
 if(!["roll","form"].includes(s.phase)||!Object.hasOwn(FORGE,key))return false;
 const cfg=FORGE[key];
 if(s.wave<cfg.unlock||s.gear?.includes(key)||!pay(s,cfg.cost))return false;
 (s.gear??=[]).push(key);
 return true
}
export const AMMO={
 he:{name:"榴弹",color:"#ffaf46",radius:1.28,power:1,splash:.72,desc:"半径 1.28 格，溅射从 72% 衰减至 25%。适合密集敌群。"},
 ap:{name:"穿甲弹",color:"#ffe491",radius:.68,power:1.35,splash:.38,desc:"直击伤害 +35%，爆炸半径 0.68 格。推荐对付首领和重甲。"},
 frost:{name:"霜弹",color:"#76dcff",radius:1.45,power:.82,splash:.48,desc:"直击伤害 −18%，半径 1.45 格，减速 30% 两秒，首领上限 20%。"}
};
export function setAmmo(s,key){
 if(!["form","roll"].includes(s.phase)||!Object.hasOwn(AMMO,key))return false;
 s.ammo=key;return true
}
export const WAVES=[
{name:"初次守夜",hint:"教学 · 先组建前排与输出，守住城堡。",batches:[["wood",3]]},
{name:"木偶来袭",hint:"第二批敌人在后方出现；军备商店已开启。",batches:[["wood",3],["wood",3]]},
{name:"疾风突袭",hint:"猎犬会快速逼近；冰法控制或盾卫拦截。",batches:[["wood",5],["dog",3]]},
{name:"铁皮前线",hint:"重甲减伤30%，准备炮手、破甲火雷。",batches:[["wood",6],["dog",5,"armor",2]]},
{name:"破城锤将",hint:"重锤考验前排，盾卫自动保护附近友军；牧师维持续航。",batches:[["wood",5],["boss",1],["dog",2]]},
{name:"暗影伏击",hint:"暗影射手和精英射手优先攻击牧师，刺客能切入。",batches:[["wood",5,"dog",3],["wood",4,"shooter",4,"eliteShooter",1]]},
{name:"攻城车阵",hint:"攻城车突破扣2点生命；盾卫或稻草人自动拦截，弓手、冰法协助拆车。",batches:[["dog",5,"wood",4],["bomb",4,"armor",2]]},
{name:"精钢壁垒",hint:"精英重甲高护甲，炮手、冻裂和破甲非常重要。",batches:[["wood",6,"dog",3],["armor",3,"eliteArmor",2],["shooter",4]]},
{name:"猎犬包围",hint:"三批混合袭击；确保远程、坦克和治疗分布合理。",batches:[["wood",6,"dog",3],["dog",4,"armor",3],["eliteArmor",2,"shooter",5]]},
{name:"焚城双子",hint:"蓝魔蓄力为赤魔治疗；准备冰法或刺客自动打断。",batches:[["wood",5],["red",1,"blue",1],["dog",4,"shooter",2]]},
{name:"裂变孵巢",hint:"第二设施槽解锁！母体不断召唤，勿拖延。",batches:[["wood",5],["eliteArmor",2,"armor",1],["mother",2]]},
{name:"疾风攻城",hint:"猎犬、射手与攻城车来袭；前排盾卫拦车、弓手拆车、冰法控速。",batches:[["dog",6],["shooter",3,"eliteShooter",1],["bomb",3,"dog",2]]},
{name:"裂变军团",hint:"双母体会不断增援，刺客与高爆发至关重要。",batches:[["armor",3,"eliteArmor",2],["eliteShooter",1,"shooter",3],["mother",2,"dog",3]]},
{name:"最后防线",hint:"混合高压，最后一批攻城车；盾卫分散拦截，预留冰核或破甲火雷。",batches:[["wood",6,"dog",3],["dog",3,"armor",3,"eliteArmor",2],["shooter",3,"eliteShooter",2,"bomb",3]]},
{name:"终焉骰神",hint:"冰法弱化陨石，炮手专攻护盾；准备持续输出与续航。",batches:[["wood",5,"armor",2],["final",1,"eliteArmor",1],["eliteShooter",1,"shooter",2,"bomb",2]]},
{name:"铁骑破晓",hint:"猎犬掩护重甲推进。用霜弹减速，别让后排失去保护。",batches:[["dog",6,"armor",3],["eliteArmor",3,"shooter",4],["dog",5,"eliteShooter",2]]},
{name:"双线拆城",hint:"两轮车阵相隔五秒。第一轮用集火，第二轮靠盾卫拦截。",batches:[["armor",4,"wood",4],["bomb",3,"eliteShooter",2],["dog",5,"bomb",3]]},
{name:"孵巢暗卫",hint:"母体受射手掩护。刺客可切入后排，榴弹清理增援。",batches:[["eliteArmor",3,"dog",4],["mother",2,"shooter",3],["eliteShooter",3,"armor",3]]},
{name:"城下火雨",hint:"精英射手集中出现。注意牧师站位，为下一波保留补给。",batches:[["wood",6,"eliteArmor",3],["eliteShooter",4,"shooter",3],["bomb",3,"dog",4]]},
{name:"双锤围城",hint:"两名锤将相隔五秒进场。集火先到的锤将，盾卫分开保护队友。",batches:[["armor",3,"dog",3],["boss",1,"shooter",2],["boss",1,"dog",3]]},
{name:"铁壁长廊",hint:"硬甲连队推进。穿甲弹强化直击，冰法与炮手可联手冻裂。",batches:[["eliteArmor",4,"wood",4],["armor",5,"eliteShooter",3],["eliteArmor",3,"bomb",2]]},
{name:"月蚀兽潮",hint:"三批猎犬夹击。霜弹拖慢突破，雷电先锋清场。",batches:[["dog",9],["dog",6,"eliteShooter",3],["mother",2,"dog",5]]},
{name:"沉默炮阵",hint:"精英射手干扰拆车。将盾卫放在前排，集火即将引爆的车。",batches:[["shooter",5,"eliteArmor",3],["eliteShooter",4,"bomb",3],["armor",3,"bomb",3]]},
{name:"繁殖禁区",hint:"母体分两批抵达，尽早处理首批，避免木偶积压。",batches:[["mother",1,"dog",4],["eliteArmor",3,"shooter",4],["mother",2,"eliteShooter",2]]},
{name:"双子复燃",hint:"蓝魔治疗会拖长战斗。冰法、刺客优先断疗，留人拦车。",batches:[["eliteArmor",3,"dog",3],["red",1,"blue",1],["eliteShooter",2,"bomb",2],["dog",4]]},
{name:"深夜穿插",hint:"密集猎犬之后是精英射手和重甲，注意后排保护。",batches:[["dog",7,"shooter",3],["eliteArmor",4,"eliteShooter",3],["dog",4,"bomb",3]]},
{name:"熔炉军团",hint:"重甲保护三批攻城车。持续控制比单次爆发可靠。",batches:[["bomb",2,"armor",4],["eliteArmor",3,"bomb",3],["bomb",3,"eliteShooter",3]]},
{name:"黑潮孵化",hint:"猎犬与木偶前后夹击。用榴弹压住成群的敌人。",batches:[["dog",6,"mother",1],["shooter",4,"eliteArmor",3],["mother",2,"dog",5],["eliteShooter",2]]},
{name:"王座前夜",hint:"四批混编，先处理射手再拦车。保留一份补给给终战。",batches:[["eliteShooter",3,"armor",4],["dog",5,"eliteArmor",2],["bomb",3,"dog",3],["shooter",3,"eliteArmor",2]]},
{name:"双王终夜",hint:"锤将先到，骰神随后。盾卫抗重锤，冰法弱化陨石，炮手破盾。",batches:[["boss",1,"wood",3],["eliteArmor",2],["final",1],["eliteShooter",2,"dog",3]]}
];
// Meaningful pre-battle counters. Any role level works; strength comes from composition.
export const BOSS_PLANS={
 5:{title:"重锤格挡",summary:"盾卫在自己及1.6格内友军遭重锤时自动减伤35%，多盾卫不会叠加；蓄力时霜火冻裂使重锤伤害再降低15%。",roles:[{ids:[1],label:"盾卫 · 格挡"},{ids:[5],label:"牧师 · 续航"}],supply:"ward"},
 10:{title:"双子断疗",summary:"蓝魔蓄力1.8秒为赤魔治疗，冰法或刺客命中可打断；刺客优先切蓝魔。",roles:[{ids:[3,6],label:"冰法 / 刺客 · 断疗"},{ids:[1,8],label:"前排 · 承伤"}],supply:"heal"},
 15:{title:"终焉破盾",summary:"冰法攻击蓄力中的骰神，让陨石伤害降低25%；炮手打护盾效率+60%。登场42秒开始压制，每12秒伤害+20%（最多60%），牧师治疗−25%。",roles:[{ids:[3],label:"冰法 · 弱化陨石"},{ids:[4],label:"炮手 · 破盾"},{ids:[5],label:"牧师 · 续航"}],supply:"bomb"}
};
BOSS_PLANS[20]={...BOSS_PLANS[5],title:"双锤夹击"};
BOSS_PLANS[25]={...BOSS_PLANS[10],title:"双子复燃"};
BOSS_PLANS[30]={...BOSS_PLANS[15],title:"双王终夜",roles:[...BOSS_PLANS[15].roles,BOSS_PLANS[5].roles[0]]};
export function setSupplyPlan(s,plan){if(!["roll","form"].includes(s.phase)||!(plan==="auto"||plan==="hold"||s.supplies.includes(plan)))return false;s.supplyPlan=plan;return true}
export const LEVELS=[0,3,6,10,15], STRAIGHT_LEVELS=[0,2,4,7,10], COSTS={4:8,5:12,6:18,7:24}, rank={five:9,four:8,full:7,big:6,small:5,three:4,two:3,pair:2,single:1,cash:0};
export const HANDS={five:"五同 · 快艇",four:"四条",full:"葫芦",big:"大顺子",small:"小顺子",three:"三条",two:"两对",pair:"对子",single:"单骰",cash:"全部变现"};
const shapes={single:[1,1],pair:[1,1],two:[1,1],three:[1.35,1.35],full:[1.2,1.2],four:[1.85,1.65],small:[1,1],big:[1,1]};
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function rng(state){let t=state.random>>>0;t^=t<<13;t^=t>>>17;t^=t<<5;state.random=t>>>0||1;return state.random/4294967296}
export function randInt(s,n){return Math.floor(rng(s)*n)}
export function level(xp){return LEVELS.filter(x=>xp>=x).length}
export function roleLevels(id){return id>=7?STRAIGHT_LEVELS:LEVELS}
export function getXP(s,id){return roleLevels(id).filter(x=>(s.xp[id]||0)>=x).length}
export function migrateProgress(s){s.total=campaignLength(s);s.gear??=[];s.legacy??={power:0,armor:0};s.ammo??='he';let xp=s.xp??={};for(let r=1;r<=8;r++)if(!Number.isFinite(xp[r]))xp[r]=r>=7&&s.version<75&&s.units.some(u=>u.role===r)?STRAIGHT_LEVELS[Math.min(4,2*(chapter(s.wave)-1))]:0;s.reserve??=null;s.drill??=null;s.ritual??={};for(const k of Object.keys(ESSENCE))s.ritual[k]??=0;s.anchor??=null;s.undoRoll??=null;s.recastUsed??=false;s.rewindUsed??=false;s.decoyPosition??={depth:"front",lane:1};s.shopOrders??=0;s.orderVouchers??=0;s.rewindUses??=0;s.recastUses??=0;
 if(s.version<77&&s.shop?.includes("I07")){if(s.shop[s.lockedShop]==="I07")s.lockedShop=-1;s.shop=s.shop.map(id=>id==="I07"?(["I01","I02","I03","I04"].find(k=>!s.shop.includes(k))||null):id)}return s}
export function stats(s,id,hand="single",sub=false,marks=[]){
 const r=ROLES[id],l=getXP(s,id);let m=1+.10*(l-1);
 const sh=sub?[.55,.55]:shapes[hand]||[1,1];let am=Math.min(.60,marks.filter(x=>x==="atk").length*MARK_BONUS),hm=Math.min(.60,marks.filter(x=>x==="hp").length*MARK_BONUS),tr=s.training?.[id]||{atk:0,hp:0},ritual=ritualInfo(s).pcts,drill=s.drill||{atk:0,hp:0};
 const badge=s.badges?.includes("T01")&&["single","pair","two"].includes(hand)&&!sub?1.20:1,king=s.badges?.includes("T03")&&hand==="four"?1.10:1;
 return {...r,hp:Math.round(r.hp*m*sh[0]*badge*(1+.16*(s.legacy?.armor||0))*(1+hm+TRAIN_BONUS*tr.hp+ritual.hp/100+(drill.hp||0)/100)),atk:Math.round(r.atk*m*sh[1]*badge*king*(1+.10*(s.legacy?.power||0))*(1+am+TRAIN_BONUS*tr.atk+ritual.atk/100+(drill.atk||0)/100)),lv:l,haste:ritual.haste/100+Math.min(.24,marks.filter(x=>x==="haste").length*.12),guard:ritual.guard/100}
}
// Preserve every legacy point. Beyond eight in ONE attribute, taper the marginal return.
function blessing(k,n){
 const extra=Math.max(0,n-8);
 return +(ESSENCE[k].rate*(Math.min(n,8)+6*extra/(extra+10))).toFixed(2)
}
export const SOULS={
 volley:{name:"连弩",color:"#f6c474",values:[50,70,90]},
 refuge:{name:"壁垒",color:"#72dafa",values:[12,18,24]},
 reaper:{name:"追猎",color:"#ec92b9",values:[18,28,38]}
};
export function ritualInfo(s){
 const v=s.ritual||{},points=Object.keys(ESSENCE).reduce((n,k)=>n+(v[k]||0),0);
 const pcts=Object.fromEntries(Object.keys(ESSENCE).map(k=>[k,blessing(k,v[k]||0)]));
 const rank=[3,6,10].filter(n=>points>=n).length;
 const soul=Object.hasOwn(SOULS,s.soul)?s.soul:"volley";
 return {points,atkPct:pcts.atk,hpPct:pcts.hp,hastePct:pcts.haste,guardPct:pcts.guard,pcts,rank,soul,
  value:rank?SOULS[soul].values[rank-1]:0}
}
export function setSoul(s,key){
 if(!["roll","form"].includes(s.phase)||!Object.hasOwn(SOULS,key)||!ritualInfo(s).rank)return false;
 s.soul=key;return true
}
function triggerSoul(b,actor){
 b.procs++;
 const soul=SOULS[b.blessing.soul];
 effect(b,"sigil",actor.x,actor.y,{target:actor.id,color:soul.color,dur:.48,soul:b.blessing.soul});
 if(b.procs===1)event(b,soul.name+" · 战魂触发","good")
}
export function goldBonus(s){return Math.min(6,s.dice.filter(d=>d.mark==="gold").length*3)}
export function newGame(seed=(Math.random()*4294967295)>>>0,commander="standard",difficulty="standard",total=15){
 seed=(Number(seed)>>>0)||1;if(!COMMANDERS[commander])commander="standard";
 let s={gear:[],total:campaignLength({total}),ammo:'he',legacy:{power:0,armor:0},stance:'normal',version:79,rulesRevision:RULES_REVISION,seed,random:seed,difficulty:DIFFICULTIES[difficulty]?difficulty:"standard",training:{},ritual:{atk:0,hp:0,haste:0,guard:0},anchor:null,undoRoll:null,recastUsed:false,rewindUsed:false,decoyPosition:{depth:"front",lane:1},shopOrders:0,orderVouchers:0,rewindUses:0,recastUses:0,ritualUsed:false,ritualCount:0,ritualSpend:0,supplies:[],supplyPlan:"auto",supplyBought:false,shopSpend:0,shopUses:0,wave:1,base:20,gold:10,pop:3,xp:{1:0,2:0,3:0,4:0,5:0,6:0,7:0,8:0},reserve:null,drill:null,phase:"roll",rolled:false,rerolls:2,paid:false,refreshes:0,lockedShop:-1,shop:[],inventory:[],badges:[],units:[],facility:null,facility2:null,charge:0,streak:0,gamblerUsed:false,smithUsed:false,merchantUsed:false,witchUsed:false,wildUsed:false,sacXP:0,commander,nextId:1,income:10,spent:0,kills:0,highest:0,log:[],dice:Array.from({length:5},(_,i)=>({id:i,faces:Array.from({length:6},(_,j)=>({value:j+1,mark:null,modified:false})),face:0,value:0,mark:null,locked:false})),facOffer:null};
 s.units.push(makeUnit(s,1,"single",false,[],3,1),makeUnit(s,2,"single",false,[],1,1));refreshShop(s,true);return s;
}
export function makeUnit(s,role,hand,sub=false,marks=[],x=2,y=1){return {id:s.nextId++,role,hand,sub,marks,x,y,fought:false,group:null}}
export function rollDie(s,d){s.undoRoll=null;d.face=randInt(s,6);const f=d.faces[d.face];d.value=f.value;d.mark=f.mark}
export function roll(s){
 if(s.phase!=="roll")return false;
 if(!s.rolled){s.dice.forEach(d=>rollDie(s,d));if(s.anchor?.wave===s.wave){let d=s.dice[s.anchor.di];if(d){d.value=s.anchor.value;d.mark=null;d.face=null;d.locked=true}s.anchor=null}s.rolled=true;return true}
 if(s.rerolls<=0||s.dice.every(d=>d.locked))return false;
 let before=s.dice.map(d=>({value:d.value,mark:d.mark,face:d.face}));s.rerolls--;s.dice.filter(d=>!d.locked).forEach(d=>rollDie(s,d));s.undoRoll=before;return true
}
export function options(s){
 if(!s.rolled||s.phase!=="roll")return [];
 let out=[],keys=new Set;
 for(let mask=1;mask<32;mask++){
  let ids=Array.from({length:5},(_,i)=>i).filter(i=>mask>>i&1);
  let values=ids.map(i=>s.dice[i].value);
  function visit(k,vals){if(k===values.length){judge(vals);return}if(values[k]===0){for(let n=1;n<=6;n++)visit(k+1,vals.concat(n))}else visit(k+1,vals.concat(values[k]))}
  function judge(vals){
   let counts={};vals.forEach((v,i)=>(counts[v]??=[]).push(ids[i]));
   let groups=Object.entries(counts).map(([role,ids])=>({role:+role,ids})).sort((a,b)=>b.ids.length-a.ids.length||a.role-b.role);
   let n=vals.length,g=groups.length,kind=null,roles=[];
   if(n===5&&g===1)kind="five";
   else if(n===4&&g===1)kind="four";
   else if(n===5&&groups[0].ids.length===3&&groups[1]?.ids.length===2)kind="full";
   else if(g===n&&n===5&&Math.max(...vals)-Math.min(...vals)===4)kind="big";
   else if(g===n&&n===4&&Math.max(...vals)-Math.min(...vals)===3)kind="small";
   else if(n===3&&g===1)kind="three";
   else if(n===4&&g===2&&groups.every(x=>x.ids.length===2))kind="two";
   else if(n===2&&g===1)kind="pair";
   else if(n===1)kind="single";
   if(!kind)return;
   if(kind==="big"||kind==="small")roles=[{role:kind==="big"?8:7,ids}];else roles=groups;
   const key=kind+":"+roles.map(r=>r.role+"/"+r.ids.join(".")).join("-")+(ids.some(i=>s.dice[i].value===0)?":"+vals.join("."):"");
   if(keys.has(key))return;keys.add(key);
   let units=kind==="five"?[]:roles.map((r,i)=>({role:r.role,sub:kind==="full"&&i===1,marks:r.ids.map(id=>s.dice[id].mark).filter(Boolean)}));
   out.push({key,kind,ids,values,units,facility:kind==="five"?roles[0].role:null,pop:kind==="two"?2:kind==="five"?0:1,cash:Math.floor((5-ids.length)/2),rank:rank[kind]});
  } visit(0,[])
 }
 out.sort((a,b)=>b.rank-a.rank||b.cash-a.cash||a.key.localeCompare(b.key));
 out.push({key:"cash",kind:"cash",ids:[0,1,2,3,4],values:s.dice.map(d=>d.value),units:[],pop:0,cash:3,rank:0});
 return out;
}
export function usedPop(s){return s.units.filter(u=>!u.sub).length}
export function pay(s,n){if(s.gold<n)return false;s.gold-=n;s.spent+=n;return true}
export function gain(s,n){s.gold+=n;s.income+=n}
export function expand(s){let n=COSTS[s.pop+1];if(!["roll","form"].includes(s.phase)||!n||!pay(s,n))return false;s.pop++;return true}
export function emptyCell(s,role=1){const xs=[1,6,8].includes(role)?[4,5,3,2,1,0]:role===5?[1,0,2,3,4,5]:[2,1,3,0,4,5];for(const x of xs)for(const y of [1,2,0,3])if(!s.units.some(u=>!u.sub&&u.x===x&&u.y===y))return [x,y];return [2,1]}
export function removeGroup(s,id){let u=s.units.find(x=>x.id===id);if(!u)return false;s.units=s.units.filter(x=>u.group?x.group!==u.group:x.id!==id);return true}
function essenceQuote(s,hand,units=[],witch=false,reserve=false){
 let info=ritualInfo(s),raw=["three","four","full","big","small"].includes(hand)?2:1,points=raw;
 let base=0;
 for(let i=0;i<points;i++){
   const n=info.points+i;
   base+=n>=8?2:n>=4?RITUAL_LATE_COST:RITUAL_COST
 }
 const discount=reserve&&units.some(u=>u.marks?.includes("ritual"))?Math.min(2,base):0;
 let cost=witch?0:base-discount,choices=essenceChoices(units),gains=Object.fromEntries(Object.entries(ESSENCE).map(([k,e])=>[k,+(blessing(k,(s.ritual?.[k]||0)+points)-info.pcts[k]).toFixed(2)]));
 return {points,cost,discount,choices,gains,atkGain:gains.atk,hpGain:gains.hp,hasteGain:gains.haste,guardGain:gains.guard}
}
export function sacrificePreview(s,id,witch=false){
 let u=s.units.find(v=>v.id===id),members=u?s.units.filter(v=>u.group?v.group===u.group:v.id===id):[],eligiblePhase=witch?s.phase==="battle"&&s.commander==="witch"&&!s.witchUsed:["roll","form"].includes(s.phase),p=essenceQuote(s,u?.hand,members,witch);
 let reason=!u||u.sub?"请选择主将":!u.fought?"必须至少参加并结束过一波战斗":!eligiblePhase?"当前阶段不能献祭":s.ritualUsed?"本波已献祭一组":s.gold<p.cost?"金币不足":"";
 return {...p,eligible:!reason,reason,points:reason?0:p.points,groupSize:members.length}
}
function applyRitual(s,p,stat){stat??=p.choices[0];if(!p.eligible||!p.choices.includes(stat)||!pay(s,p.cost))return false;s.ritual??={};s.ritual[stat]=(s.ritual[stat]||0)+p.points;s.ritualUsed=true;s.ritualCount=(s.ritualCount||0)+1;s.ritualSpend=(s.ritualSpend||0)+p.cost;return true}
export function sacrifice(s,id,stat){let p=sacrificePreview(s,id);if(!applyRitual(s,p,stat))return false;return removeGroup(s,id)}
export function setFacility(s,type,slot=null){
 if(type===0){gain(s,4);return true}
 if(!FAC[type])return false;
 let list=facilities(s),same=list.find(f=>f.type===type);
 if(same){if(same.lv<2)same.lv++;else gain(s,4);return true}
 let key=!s.facility?"facility":facilityLimit(s)>1&&!s.facility2?"facility2":slot===1&&facilityLimit(s)>1?"facility2":"facility";
 if(list.length>=facilityLimit(s)&&slot===null&&facilityLimit(s)>1)return false;
 s[key]={type,lv:s.commander==="smith"&&!s.smithUsed?2:1};if(s.commander==="smith")s.smithUsed=true;return true
}
function commitRewards(s,current){
 const hadHigh=options(s).some(o=>o.rank>=4);s.streak=hadHigh?0:s.streak+1;gain(s,current.cash+goldBonus(s));s.highest=Math.max(s.highest,current.rank);s.lastHand=current.kind;
 if(current.kind==="five")s.facOffer={fixed:current.facility,choices:[current.facility,0]};
 if(current.rank>=4&&current.kind!=="five"){s.charge++;if(s.charge>=4){s.charge-=4;let choices=[];for(let f of facilities(s))if(f.lv===1)choices.push(f.type);let types=[1,2,3,4,5,6].filter(x=>!facilities(s).some(f=>f.type===x));while(choices.length<4&&types.length){choices.push(types.splice(randInt(s,types.length),1)[0])}s.facOffer={choices:[...choices,0]}}}
 s.phase="form";s.undoRoll=null;
}
function deployUnits(s,current){let group=current.kind==="full"?"g"+s.nextId:null,mainPos=null;for(let u of current.units){let pos=u.sub?mainPos:emptyCell(s,u.role);let model=makeUnit(s,u.role,current.kind,u.sub,u.marks,...pos);model.group=group;if(!u.sub)mainPos=pos;s.units.push(model)}}
export function stageHand(s,option){if(s.phase!=="roll"||!s.rolled||s.reserve)return false;let current=options(s).find(o=>o.key===option?.key);if(!current)return false;if(current.units.length)s.reserve={kind:current.kind,pop:current.pop,units:current.units.map(u=>({...u,marks:[...u.marks]}))};commitRewards(s,current);return true}
export function deployReserve(s,replace=[]){let q=s.reserve;if(s.phase!=="form"||!q)return false;const need=Math.max(0,usedPop(s)+q.pop-s.pop),rm=s.units.filter(u=>!u.sub&&replace.includes(u.id));if(rm.length!==need||replace.length!==need)return false;for(let u of rm)removeGroup(s,u.id);deployUnits(s,q);s.reserve=null;return true}
export function drillFor(kind,units=[]){let n=DRILL_BONUS[kind]||0,bonus=n&&units.some(u=>u.marks?.includes("drill"))?2:0;return {atk:n+bonus,hp:Math.ceil(n*1.25)+bonus,bonus}}
export function drillPreview(s){let q=s.reserve,p=drillFor(q?.kind,q?.units);return {eligible:s.phase==="form"&&!!q&&!s.drill&&!!s.units.length&&p.atk>0,...p}}
export function drillReserve(s,stat){let p=drillPreview(s);if(!p.eligible||!["atk","hp"].includes(stat))return false;s.drill={atk:stat==="atk"?p.atk:0,hp:stat==="hp"?p.hp:0,hand:s.reserve.kind};s.reserve=null;return true}
export function reserveSacrificePreview(s){let q=s.reserve,p=essenceQuote(s,q?.kind,q?.units||[],false,true),reason=s.phase!=="form"||!q?"没有候补棋子":s.wave<2?"第2波解锁":s.ritualUsed?"本波已献祭一组":s.gold<p.cost?"金币不足":"";return {...p,eligible:!reason,reason}}
export function sacrificeReserve(s,stat){let p=reserveSacrificePreview(s);if(!applyRitual(s,p,stat))return false;s.reserve=null;return true}
export function settle(s,option,replace=[]){
 if(s.phase!=="roll"||!s.rolled)return false;
 const current=options(s).find(o=>o.key===option.key);if(!current)return false;
 const rm=s.units.filter(u=>!u.sub&&replace.includes(u.id));const required=Math.max(0,usedPop(s)+current.pop-s.pop);if(rm.length!==required||usedPop(s)-rm.length+current.pop>s.pop)return false;
 for(let u of rm)removeGroup(s,u.id);
 if(current.units.length)deployUnits(s,current);commitRewards(s,current);return true
}
export function chooseFacility(s,type,slot=null){if(!s.facOffer?.choices.includes(type)||s.phase!=="form"||!setFacility(s,type,slot))return false;s.facOffer=null;return true}
export function canEngrave(s,di,fi,id){
 let d=s.dice[di],f=d?.faces[fi];if(!f||f.modified||d.faces.filter(x=>x.modified).length>=2||s.dice.flatMap(x=>x.faces).filter(x=>x.modified).length>=ENGRAVE_LIMIT)return false;
 if(id==="E04"&&s.dice.some(d=>d.faces.some(f=>f.value===0)))return false;return true;
}
export function engravingTargets(s,id){return s.dice.some((d,i)=>d.faces.some((f,j)=>canEngrave(s,i,j,id)))}
export function itemAvailable(s,id){let item=ITEMS[id];if(!item||id==="I07")return false;if(item.type==="纹章"&&s.badges.includes(id))return false;if(item.type==="刻印"&&!engravingTargets(s,id))return false;if(id==="I06"&&s.wave>=campaignLength(s))return false;return true}
export function shopCategory(id){return ITEMS[id]?.type==="单次"?"即时道具":ITEMS[id]?"构筑商品":"空槽"}
export const SHOP_ORDERS={any:"综合补货",instant:"即时道具",engrave:"骰面刻印",badge:"职业纹章"};
const orderMatches=(id,order)=>!!ITEMS[id]&&(order==="instant"?ITEMS[id].type==="单次":order==="engrave"?ITEMS[id].type==="刻印":order==="badge"?ITEMS[id].type==="纹章":true);
function shopPool(s){return Object.keys(ITEMS).filter(id=>itemAvailable(s,id)&&(s.wave>=5||ITEMS[id].rar!=="传说")&&(s.wave<campaignLength(s)-2||!["E01","E02","E04","E05"].includes(id)))}
export const orderCost=(order,s=null)=>order==="any"?3:(s?.orderVouchers>0?0:2);
const orderPool=(s,order)=>shopPool(s).filter(id=>!s.shop.includes(id)&&orderMatches(id,order)&&(s.inventory.length<3||ITEMS[id].type!=="单次"));
export function orderSlots(s,order){if(order==="any"||!Object.hasOwn(SHOP_ORDERS,order)||!orderPool(s,order).length)return [];return [0,1,2].filter(i=>i!==s.lockedShop)}
export function canOrder(s,order="any",slot=null){
 if(!Object.hasOwn(SHOP_ORDERS,order)||!["roll","form"].includes(s.phase)||s.refreshes>=2||s.gold<orderCost(order,s))return false;
 if(order!=="any"){let slots=orderSlots(s,order);return slot===null?slots.length>0:slots.includes(slot)}
 let kept=s.lockedShop>=0?s.shop[s.lockedShop]:null;return shopPool(s).some(id=>id!==kept&&(s.inventory.length<3||ITEMS[id].type!=="单次"))
}
function synergyWeight(s,id){let roles={T04:[3,4],T05:[1,5],T06:[7,8]}[id];return roles&&roles.every(r=>s.units.some(u=>u.role===r))?3:1}
function drawShop(s,pool){if(!pool.length)return null;let weighted=pool.map(id=>[id,({普通:s.wave>=10?55:70,稀有:s.wave>=10?35:s.wave<5?30:25,传说:s.wave>=10?10:5})[ITEMS[id].rar]/pool.filter(x=>ITEMS[x].rar===ITEMS[id].rar).length*synergyWeight(s,id)]);let x=rng(s)*weighted.reduce((t,v)=>t+v[1],0);for(let [id,w] of weighted){x-=w;if(x<=0)return id}return pool[0]}
export function refreshShop(s,free=false,order="any",slot=null){
 if(!["roll","form"].includes(s.phase)||(!free&&!canOrder(s,order,slot)))return false;
 if(!free){let cost=orderCost(order,s);if(cost===0&&order!=="any")s.orderVouchers--;pay(s,cost);s.refreshes++;s.shopSpend=(s.shopSpend||0)+cost;
 if(order!=="any"){let slots=orderSlots(s,order);slot??=slots.find(i=>!s.shop[i])??slots[0];s.shop[slot]=drawShop(s,orderPool(s,order));s.shopOrders=(s.shopOrders||0)+1;return true}}

 let kept=s.lockedShop>=0?s.shop[s.lockedShop]:null,newShop=[null,null,null];
 if(kept&&itemAvailable(s,kept))newShop[s.lockedShop]=kept;else{s.lockedShop=-1;kept=null}
 const base=shopPool(s);
 const eligible=base.filter(id=>s.inventory.length<3||ITEMS[id].type!=="单次");
 const draw=pool=>drawShop(s,pool);
 const put=(filter)=>{let i=newShop.findIndex((v,i)=>!v&&i!==s.lockedShop);if(i<0)return;newShop[i]=draw(eligible.filter(id=>!newShop.includes(id)&&filter(id)))};
 if(!newShop.some(id=>shopCategory(id)==="即时道具"))put(id=>shopCategory(id)==="即时道具");
 if(!newShop.some(id=>shopCategory(id)==="构筑商品")){if(free&&[2,5,11].includes(s.wave)&&eligible.some(id=>ITEMS[id].type==="刻印"))put(id=>ITEMS[id].type==="刻印");else if(free&&s.wave%3===0&&eligible.some(id=>ITEMS[id].type==="纹章")){if(eligible.some(id=>synergyWeight(s,id)>1))put(id=>synergyWeight(s,id)>1);else put(id=>ITEMS[id].type==="纹章")}else put(id=>shopCategory(id)==="构筑商品")}
 for(let i=0;i<3;i++)if(i!==s.lockedShop&&!newShop[i])newShop[i]=draw(eligible.filter(id=>!newShop.includes(id)))||draw(base.filter(id=>!newShop.includes(id)));
 s.shop=newShop;return true
}
export function procurementSubsidy(s){return s.wave>=2&&s.wave<=10&&!s.merchantUsed?2:0}
export function synergyDiscount(s,id){return synergyWeight(s,id)>1?2:0}
export function price(s,id){return Math.max(1,ITEMS[id].cost-synergyDiscount(s,id)-procurementSubsidy(s)-(s.commander==="merchant"&&!s.merchantUsed?2:0)-(ITEMS[id].type==="刻印"&&!s.dice.some(d=>d.faces.some(f=>f.modified))?2:0))}
export function buy(s,slot,engrave=null){
 if(!["roll","form"].includes(s.phase))return false;let id=s.shop[slot],item=ITEMS[id];if(!item||s.gold<price(s,id)||!itemAvailable(s,id))return false;
 if(item.type==="单次"&&s.inventory.length>=3)return false;
 if(item.type==="刻印"&&(!engrave||!canEngrave(s,engrave.di,engrave.fi,id)))return false;
 if(id==="E03"&&engrave.mark!==undefined&&!["atk","hp"].includes(engrave.mark))return false;
 if(id==="E01"&&engrave.target!==undefined&&(!Number.isInteger(engrave.target)||engrave.target<1||engrave.target>6||engrave.target===s.dice[engrave.di].faces[engrave.fi].value))return false;
 let cost=price(s,id);if(!pay(s,cost))return false;s.shopSpend=(s.shopSpend||0)+cost;s.merchantUsed=true;
 if(item.type==="单次")s.inventory.push(id);
 else if(item.type==="纹章")s.badges.push(id);
 else {const f=s.dice[engrave.di].faces[engrave.fi];f.modified=true;if(id==="E01")f.value=engrave.target??((f.value-1+(engrave.delta||1)+6)%6+1);else if(id==="E02")f.mark="gold";else if(id==="E03")f.mark=engrave.mark||"atk";else if(id==="E04")f.value=0;else if(id==="E05")f.mark="ritual";else if(id==="E06")f.mark="drill";else if(id==="E07")f.mark="haste"}
 s.shop[slot]=null;if(s.lockedShop===slot)s.lockedShop=-1;return true
}
export function itemTargets(s,id,di){
 if(s.phase!=="roll"||!s.rolled)return [];let d=s.dice[di];if(!d)return [];
 if(id==="I01")return !s.recastUsed?[{arg:null,value:null}]:[];
 if(id==="I06")return s.wave<campaignLength(s)&&!s.anchor&&d.value>0?[{arg:null,value:d.value}]:[];
 if(id==="I07")return canRewind(s,false)?[{arg:null,value:null}]:[];
 if(d.value<=0)return [];
 if(id==="I02")return [-1,1].map(arg=>({arg,value:(d.value-1+arg+6)%6+1}));
 if(id==="I03")return glueOptions(s,di).map(value=>({arg:value,value}));
 if(id==="I04")return s.dice.filter(x=>x.id!==di&&x.value>0&&x.value!==d.value).map(x=>({arg:x.id,value:x.value}));
 if(id==="I05"&&!s.wildUsed)return [{arg:null,value:0}];return []
}
export function useItem(s,index,di=0,arg=null){
 if(s.phase!=="roll"||!s.rolled||!s.inventory[index])return false;let id=s.inventory[index],d=s.dice[di],choices=itemTargets(s,id,di),choice=choices.find(x=>x.arg===(arg??null));if(!d||!choice)return false;
 if(id==="I01"){s.rerolls++;s.recastUsed=true;s.recastUses=(s.recastUses||0)+1;}
 else if(id==="I06")s.anchor={wave:s.wave+1,di,value:d.value};
 else if(id==="I07"){rewind(s,false)}
 else {d.value=choice.value;s.undoRoll=null;if(id==="I05")s.wildUsed=true}
 s.inventory.splice(index,1);s.shopUses=(s.shopUses||0)+1;return true
}
export const REWIND_COST=2;
export function canRewind(s,paid=true){return s.phase==="roll"&&s.rolled&&!s.rewindUsed&&(!paid||s.gold>=REWIND_COST)&&Array.isArray(s.undoRoll)&&s.undoRoll.length===s.dice.length&&s.undoRoll.some((v,i)=>v.value!==s.dice[i].value||v.mark!==s.dice[i].mark)}
function rewind(s,paid){if(!canRewind(s,paid))return false;if(paid){pay(s,REWIND_COST);s.shopSpend=(s.shopSpend||0)+REWIND_COST;s.shopUses=(s.shopUses||0)+1;}s.undoRoll.forEach((v,i)=>Object.assign(s.dice[i],v));s.undoRoll=null;s.rewindUsed=true;s.rewindUses=(s.rewindUses||0)+1;return true}
export function buyRewind(s){return rewind(s,true)}
export function glueOptions(s,di){let others=s.dice.filter((_,i)=>i!==di).map(x=>x.value);return [1,2,3,4,5,6].filter(v=>v!==s.dice[di].value&&[1,2,3].some(start=>v>=start&&v<=start+3&&[start,start+1,start+2,start+3].filter(n=>n!==v).every(n=>others.includes(n))))}
export function sellItem(s,index){if(!["roll","form"].includes(s.phase)||!Number.isInteger(index)||index<0||!s.inventory[index])return false;s.inventory.splice(index,1);gain(s,1);return true}
export function paidReroll(s){if(s.phase!=="roll"||s.paid||!pay(s,4))return false;s.paid=true;s.rerolls++;return true}
export function nextWave(s,reward="power"){
 if(s.phase!=="result"||s.wave>=campaignLength(s))return false;
 if(s.wave>=15&&s.wave%5===0){
   if(!["power","armor","repair"].includes(reward))return false;
   s.legacy??={power:0,armor:0};
   if(reward==="repair"){s.base=Math.min(20,s.base+6);gain(s,10)}
   else s.legacy[reward]++;
 }
 s.wave++;s.stance="normal";s.phase="roll";s.reserve=null;s.drill=null;s.undoRoll=null;s.rolled=false;s.rerolls=2+(s.streak>=2?1:0);if(s.streak>=2)s.streak=0;s.dice.forEach(d=>{d.value=0;d.mark=null;d.locked=false});s.paid=false;s.refreshes=0;s.gamblerUsed=s.merchantUsed=s.witchUsed=s.wildUsed=false;s.sacXP=0;s.ritualUsed=false;s.lastHand=null;s.supplyBought=false;s.supplyPlan="auto";s.recastUsed=false;s.rewindUsed=false;refreshShop(s,true);return true}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const move=(a,b,dt,speed)=>{let dx=b.x-a.x,dy=b.y-a.y,ds=Math.hypot(dx,dy);if(ds>.001){let m=Math.min(ds,dt*speed);a.x+=dx/ds*m;a.y=clamp(a.y+dy/ds*m,.35,3.65)}};
const nearest=(a,arr)=>arr.reduce((best,t)=>!best||distance(a,t)<distance(a,best)?t:best,null);
export function serializeBattle(b){return b?{...b,groupProc:[...b.groupProc]}:null}
export function deserializeBattle(data){if(!data||!Array.isArray(data.units)||!Array.isArray(data.enemies)||!Array.isArray(data.queue)||!Number.isFinite(data.t))return null;let result={...data,groupProc:new Set(data.groupProc||[]),counters:{guard:0,interrupt:0,chill:0,barrier:0,carIntercept:0,carDisarm:0,carLeak:0,frostfire:0,frostShatter:0,frostCover:0,ironward:0,straightLink:0,decoyAbsorb:0,decoyPulled:0,decoyBombs:0,...data.counters},supplyPlan:data.supplyPlan||"auto"};delete result.tactic;
 for(let u of result.units){delete u.repositionUntil;delete u.guardUntil;u.engaged??=!!u.attackTarget||u.strikes>0}
 for(let e of result.enemies){e.engaged??=!!e.attackTarget;if(e.kind==="final")e.spawnAt??=result.t}
 for(let e of result.effects||[]){if(e.type==="warning"&&e.label)e.label=e.label.split(" · ")[0]}
 return result}
export function waveFor(s){
 return s.trainingRun?{name:"炮术演练",hint:"先让盾卫拦截，再由炮手轰击密集目标。",batches:[["wood",5],["armor",1,"wood",4]]}:WAVES[s.wave-1]
}
export function startBattle(s){
 if(s.phase!=="form"||s.facOffer||s.reserve||usedPop(s)>s.pop||s.units.some(u=>!ROLES[u.role]||u.x<0||u.x>5||u.y<0||u.y>3)||new Set(s.units.filter(u=>!u.sub).map(u=>u.x+","+u.y)).size!==usedPop(s))return null;
 let b={blessing:ritualInfo(s),procs:0,t:0,base:s.base,openingGold:s.gold,units:s.units.map(u=>{let st=stats(s,u.role,u.hand,u.sub,u.marks);return {...u,...st,max:st.hp,hp:st.hp,x:u.x+1+(u.sub?.30:0),y:u.y+.5+(u.sub?.3:0),homeX:u.x+1,homeY:u.y+.5,next:st.cd,damage:0,healed:0,taken:0,slow:0,shield:0,dead:false,strikes:0,speedUntil:0,invuln:0,skillNext:6}}),enemies:[],queue:[],effects:[],killed:0,leaks:0,done:false,win:false,nextEnemy:1,facilities:facilities(s).map(f=>({...f,charge:1,next:0,until:0})),auto:true,supplyPlan:s.supplyPlan||"auto",supplyUsed:false,supplyName:null,counters:{guard:0,interrupt:0,chill:0,barrier:0,carIntercept:0,carDisarm:0,carLeak:0,frostfire:0,frostShatter:0,frostCover:0,ironward:0,straightLink:0,decoyAbsorb:0,decoyPulled:0,decoyBombs:0},drill:s.drill?{...s.drill}:null,summoned:0,warningSeq:0,events:[],damage:0,healing:0,baseLoss:0,slowZone:null,sacrificedXP:[],groupProc:new Set(),wave:s.wave,startIds:s.units.map(u=>u.id),startRoles:s.units.map(u=>u.role),fallen:0};
 b.signal=!!s.gear?.includes("signal");
 if(s.gear?.includes("shield"))for(const ally of b.units)if([1,6,8].includes(ally.role))ally.shield=Math.round(ally.max*.20);
 let scare=b.facilities.find(f=>f.type===1);if(scare){let hp=decoyHP(s,scare.lv),pos=decoyPlacement(s);b.units.push({id:-1,role:0,name:"稻草人",hp,max:hp,atk:0,range:0,cd:99,speed:0,color:"#d7a855",x:pos.x,y:pos.y,dead:false,shield:0,decoy:true})}
 waveFor(s).batches.forEach((batch,j)=>{let offset=0;for(let i=0;i<batch.length;i+=2)for(let k=0;k<batch[i+1];k++){b.queue.push({at:j*([4,6,7,8,9].includes(s.wave)?4:5)+offset*.36,type:batch[i],y:s.trainingRun?1.25+.34*(offset%3):.5+randInt(s,4)});offset++}});
 b.queue.sort((a,b)=>a.at-b.at);s.phase="battle";return b
}
const living=(arr)=>arr.filter(x=>!x.dead&&x.hp>0);
function event(b,text,kind="info"){b.events??=[];b.events.push({time:b.t,text,kind});if(b.events.length>35)b.events.shift()}
function effect(b,type,x,y,extra={}){b.effects.push({type,x,y,at:b.t,...extra});if(type==="warning"){b.warningSeq++;event(b,extra.label||"危险区域预警","warn")}}

function death(s,b,t){
 if(t.dead)return;t.dead=true;t.hp=0;effect(b,"death",t.x,t.y,{color:t.color});
 if(t.side==="enemy"){b.effects=b.effects.filter(e=>e.castId!==t.id);b.killed++;if(t.kind==="bomb"&&!t.detonated){b.counters.carDisarm=(b.counters.carDisarm||0)+1;event(b,"攻城车被提前拆除","good");effect(b,"heal",t.x,t.y,{text:"拆除！"})}if(t.boss)event(b,t.name+" 被击败","good");return}if(!t.decoy){b.fallen++;event(b,t.name+" 阵亡","warn")}
 if(t.group&&!b.groupProc.has(t.group)){let ally=b.units.find(u=>u.group===t.group&&u.id!==t.id&&!u.dead&&u.hp>0);if(ally){b.groupProc.add(t.group);ally.hp=Math.min(ally.max,ally.hp+ally.max*(s.badges.includes("T02")?.25:.15));ally.speedUntil=b.t+(s.badges.includes("T02")?5:3);effect(b,"heal",ally.x,ally.y,{text:"共鸣"})}}
}
function hit(s,b,target,raw,origin=null){
 if(!target||target.dead||target.hp<=0||target.invuln>b.t)return;
 if(b.t<10){
  if(target.side==="enemy"&&origin?.role)raw*=s.stance==="rush"?1.25:s.stance==="guard"?.90:1;
  if(target.role&&origin?.side==="enemy")raw*=s.stance==="rush"?1.2:s.stance==="guard"?.75:1;
 }
 if(target.side==="enemy"&&omen(s)==="铁甲"&&b.t<12)raw*=.80;
 if(origin?.side==="enemy"&&omen(s)==="狂怒"&&b.t>=10)raw*=1.30;
 if(b.blessing?.value && b.blessing.soul==="reaper" && origin?.role && target.side==="enemy" && target.hp<=target.max*.4){
   raw*=1+b.blessing.value/100;
   if(!target.hunted){target.hunted=true;triggerSoul(b,target)}
 }
 if(target.role===6&&origin?.boss&&!target.dodged&&b.units.some(a=>a!==target&&!a.dead&&!a.decoy)){
    target.dodged=true;effect(b,"heal",target.x,target.y,{target:target.id,text:"卸力"});raw*=.50
   }
   if(origin?.kind==="final")raw*=1+.20*(origin.pressure||0);
 if(b.signal&&origin?.role&&target.id===b.focus?.id&&b.focus.until>b.t)raw*=1.15;
 const pierce=origin?.role&&(target.elite||target.boss)&&s.gear?.includes("breach")?.12:0;
 let armor=Math.max(0,(target.armor||0)-pierce-(target.shatterUntil>b.t?.15:target.armorUntil>b.t?.1:0)-(target.supplyArmorUntil>b.t?.15:0)),reduction=target.side!=="enemy"&&target.role===1?.08:0;
 if(target.side!=="enemy"&&!target.decoy&&b.units.some(u=>u.role===1&&u.lv===5&&!u.dead&&distance(u,target)<=2))reduction=Math.max(reduction,.1);
 if(target.side!=="enemy"&&!target.decoy)reduction=Math.min(.35,1-(1-reduction)*(1-(target.guard||0)));
 if(target.side==="enemy"&&target.freezeUntil>b.t&&target.exposedFreeze)raw*=1.15;if(target.side==="enemy"&&target.iceExposedUntil>b.t&&origin?.role&&origin.role!==3)raw*=origin.role===4?1.30:1.15;let n=Math.max(1,Math.round(raw*(1-armor)*(1-reduction))),barrier=target.kind==="final"&&origin?.role===4&&(target.shield||0)>0,shield=Math.min(target.shield||0,barrier?Math.round(n*1.6):n);
 if(b.blessing?.value && b.blessing.soul==="refuge" && target.role && !target.savedBySoul && target.hp-(n-shield)<=target.max*.5){
   target.savedBySoul=true;target.shield=(target.shield||0)+Math.round(target.max*b.blessing.value/100);
   shield=Math.min(target.shield,n);triggerSoul(b,target)
 }
 target.shield=(target.shield||0)-shield;let hpLoss=Math.max(0,n-(barrier?Math.ceil(shield/1.6):shield));let effective=Math.min(target.hp,hpLoss);target.hp-=hpLoss;if(target.decoy)b.counters.decoyAbsorb=(b.counters.decoyAbsorb||0)+effective+shield;
 if(barrier){b.counters.barrier+=shield;if(target.shield<=0){event(b,"炮手击破骰神护盾！","good");effect(b,"burst",target.x,target.y,{r:1.3,color:"#f5dc9a",dur:.65})}}
 if(target.hp>0&&target.kind==="blue"&&target.healCast&&[3,6].includes(origin?.role)){target.healCast=null;target.nextSkill=b.t+5;target.attackTarget=null;b.counters.interrupt++;event(b,origin.name+" · 打断双子治疗","good");effect(b,"heal",target.x,target.y,{text:"断疗！"});b.effects=b.effects.filter(e=>!(e.castId===target.id))}
 if(target.hp>0&&target.kind==="final"&&target.slam&&!target.slam.chilled&&origin?.role===3){target.slam.chilled=true;b.counters.chill++;event(b,"冰法 · 陨石威力降低25%","good");effect(b,"heal",target.x,target.y,{text:"霜蚀！"})}if(target.side==="enemy"){b.damage+=effective;if(origin&&origin.side!=="enemy"&&typeof origin.damage==="number")origin.damage+=effective}else{target.taken=(target.taken||0)+effective;}
 effect(b,"damage",target.x,target.y,{target:target.id,text:hpLoss>0?Math.round(hpLoss):"护盾 "+Math.round(shield),enemy:target.side==="enemy"});if(origin&&origin.role!==4)effect(b,"hit",origin.x,origin.y,{source:origin.id,target:target.id,role:origin.role,tx:target.x,ty:target.y,color:origin.color||"#ffc574"});
 if(target.hp<=0){if(target.role===1&&target.lv===5&&!target.saved){target.hp=1;target.invuln=b.t+1.5;target.saved=true}else death(s,b,target)}
 if(!target.dead&&target.role===1&&target.lv>=3&&origin?.side==="enemy"&&!origin.dead&&origin.range<1&&(!target.reflectAt||target.reflectAt<=b.t)){target.reflectAt=b.t+2;hit(s,b,origin,Math.min(10,Math.round((n-shield)*.2)))}
}
function heal(b,u,n,shield=false,origin=null){if(!u||u.dead)return;if(b.pressure&&origin?.role===5)n*=.75;let old=u.hp;u.hp=Math.min(u.max,u.hp+n);if(shield&&old+n>u.max)u.shield=Math.max(u.shield||0,Math.min(u.max*.2,(u.shield||0)+old+n-u.max));if(u.hp>old){b.healing+=u.hp-old;if(origin)origin.healed=(origin.healed||0)+u.hp-old;effect(b,"heal",u.x,u.y,{target:u.id,source:origin?.id,text:"+"+Math.round(u.hp-old)})}}
export function enemyStats(s,type){let cfg=ENEMIES[type],diff=DIFFICULTIES[s.difficulty]||DIFFICULTIES.standard,mod=s.wave>=4&&["night","veteran"].includes(s.difficulty),press=[4,6,7,8,9].includes(s.wave)&&!cfg.boss&&type!=="bomb",scale=(mod?diff.hp:1)*(press?([8,9].includes(s.wave)?1.08:1.12):1),as=(mod?diff.atk:1)*(press?1.10:1);const depth=Math.max(0,s.wave-15);
 scale*=1+depth*(cfg.boss?.035:.073);
 as*=1+depth*(cfg.boss?.019:.036);
 return {...cfg,speed:omen(s)==="疾行"?cfg.speed*1.25:cfg.speed,hp:Math.round(cfg.hp*scale),atk:Math.round(cfg.atk*as)}}
function spawn(s,b,q){let cfg=enemyStats(s,q.type);
 let max=cfg.hp;let e={...cfg,kind:q.type,id:"e"+b.nextEnemy++,side:"enemy",spawnAt:b.t,max,hp:max,x:q.x??12.5,y:q.y,next:b.t+cfg.cd,slows:{},freezeUntil:0,freezeResist:0,armorUntil:0,dead:false,nextSlam:Math.max(7,b.t+1.5),nextSkill:b.t+5,summonCount:0,skillCount:0,healCount:0,phase2:false};b.enemies.push(e);if(e.boss)event(b,e.name+" 登场","warn");return e
}
export function focusFire(b,id){
 if(!b||b.done||b.t<(b.focus?.ready||0))return false;
 const enemy=b.enemies.find(e=>e.id===id&&!e.dead&&e.hp>0);
 if(!enemy)return false;
 b.focus={id,until:b.t+5,ready:b.t+(b.signal?8:12)};
 event(b,"集火 · "+enemy.name,"good");
 return true
}
function pickEnemy(u,list,b,s){
 if(!list.length)return null;
 let inRange=list.filter(e=>distance(u,e)<=u.range);
 if(b.focus?.until>b.t){const marked=inRange.find(e=>e.id===b.focus.id);if(marked)return marked}
 let cars=inRange.filter(e=>e.kind==="bomb");if([1,2,3,4,7,8].includes(u.role)&&cars.length){let urgent=cars.filter(e=>e.fuse||e.x<5.5||u.role===2||u.role===3);if(urgent.length)return urgent.find(e=>e.id===u.attackTarget)||urgent.sort((a,b)=>a.x-b.x||a.hp-b.hp)[0]}
 if(u.role===1){let near=list.filter(e=>e.kind==="bomb"&&!e.fuse&&distance(u,e)<=2.8);if(near.length)return near.sort((a,b)=>a.x-b.x)[0]}
 if(u.role===3){let t=inRange.find(e=>e.kind==="blue"&&e.healCast)||inRange.find(e=>e.kind==="final"&&e.slam&&!e.slam.chilled)||inRange.find(e=>e.kind==="boss"&&e.slam&&!e.slam.frostWeakened&&b.units.some(a=>a.role===4&&!a.dead&&distance(a,e)<=a.range));if(t)return t;
 let targets=new Set(b.units.filter(a=>a.role===4&&!a.dead&&a.attackTarget).map(a=>a.attackTarget));let support=inRange.filter(e=>targets.has(e.id));if(support.length)return support.find(e=>e.iceExposedUntil<=b.t)||nearest(u,support);
 let cannons=b.units.filter(a=>a.role===4&&!a.dead);let shared=inRange.filter(e=>cannons.some(a=>distance(a,e)<=a.range));if(shared.length)return nearest(u,shared.filter(e=>e.boss||["armor","eliteArmor"].includes(e.kind)).length?shared.filter(e=>e.boss||["armor","eliteArmor"].includes(e.kind)):shared)}
 if(u.role===4){let t=inRange.find(e=>e.kind==="final"&&e.shield>0)||inRange.find(e=>e.kind==="boss"&&e.slam&&!e.slam.frostWeakened&&e.iceExposedUntil>b.t);if(t)return t}
 if(u.role===6){let t=list.find(e=>e.kind==="blue"&&distance(u,e)<=6);if(t)return t}
 if(u.role===2&&inRange.length){let urgent=inRange.filter(e=>e.x<3&&!e.boss);return (urgent.length?urgent:inRange).reduce((x,y)=>x.hp/x.max<y.hp/y.max?x:y)}
 if(u.role===4){let hard=inRange.filter(e=>["armor","eliteArmor"].includes(e.kind)||e.boss);if(hard.length){let marked=hard.filter(e=>e.iceExposedUntil>b.t);return nearest(u,marked.length?marked:hard)}let marked=inRange.filter(e=>e.iceExposedUntil>b.t);if(marked.length)return nearest(u,marked);
  const r=AMMO[s.ammo||"he"].radius;
  if(inRange.length>1)return inRange.map(e=>({e,score:list.reduce((n,v)=>n+Math.max(0,1-distance(e,v)/r),0)-distance(u,e)*.06})).sort((a,b)=>b.score-a.score)[0].e
 }
 if(u.role===6){let back=list.filter(e=>["shooter","eliteShooter","mother","blue"].includes(e.kind)&&distance(u,e)<=6);if(back.length)return nearest(u,back)}
 return nearest(u,inRange.length?inRange:list)
}
function shatter(b,e){if(!e||e.dead||e.hp<=0||e.kind==="bomb"&&e.fuse)return;if(e.kind==="boss"&&e.slam&&!e.slam.frostWeakened){e.slam.frostWeakened=true;event(b,"霜火冻裂 · 重锤弱化15%","good");effect(b,"heal",e.x,e.y,{text:"重锤弱化"})}if(!(e.shatterUntil>b.t)){b.counters.frostShatter=(b.counters.frostShatter||0)+1;if(!e.boss&&e.kind!=="bomb"){e.x=Math.min(12.5,e.x+.65);e.next=Math.max(e.next,b.t+.45)}effect(b,"heal",e.x,e.y,{text:"冻裂"})}e.shatterUntil=Math.max(e.shatterUntil||0,b.t+3)}
function slow(e,key,amount,until){e.slows??={};e.slows[key]={amount,until}}
function getSlow(e,t){return Math.min(e.boss?.2:.5,Math.max(0,...Object.values(e.slows||{}).filter(x=>x.until>t).map(x=>x.amount)))}
function radius(f){return f.type===3?(f.lv===2?2.3:2):(f.lv===2?1.8:1.5)}
function bestArea(enemies,r){let candidates=[...enemies];for(let i=0;i<enemies.length;i++)for(let j=i+1;j<enemies.length;j++){let a=enemies[i],b=enemies[j];if(distance(a,b)<=2*r)candidates.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2})}let best=null,count=0;for(let p of candidates){let n=enemies.filter(e=>distance(e,p)<=r).length;if(n>count){best=p;count=n}}return {point:best,count}}
function sentinelTargets(enemies){return enemies.filter(e=>distance(e,{x:.25,y:2})<=5)}
export function facilityReady(b,point=null,auto=false,slot=0){
 if(!b||b.done)return false;
 let f=b.facilities?.[slot];if(!f||f.charge<1)return false;
 let enemies=living(b.enemies),units=living(b.units),r=radius(f);
 if(f.type===1){let d=units.find(u=>u.decoy);return !!d&&enemies.some(e=>!e.boss&&e.kind!=="mother"&&distance(e,d)<=3.5)}
 if(f.type===2)return sentinelTargets(enemies).length>0;
 if(f.type===3||f.type===4)return point?enemies.some(e=>distance(e,point)<=r):bestArea(enemies,r).count>=(auto?2:1);
 if(f.type===5)return units.filter(u=>!u.decoy&&u.hp/u.max<(auto?.65:1)).length>=(auto?2:1)||auto&&units.some(u=>!u.decoy&&u.hp/u.max<.35);
 if(f.type===6)return enemies.filter(e=>!e.boss&&e.hp/e.max<=(f.lv===2?.18:.14)).length>=(auto?2:1);
 return false
}
export function useFacility(s,b,point=null,slot=0){
 if(!facilityReady(b,point,false,slot))return false;
 let f=b.facilities[slot],enemies=living(b.enemies),r=radius(f);
 let target=point||bestArea(enemies,r).point;f.charge=0;f.firedAt=b.t;f.aimPoint=target?{x:target.x,y:target.y}:null;event(b,FAC[f.type].name+" · 技能释放","good");
 if(f.type===1){let d=b.units.find(u=>u.decoy&&!u.dead);f.until=b.t+(f.lv===2?6:5);d.shield=Math.min(d.max*.25,(d.shield||0)+d.max*.25);effect(b,"zone",d.x,d.y,{r:4,color:"#e9ba64",dur:f.lv===2?6:5})}
 if(f.type===2){f.until=b.t+(f.lv===2?8:6);effect(b,"zone",.5,2,{r:2,color:"#e9ba64",dur:2})}
 if(f.type===3){for(let e of enemies)if(distance(e,target)<=r)slow(e,"facility",.4,b.t+(f.lv===2?6:5));effect(b,"zone",target.x,target.y,{r,color:"#9bd4ef",dur:f.lv===2?6:5})}
 if(f.type===4){for(let e of enemies)if(distance(e,target)<=r)hit(s,b,e,(f.lv===2?150:110)* (1+.15*(chapter(s.wave)-1)));effect(b,"burst",target.x,target.y,{r,color:"#efad54",dur:.6})}
 if(f.type===5){for(let u of living(b.units))if(!u.decoy)heal(b,u,u.max*(f.lv===2?.35:.28));effect(b,"zone",3.5,2,{r:4,color:"#a7dfb0",dur:1})}
 if(f.type===6){for(let e of enemies)if(!e.boss&&e.hp/e.max<=(f.lv===2?.18:.14))death(s,b,e);effect(b,"zone",7,2,{r:5,color:"#c392d6",dur:1})}
 return true
}
export function useSupply(s,b,index,point=null){let type=s.supplies?.[index],units=living(b?.units||[]).filter(u=>!u.decoy),enemies=living(b?.enemies||[]);if(!SUPPLIES[type]||s.phase!=="battle"||!b||b.done||b.supplyUsed||!units.length)return false;
 if(type==="ward"){if(!units.some(u=>(u.shield||0)<u.max*.35))return false;for(let u of units){u.shield=Math.max(u.shield||0,u.max*.35);effect(b,"heal",u.x,u.y,{text:"护盾"})}}
 if(type==="heal"){if(!units.some(u=>u.hp<u.max*.92))return false;for(let u of units){heal(b,u,u.max*.40);u.rallyUntil=b.t+5}}
 if(type==="bomb"){let p=point||bestArea(enemies,1.8).point;if(!p||!enemies.some(e=>distance(e,p)<=1.8))return false;for(let e of enemies)if(distance(e,p)<=1.8){hit(s,b,e,210+50*(chapter(s.wave)-1));e.supplyArmorUntil=b.t+6}effect(b,"burst",p.x,p.y,{r:1.8,color:"#efad54",dur:.9})}
 b.supplyUsed=true;b.supplyName=type;s.supplies.splice(index,1);s.shopUses=(s.shopUses||0)+1;event(b,SUPPLIES[type].name+" · 军备已使用","good");return true
}
function autoSupply(s,b){
 if(b.supplyUsed||b.supplyPlan==="hold"||!s.supplies.length)return false;
 let units=living(b.units).filter(u=>!u.decoy),enemies=living(b.enemies);if(!units.length||!enemies.length)return false;
 let bossWave=s.wave%5===0,bosses=enemies.filter(e=>e.boss),pending=bossWave&&!bosses.length&&b.queue.some(q=>ENEMIES[q.type].boss);
 let wounded=units.filter(u=>u.hp/u.max<.70),critical=units.filter(u=>u.hp/u.max<.35),lost=units.reduce((sum,u)=>sum+u.max-u.hp,0),hp=units.reduce((sum,u)=>sum+u.max,0);
 // Delay boss-wave gear for the boss, unless the army is in immediate danger.
 let emergency=critical.length>0&&lost>=hp*.25;
 if(pending&&!emergency)return false;
 let slam=bosses.find(e=>e.slam&&e.slam.at>b.t);
 let list=b.supplyPlan==="auto"?[...new Set(s.supplies)]:[b.supplyPlan];
 const has=t=>list.includes(t)&&s.supplies.includes(t),use=(t,p=null)=>useSupply(s,b,s.supplies.indexOf(t),p);
 if(has("ward")&&(slam||critical.length>=1&&wounded.length>=2||lost>=hp*.32))return use("ward");
 if(has("heal")&&(lost>=hp*.26&&(wounded.length>=2||critical.length)||critical.some(u=>[1,8].includes(u.role))||units.length===1&&critical.length))return use("heal");
 if(has("bomb")){
  let points=[...enemies];for(let i=0;i<enemies.length;i++)for(let j=i+1;j<enemies.length;j++)if(distance(enemies[i],enemies[j])<=3.6)points.push({x:(enemies[i].x+enemies[j].x)/2,y:(enemies[i].y+enemies[j].y)/2});
  let best=null,score=0;for(let p of points){let n=enemies.filter(e=>distance(e,p)<=1.8).reduce((n,e)=>n+(e.boss?2.5:e.armor>=.25?1.65:1),0);if(n>score){score=n;best=p}}
  let urgent=enemies.filter(e=>e.kind==="bomb"&&(e.x<5||e.fuse)).sort((a,b)=>a.x-b.x)[0];if(urgent)return use("bomb",urgent);if(score>=3.2||bosses.some(e=>e.hp/e.max<.76&&e.hp/e.max>.12)&&score>=2.5)return use("bomb",best);
 }
 return false
}
export function witchSacrifice(s,b,id,stat){
 if(s.phase!=="battle"||s.commander!=="witch"||s.witchUsed||!b||b.done)return false;
 let u=b.units.find(q=>q.id===id&&!q.dead&&q.fought&&q.hp/q.max<=.3&&!q.decoy&&!q.sub),p=sacrificePreview(s,id,true);
 if(!u||!applyRitual(s,p,stat))return false;s.witchUsed=true;b.blessing=ritualInfo(s);
 let members=b.units.filter(q=>u.group?q.group===u.group:q.id===u.id);
 for(let m of members){if(!m.dead){m.dead=true;m.hp=0;effect(b,"death",m.x,m.y,{color:"#d891dc"});b.fallen++}}
 removeGroup(s,id);
 for(let ally of living(b.units))if(!ally.decoy){let st=stats(s,ally.role,ally.hand,ally.sub,ally.marks);let fraction=ally.hp/ally.max;ally.max=st.hp;ally.hp=Math.min(ally.max,Math.max(1,ally.max*fraction));ally.atk=st.atk;ally.haste=st.haste;ally.guard=st.guard;if(distance(ally,u)<=2)ally.witchUntil=b.t+4}
 stat??=p.choices[0];event(b,"遗愿献祭 · 全军"+ESSENCE[stat].label+" +"+p.gains[stat]+"%","good");return true
}
function ready(u,target,t,cd){u.period=cd;if(u.attackTarget!==target.id){u.attackTarget=target.id;if(!u.engaged){u.engaged=true;u.next=Math.max(u.next,t+cd*.95);return false}}if(t+1e-8<u.next)return false;u.next=t+cd;return true}
function forget(u){u.attackTarget=null}
function separate(units,dt){for(let i=0;i<units.length;i++)for(let j=i+1;j<units.length;j++){let a=units[i],b=units[j];if(a.dead||b.dead||a.decoy||b.decoy)continue;let dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);if(d>=.43)continue;let push=Math.min(.10,dt*.9)*(1-d/.43);if(d<.005){dy=(a.id<b.id?1:-1);dx=0;d=1}if(push>0){a.y=clamp(a.y+dy/d*push,.35,3.65);b.y=clamp(b.y-dy/d*push,.35,3.65);a.x=clamp(a.x+dx/d*push,.45,12.45);b.x=clamp(b.x-dx/d*push,.45,12.45)}}}
// The flight is simulation state. IDs keep queued shots valid across a save roundtrip.
function fireShell(s,b,u,t,raw){
 const key=s.ammo||"he",ammo=AMMO[key];
 const dur=.05*Math.round(5+Math.min(5,distance(u,t)*1.5));
 const shot={key,source:u.id,target:t.id,at:b.t,dur,x:u.x,y:u.y,tx:t.x,ty:t.y,raw,
  r:ammo.radius,color:ammo.color,volley:b.blessing?.soul==="volley"&&b.blessing.value&&u.strikes%4===0};
 (b.shells??=[]).push(shot);
 effect(b,"launch",u.x,u.y,{source:u.id,target:t.id,dur});
 b.counters.fired=(b.counters.fired||0)+1
}
function advanceShells(s,b){
 if(!b.shells?.length)return;
 b.shells=b.shells.filter(q=>{
  const u=b.units.find(a=>a.id===q.source);
  if(!u)return false;
  const t=b.enemies.find(a=>a.id===q.target&&!a.dead);
  // Track a live target, then retain its last location if it dies in flight.
  if(t){q.tx=t.x;q.ty=t.y}
  if(b.t+1e-7<q.at+q.dur)return true;
  const ammo=AMMO[q.key],point={x:q.tx,y:q.ty},enemies=living(b.enemies);
  const inside=enemies.map(e=>({e,d:distance(e,point)})).filter(v=>v.d<=q.r+1e-8);
  const ids=inside.map(v=>v.e.id);
  effect(b,"impact",point.x,point.y,{source:q.source,key:q.key,target:t?.id,ids,r:q.r,color:q.color,dur:.58});
  b.counters.splash=(b.counters.splash||0)+inside.filter(v=>v.e!==t).length;
  b.counters.bestBlast=Math.max(b.counters.bestBlast||0,inside.length);
  for(const {e,d} of inside){
   const wave=1-d/q.r;
   const strength=e===t?ammo.power:ammo.splash*(.35+.65*wave);
   hit(s,b,e,q.raw*strength,u);
   if(q.key==="frost"&&!e.dead)slow(e,"shell",.30,b.t+2)
  }
  let raw=q.raw*ammo.power;
  if(q.volley){
   const other=nearest(point,enemies.filter(e=>!e.dead&&e!==t&&distance(e,point)<=2.4));
   if(other){triggerSoul(b,u);hit(s,b,other,u.atk*b.blessing.value/100,u)}
  }
  if(t&&t.iceExposedUntil>b.t){shatter(b,t);if(!(b.frostSpreadAt>b.t)){let near=nearest(t,enemies.filter(e=>e!==t&&!e.dead&&!e.boss&&e.kind!=="bomb"&&distance(e,t)<=1.25));if(near){effect(b,"burst",near.x,near.y,{label:"霜火扩散",color:"#8be4ff",dur:.55,r:1.1});shatter(b,near);hit(s,b,near,raw*.85,u);b.frostSpreadAt=b.t+3}}if(!(b.frostCoverAt>b.t)){let front=nearest(t,living(b.units).filter(a=>[1,8].includes(a.role)&&distance(a,t)<=2.25));if(front&&(front.shield||0)<front.max*.25){let grant=Math.min(front.max*(s.badges.includes("T04")?.15:.10),front.max*.25-(front.shield||0));front.shield=(front.shield||0)+grant;b.frostCoverAt=b.t+3;b.counters.frostCover=(b.counters.frostCover||0)+grant;effect(b,"heal",front.x,front.y,{text:"冻裂护盾"})}}}
  if(t&&s.badges.includes("T04")&&t.iceExposedUntil>b.t&&!(b.frostfireAt>b.t)){b.frostfireAt=b.t+3;b.counters.frostfire=(b.counters.frostfire||0)+1;for(let e of [t,...enemies.filter(e=>e!==t&&!e.dead&&distance(e,t)<=1.1).sort((a,b)=>distance(a,t)-distance(b,t)).slice(0,2)]){hit(s,b,e,raw*.70,u);shatter(b,e)}effect(b,"burst",t.x,t.y,{r:1.1,color:"#a3d8e6",dur:.45});event(b,"霜火共鸣 · 连携炮击","good")}
  if(t&&u.lv===5)t.armorUntil=b.t+4;
  return false
 })
}
export function step(s,b,dt=.05){
 if(!b||b.done||s.phase!=="battle"||b.wave!==s.wave||dt<=0)return;b.t+=dt;
 while(b.queue[0]?.at<=b.t)spawn(s,b,b.queue.shift());
 advanceShells(s,b);
 let enemies=living(b.enemies),units=living(b.units);
 autoSupply(s,b);enemies=living(b.enemies);
 for(let i=0;i<b.facilities.length;i++){let f=b.facilities[i];if(b.auto&&f.charge){
  let bosses=enemies.filter(e=>e.boss),warming=s.wave%5===0&&!bosses.length&&b.queue.some(q=>ENEMIES[q.type].boss);
  let danger=enemies.some(e=>e.x<3)||units.some(u=>!u.decoy&&u.hp/u.max<.35),point=null;
  if(!warming||danger||f.type===1){
   if((f.type===3||f.type===4)&&enemies.some(e=>e.kind==="bomb"&&e.x<6)){point=enemies.filter(e=>e.kind==="bomb"&&e.x<6).sort((a,b)=>a.x-b.x)[0]}else if((f.type===3||f.type===4)&&bosses.length){let target=bosses.find(e=>e.kind==="final"&&e.shield>0)||bosses[0];if(enemies.length===1||enemies.filter(e=>distance(e,target)<=radius(f)).length>=2||target.shield>0)point=target}
   if((f.type!==2||b.t>=5)&&facilityReady(b,point,!point,i))useFacility(s,b,point,i);
  }}
  if(f.type===2&&f.next<=b.t){let pool=sentinelTargets(enemies),target=pool.filter(e=>e.kind==="bomb").sort((a,b)=>a.x-b.x)[0]||nearest({x:.25,y:2},pool);if(target){hit(s,b,target,(f.lv===2?25:19)*(1+.2*(chapter(s.wave)-1)),{x:.25,y:2,color:"#edce84"});f.next=b.t+1.1/(f.until>b.t?1.6:1)}}}
 for(let u of units){
  if(u.dead||u.decoy)continue;
  enemies=living(b.enemies);if(!enemies.length){forget(u);continue;}
  let speed=u.haste||0;if(u.speedUntil>b.t)speed+=s.badges.includes("T02")?.25:.2;if(s.badges.includes("T02")&&u.group&&units.some(a=>a.id!==u.id&&a.group===u.group&&!a.dead))speed+=.12;if(u.witchUntil>b.t)speed+=.25;if(u.rallyUntil>b.t)speed+=.15;
  speed+=Math.max(0,...units.filter(a=>a.role===8&&!a.dead&&a!==u&&distance(a,u)<=(a.lv===5?2.4:a.lv>=3?2.2:2)).map(a=>a.lv===5?.17:a.lv>=3?.14:.10));
  if(s.badges.includes("T03")&&units.some(a=>a.hand==="four"&&!a.dead&&a!==u&&distance(a,u)<=2))speed+=.1;
  const cd=Math.max(.25,u.cd/(1+Math.min(.5,speed)));
  if(u.role===5){
   let allies=living(b.units).filter(a=>a.id!==u.id&&!a.decoy&&distance(u,a)<=6),injured=allies.filter(a=>a.hp<a.max).sort((a,b)=>a.hp/a.max-b.hp/b.max);
   let t=injured.find(a=>a.id===u.attackTarget&&distance(u,a)<=u.range)||injured[0]||(u.lv>=3?allies.filter(a=>(a.shield||0)<a.max*.2).sort((a,b)=>(a.shield||0)/a.max-(b.shield||0)/b.max)[0]:null);
   if(t){if(distance(u,t)>u.range){forget(u);move(u,t,dt,u.speed)}else if(ready(u,t,b.t,cd)){let extra=0;if(s.badges.includes("T05")&&t.role===1&&t.hp/t.max<.35&&!t.ironSaved){t.ironSaved=true;extra=t.max*.10;effect(b,"burst",t.x,t.y,{label:"铁壁救援",r:1,color:"#85ffbb",dur:.6});b.counters.ironward=(b.counters.ironward||0)+1;event(b,"铁壁誓约 · 紧急救治","good")}heal(b,t,u.atk+extra,u.lv>=3,u);if(u.lv===5){let ally=injured.find(a=>a!==t&&distance(a,t)<=2);heal(b,ally,u.atk*.7,true,u)}}}
   else{let enemy=nearest(u,enemies.filter(e=>distance(u,e)<=u.range));if(enemy){if(ready(u,enemy,b.t,cd))hit(s,b,enemy,u.atk*.25,u)}else{forget(u);let front=nearest(u,units.filter(a=>!a.dead&&!a.decoy&&[1,6,8].includes(a.role)));if(front&&distance(u,front)>2.2)move(u,front,dt,u.speed*.8)}}continue
  }
  let t=pickEnemy(u,enemies,b,s);if(!t)continue;

  if(distance(u,t)>u.range){forget(u);if(b.t>2.0||[1,6,8].includes(u.role)||t.x<=u.x+u.range+2||t.x<u.x)move(u,t,dt,u.speed);continue}
  if(!ready(u,t,b.t,cd))continue;
  u.strikes++;
  let raw=u.atk,straight=u.role===7&&s.badges.includes("T06")&&units.some(a=>a.role===8&&!a.dead&&distance(a,t)<=2.5);if(straight){effect(b,"burst",u.x,u.y,{label:"顺子共鸣",color:"#f9cc74",r:1,dur:.5});raw*=1.10};if(u.role===2&&!t.boss&&t.hp/t.max<=.3)raw*=1.20;if(u.role===2&&t.kind==="bomb")raw*=1.30;
  if(u.role===6){if(["shooter","eliteShooter","mother","blue"].includes(t.kind))raw*=1.25;else if(t.boss){
    const flank=t.attackTarget!=null&&t.attackTarget!==u.id&&units.some(a=>a.id===t.attackTarget&&!a.dead);
    raw*=flank?1.2:.75;
    if(flank&&!u.flanked){u.flanked=true;event(b,"刺客 · 抓住首领侧翼空隙","good");effect(b,"heal",u.x,u.y,{target:u.id,text:"侧击"})}
   }}if(u.role===6&&u.lv>=3&&rng(s)<.25)raw*=1.6;
  if(u.role===4&&(["armor","eliteArmor"].includes(t.kind)||t.boss&&u.lv>=3))raw*=u.lv>=3?1.40:1.25;

  if(u.role===4){fireShell(s,b,u,t,raw);continue}
  if(u.role===1&&u.strikes%3===0&&units.some(a=>a.role===5&&!a.dead)){
    const nearby=enemies.filter(a=>a!==t&&!a.dead&&!a.boss&&distance(a,u)<=1.45).sort((a,c)=>distance(a,u)-distance(c,u)).slice(0,2);
    if(nearby.length)effect(b,"burst",u.x,u.y,{label:"盾震",r:1.45,color:"#71cdd2",dur:.34});
    for(const e of nearby)hit(s,b,e,raw*.8,u)
  }
  hit(s,b,t,raw,u);
  if(b.blessing?.value && b.blessing.soul==="volley" && u.strikes%4===0){
   const other=nearest(t,enemies.filter(e=>!e.dead&&e!==t&&distance(e,t)<=2.4));
   if(other){triggerSoul(b,u);hit(s,b,other,u.atk*b.blessing.value/100,u)}
  }
  if(u.role===3){slow(t,"ice",t.kind==="bomb"?.45:.30,b.t+1.5);t.iceExposedUntil=b.t+(s.badges.includes("T04")?3:2.5);if(u.lv>=3&&!t.boss&&t.freezeResist<=b.t&&rng(s)<.25){const dur=t.elite?.4:.8;t.freezeUntil=b.t+dur;t.freezeResist=b.t+dur+2;t.exposedFreeze=u.lv===5}if(u.lv===5)for(let e of enemies)if(e!==t&&distance(e,t)<=.65)hit(s,b,e,raw*.5,u)}
  if(u.role===2&&u.lv>=3&&u.strikes%3===0){let rest=enemies.filter(e=>e!==t&&distance(t,e)<=1.4).slice(0,u.lv===5?2:1);for(let e of rest)hit(s,b,e,raw*(u.lv===5?.6:.5),u)}
  if(u.role===7){let lt=t,m=u.lv===5?.82:.75,seen=new Set([t.id]),reach=u.lv>=3?1.55:1.3,baseReach=reach;if(straight){reach*=1.25}for(let i=0;i<(u.lv>=3?3:2);i++){let e=nearest(lt,enemies.filter(e=>!seen.has(e.id)&&!e.dead&&distance(e,lt)<=reach));if(!e)break;if(distance(e,lt)>baseReach+1e-8)b.counters.straightLink=(b.counters.straightLink||0)+1;seen.add(e.id);hit(s,b,e,raw*m,u);m*=u.lv===5?.82:.75;lt=e}slow(t,"chain",.2,b.t+.8)}
  if(u.role===8&&u.skillNext<=b.t){u.skillNext=b.t+(u.lv===5?5.5:6);let reach=u.lv>=3?1.5:1.3;for(let e of enemies)if(distance(e,u)<=reach){hit(s,b,e,raw*(u.lv===5?1.55:u.lv>=3?1.45:1.3),u);slow(e,"roar",.2,b.t+1)}effect(b,"burst",u.x,u.y,{r:reach,color:"#e8cb82",dur:.4})}
  if(u.role===6&&u.lv===5&&t.dead&&(!u.resetAt||b.t>=u.resetAt)){u.resetAt=b.t+2;u.next=b.t;heal(b,u,u.max*.1)}
 }
 separate(living(b.units),dt);
 for(let e of living(b.enemies)){
  if(e.dead)continue;
  let live=living(b.units),formal=live.filter(u=>!u.decoy);
  if(e.slam){
   if(b.t>=e.slam.at){let cast=e.slam,targets=formal.filter(u=>distance(u,cast)<=cast.r),guards=formal.filter(u=>u.role===1),protectedCount=0;
    for(let u of targets){let guarded=e.kind==="boss"&&guards.some(g=>distance(g,u)<=1.6);if(guarded){protectedCount++;b.counters.guard++;effect(b,"heal",u.x,u.y,{text:"格挡",dur:.75})}hit(s,b,u,cast.damage*(guarded?.65:1)*(cast.chilled?.75:1)*(cast.frostWeakened?.85:1),e)}
    effect(b,"burst",cast.x,cast.y,{r:cast.r,color:cast.chilled?"#91c8ee":"#ef7951",dur:.75});event(b,cast.label+(targets.length?" · 命中 "+targets.length+" 人":" · 落空")+(protectedCount?" · 盾卫保护 "+protectedCount+" 人":"")+(cast.chilled?" · 霜蚀减伤":cast.frostWeakened?" · 冻裂减伤":""),protectedCount||cast.chilled||cast.frostWeakened?"good":"warn");e.slam=null;e.attackTarget=null;e.next=b.t+e.cd}continue
  }
  if(e.kind==="boss"&&b.t>=e.nextSlam){let t=nearest(e,formal.filter(u=>distance(e,u)<=3.3));if(t){e.slam={x:t.x,y:t.y,at:b.t+1.7,r:1.5,damage:74,label:"破城重锤"};e.nextSlam=b.t+7;effect(b,"warning",t.x,t.y,{r:1.5,dur:1.7,color:"#e56348",label:"破城重锤 · 盾卫自动格挡",castId:e.id});continue}}
  if(e.kind==="blue"){
   if(e.healCast){let red=living(b.enemies).find(t=>t.id===e.healCast.targetId);if(!red){e.healCast=null;b.effects=b.effects.filter(x=>x.castId!==e.id);e.nextSkill=b.t+5}
    else if(b.t>=e.healCast.at){let h=Math.min(red.max-red.hp,185);red.hp+=h;e.healCast=null;e.nextSkill=b.t+5;effect(b,"heal",red.x,red.y,{text:"双子 +"+Math.round(h)});event(b,"双子治疗完成 · 赤魔回复 "+Math.round(h)+" HP","warn")}continue}
   if(b.t>=e.nextSkill&&e.healCount<5){let red=living(b.enemies).find(t=>t.kind==="red");if(red&&red.hp<red.max*.95&&distance(e,red)<=4.5){e.healCast={targetId:red.id,at:b.t+1.8};e.healCount++;effect(b,"warning",e.x,e.y,{r:.85,dur:1.8,color:"#7fbde9",label:"蓝魔治疗蓄力",castId:e.id});continue}}
  }
  if(e.kind==="final"){
   let elapsed=b.t-(e.spawnAt??b.t),pressure=elapsed>=42?Math.min(3,1+Math.floor((elapsed-42)/12)):0;if(pressure>(e.pressure||0)){e.pressure=pressure;b.pressure=pressure;event(b,"终焉压制 · 骰神伤害 +"+(pressure*20)+"% · 牧师治疗 −25%","warn");effect(b,"zone",e.x,e.y,{r:1.6,color:"#eab6f1",dur:1.5})}
   if(!e.phase2&&e.hp/e.max<=.5){e.phase2=true;e.atk=Math.round(e.atk*1.22);e.cd*=.84;event(b,"终焉骰神进入狂暴！","warn");effect(b,"zone",e.x,e.y,{r:1.5,color:"#eab6f1",dur:1.8})}
   if(b.t>=e.nextSkill){let mode=e.skillCount++%3;e.nextSkill=b.t+(e.phase2?6:8);
    if(mode===0){let t=formal.sort((a,b)=>b.hp/b.max-a.hp/a.max)[0];if(t){e.slam={x:t.x,y:t.y,at:b.t+1.8,r:1.65,damage:e.phase2?88:67,label:"骰神陨石"};effect(b,"warning",t.x,t.y,{r:1.65,dur:1.8,color:"#c481e7",label:"骰神陨石 · 冰法可弱化",castId:e.id});continue}}
    if(mode===1&&b.summoned<10){for(let j=0;j<2&&b.summoned<10;j++){spawn(s,b,{type:j?"dog":"wood",x:Math.min(12.4,e.x+.7),y:clamp(e.y+(j?1:-1),.5,3.5)});b.summoned++}event(b,"骰神召唤援军","warn")}
    if(mode===2){e.shield=Math.min(e.max*.15, (e.shield||0)+e.max*.10);e.enrageUntil=b.t+5;effect(b,"zone",e.x,e.y,{r:1.2,color:"#dfb4f2",dur:1});event(b,"骰神护甲强化与狂击","warn")}
   }
  }
  if(e.kind==="bomb"&&e.fuse){if(b.t>=e.fuse.at){e.detonated=true;let blocker=live.find(u=>u.id===e.fuse.blocker),victims=live.filter(u=>distance(e,u)<=1.15);for(let u of victims)hit(s,b,u,u.decoy?125:u.role===1?e.atk*.85:e.atk*.55,e);death(s,b,e);effect(b,"burst",e.x,e.y,{r:1.15,color:"#ff984d",dur:.65});event(b,"攻城车已拦截引爆 · 城堡无损"+(blocker?" · "+blocker.name:""),"good")}continue}
  if(e.freezeUntil>b.t){forget(e);continue}
  let slowing=getSlow(e,b.t),decoy=live.find(u=>u.decoy&&!e.boss&&e.kind!=="mother"&&distance(e,u)<=(b.facilities.some(f=>f.type===1&&f.until>b.t)?4:3.1)),guard=!e.boss?nearest(e,live.filter(u=>u.role===1&&distance(e,u)<=1.2)):null;
  if(e.kind==="mother"){if(b.t>=e.nextSkill&&e.summonCount<3&&b.summoned<10){spawn(s,b,{type:"wood",x:Math.min(12.4,e.x+.6),y:clamp(e.y+(e.summonCount%2?.75:-.75),.5,3.5)});e.summonCount++;b.summoned++;e.nextSkill=b.t+4.2;event(b,"裂变母体召唤木偶","warn")}move(e,{x:-.8,y:e.y},dt,e.speed*(1-slowing))}
  else if(e.kind==="bomb"){
   let blocker=decoy||nearest(e,live.filter(u=>u.role===1&&distance(e,u)<=1.65));if(blocker?.decoy&&!e.decoyPulled){e.decoyPulled=true;b.counters.decoyPulled=(b.counters.decoyPulled||0)+1}if(blocker&&distance(e,blocker)<=1.0){e.fuse={at:b.t+BOMB_FUSE,blocker:blocker.id};b.counters.carIntercept=(b.counters.carIntercept||0)+1;if(blocker.decoy)b.counters.decoyBombs=(b.counters.decoyBombs||0)+1;event(b,blocker.name+" · 拦截攻城车，拆除倒计时","good");effect(b,"warning",e.x,e.y,{r:1.15,dur:BOMB_FUSE,color:"#fda253",label:"攻城车引爆 · 可提前拆除",castId:e.id});continue}
   move(e,blocker||{x:-.8,y:e.y},dt,e.speed*(1-slowing))
  }else{
   let t=decoy||guard||nearest(e,live.filter(u=>distance(e,u)<=3.2));if(decoy&&!e.decoyPulled){e.decoyPulled=true;b.counters.decoyPulled=(b.counters.decoyPulled||0)+1}
   if(!decoy&&["shooter","eliteShooter","blue","final"].includes(e.kind)){let inRange=live.filter(u=>distance(e,u)<=e.range),priest=inRange.filter(u=>u.role===5);t=nearest(e,priest.length?priest:inRange)||t}
   if(t&&distance(e,t)<=e.range){let cd=e.cd*(e.iceExposedUntil>b.t?1.12:1)/(e.enrageUntil>b.t?1.3:1)/(e.shatterUntil>b.t?(e.boss?.80:.70):1);if(ready(e,t,b.t,cd))hit(s,b,t,e.atk,e)}
   else{forget(e);move(e,t||{x:-.8,y:e.y},dt,e.speed*(1-slowing))}
  }
  if(e.x<=0){e.dead=true;b.leaks++;if(e.kind==="bomb")b.counters.carLeak=(b.counters.carLeak||0)+1;let loss=e.boss?b.base:e.elite||e.kind==="bomb"?2:1;b.base=Math.max(0,b.base-loss);b.baseLoss+=loss;event(b,e.name+" 突破 · -"+loss+" HP","warn");effect(b,"damage",.3,e.y,{text:e.boss?"破城":"-"+loss,enemy:false})}
 }
 b.effects=b.effects.filter(x=>b.t-x.at<(x.dur||.75));
 if(b.base<=0){b.done=true;b.win=false}
 else if(!b.queue.length&&!living(b.enemies).length){b.done=true;b.win=!b.enemies.some(e=>e.boss&&!e.dead)}
 else if(b.t>=(s.wave%5===0?100:65)){
  if(s.wave%5===0){b.done=true;b.win=false;event(b,"Boss战超时","warn")}else{let survivors=living(b.enemies),n=survivors.reduce((a,e)=>a+(e.elite||e.kind==="bomb"?2:1),0)+b.queue.reduce((a,q)=>a+(ENEMIES[q.type].elite||q.type==="bomb"?2:1),0);b.base=Math.max(0,b.base-n);b.baseLoss+=n;b.leaks+=survivors.length+b.queue.length;b.counters.carLeak=(b.counters.carLeak||0)+survivors.filter(e=>e.kind==="bomb").length+b.queue.filter(q=>q.type==="bomb").length;b.done=true;b.win=b.base>0;event(b,"战斗超时，剩余敌人突破","warn")}
 }
}
export function finishBattle(s,b){
 if(!b?.done||b.committed||s.phase!=="battle"||b.wave!==s.wave)return false;b.committed=true;s.base=b.base;s.kills+=b.killed;let summary={won:b.win,wave:s.wave,time:b.t,kills:b.killed,leaks:b.leaks,fallen:b.fallen||0,interest:0,income:0,bonus:0,repair:0,orderVoucher:0,xp:[],damage:Math.round(b.damage),healing:Math.round(b.healing),baseLoss:b.baseLoss,supplyUsed:b.supplyUsed,supplyName:b.supplyName,ritual:{...ritualInfo(s)},drill:b.drill||null,counters:{...b.counters},mvp:[...b.units].filter(u=>!u.decoy).sort((a,b)=>(b.damage||0)+(b.healed||0)-(a.damage||0)-(a.healed||0)).slice(0,1).map(u=>({name:u.name,damage:Math.round(u.damage||0),heal:Math.round(u.healed||0)}))};
 if(!s.trainingRun&&b.win&&s.wave<campaignLength(s)){let interest=b.openingGold>=30?2:b.openingGold>=15?1:0;summary.interest=interest;summary.income=5;summary.bonus=s.wave===5?8:s.wave===10?12:s.wave>=15&&s.wave%5===0?10:0;summary.repair=summary.bonus?Math.min(2,20-s.base):0;s.base+=summary.repair;if(summary.bonus){summary.orderVoucher=1;s.orderVouchers=Math.min(2,(s.orderVouchers||0)+1)}gain(s,5+interest+summary.bonus);let counts={};for(let role of b.startRoles||b.units.map(u=>u.role))if(role>=1&&role<=8)counts[role]=(counts[role]||0)+1;for(let [r,n] of Object.entries(counts)){let prev=s.xp[r]||0;s.xp[r]=Math.min(roleLevels(+r).at(-1),prev+Math.min(n,2));summary.xp.push([+r,s.xp[r]-prev])}for(let [r,n] of b.sacrificedXP)s.xp[r]=Math.min(15,(s.xp[r]||0)+n);s.units.forEach(u=>u.fought=true);s.phase="result"}else{s.phase="end"}
 s.drill=null;s.log.push(summary);s.result=summary;return true
}
