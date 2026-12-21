const crypto = require('crypto');
const SECRET = process.env.GATE_SECRET || 'mbti-gate-fallback-2026-change-me';

const PAIRS = { EI:['E','I'], SN:['S','N'], TF:['T','F'], JP:['J','P'] };
const A_LETTERS = {
  EI: 'EIEIEIEI' + 'IEIEIEIE' + 'IIEEIEIE',
  SN: 'SNSNSNSN' + 'NNNSSNNN' + 'NSSSNSSS',
  TF: 'TF'.repeat(11) + 'T',
  JP: 'JP'.repeat(11)
};
const DIM_LABELS = { EI:['外向 E','内向 I'], SN:['感觉 S','直觉 N'], TF:['思考 T','情感 F'], JP:['判断 J','知觉 P'] };
const ORDER = ['EI','SN','TF','JP'];

const TYPES = {
  ISTP:{name:'鉴赏家',meme:'电钻哥',av:{c1:'#fde047',c2:'#ca8a04',prop:'drill'},
    tagline:'你不爱废话，别人还在争论，你已经把东西拆开找到问题在哪。',
    tension:{surface:'冷静、独立、怕被管、话少，看起来对什么都无所谓。',inner:'你不是不在乎，是不知道怎么陪人哭；你只信能上手解决的东西。'},
    voices:['说那么多没用，先看看哪坏了。','我不是不在乎，我是不知道怎么安慰你。','别管我，让我自己待会儿就能好。'],
    slices:[{k:'工作',v:'别人吵半天，你上手十分钟搞定；讨厌冗长会议和情绪绑架。'},{k:'关系',v:'对方要情绪，你给方案，被说冷；其实你在用行动兜底。'},{k:'独处',v:'拆东西、打游戏、沉默恢复；空间对你不是疏远，是充电。'}],
    backfire:['冷静变成疏离，别人以为你不需要关系。','独立变成不报备，对方没有安全感。','灵活变成长期目标漂移，厌倦重复。'],
    stress:{mild:'更沉默、更不想解释、更想消失。',heavy:'劣势 Fe 接管：突然情绪失控、敏感渴求认可，觉得没人真正懂你。',aid:'先独处降噪，再做一件能掌控的小事恢复手感。'},
    rel:{misunderstood:'冷血、不在乎、什么都不想要。',need:'空间被尊重，同时知道你不会突然消失。',scripts:['我现在需要半小时安静，不是离开你。','你要我解决，还是先陪你一会儿？']},
    work:{flow:'实操、危机处理、自由度高、看结果。',toxic:'冗长会议、情绪绑架、层层审批。',recharge:'动手、运动、独处、短周期目标。'},
    tips:['如果对方要的是安慰，先多问一句“要我解决还是听你说”。','如果需要空间，提前报备一句，比直接消失更省事。','如果总被说冷，挑一次只表达感受，不给方案。','如果长期目标总漂，把大目标拆成一个今天能做完的小动作。'],
    stack:'Ti-Se-Ni-Fe'},
  ISFP:{name:'探险家',meme:'小画家 / 榴莲头',av:{c1:'#fde047',c2:'#b45309',prop:'palette'},
    tagline:'你嘴上总说随便，心里其实有很硬的美学和底线。',
    tension:{surface:'温和随和、好说话、不爱冲突。',inner:'不是没主见，是觉得说了扫兴；你怕被安排满，怕珍贵的东西被弄脏。'},
    voices:['我不想吵，不代表我同意。','你们安排太满了，我连呼吸都要排期。','我不说，是怕说了扫兴。'],
    slices:[{k:'工作',v:'不喜欢被管，但交付有审美要求；死板考核会让你瞬间没电。'},{k:'关系',v:'表面随和，忍到某天突然冷掉或消失；对方常不知道踩了哪条线。'},{k:'独处',v:'靠音乐、散步、手作、审美体验恢复，讨厌被评价。'}],
    backfire:['随和变成回避，问题拖久才爆。','敏感变成内耗，自己审判自己。','审美变成嫌弃现实，难以忍受粗糙环境。'],
    stress:{mild:'更逃避、更拖延、更不想解释。',heavy:'劣势 Te 接管：突然严厉、控制、挑剔效率，甚至冷酷批评别人。',aid:'别用失控的强硬保护自己，先把底线写成一句可执行的话。'},
    rel:{misunderstood:'没主见、玻璃心、不食人间烟火。',need:'节奏被尊重，感受不被当众评判。',scripts:['我可以配合，但我要保留一点自己的时间。','这件事我不喜欢，我直接说，不代表我针对你。']},
    work:{flow:'审美、体验、灵活创作、低内斗。',toxic:'死板考核、当众批评、被强塞节奏。',recharge:'感官体验、自由时间、手作、自然。'},
    tips:['如果总说随便，挑一件小事直接说“我想要”。','如果忍到爆发，提前在情绪还小的时候说一次边界。','如果拖延，先允许自己做个粗糙版本，不用一上来就完美。','如果被安排太满，提前留出一段不被打扰的时间。'],
    stack:'Fi-Se-Ni-Te'},
  ESTP:{name:'企业家',meme:'墨镜哥',av:{c1:'#facc15',c2:'#a16207',prop:'shades'},
    tagline:'你现场最猛，安静下来反而会被未来吓到。',
    tension:{surface:'行动快、爱冒险、能谈判、自带场面感。',inner:'讨厌空谈，先干再修；你不是没心没肺，是不想停下来想太多。'},
    voices:['先干起来，边干边修。','别跟我讲三年后，我现在就要看结果。','我不是没心没肺，我是不想停下来想太多。'],
    slices:[{k:'工作',v:'机会一来立刻上手，喜欢竞争和即时反馈；厌恶空谈和层层审批。'},{k:'关系',v:'气氛高手，但认真情感谈话容易用玩笑岔开。'},{k:'独处',v:'闲下来反而容易悲观、乱想，需要运动或新刺激释放。'}],
    backfire:['行动变成冲动，忽略长期后果。','现实变成短视，只看当下刺激。','幽默变成逃避，对方觉得你从不认真。'],
    stress:{mild:'更不耐烦、更想找刺激转移。',heavy:'劣势 Ni 接管：突然宿命悲观、反复预演失败、疑神疑鬼。',aid:'先运动释放，再找可信的人帮你补长期视角，别独自脑补。'},
    rel:{misunderstood:'花心、不认真、只会玩。',need:'被信任，同时有人能接住你安静下来的那面。',scripts:['我开玩笑不是不在乎，我们认真聊十分钟。','别催我立刻决定，我缓一下反而更靠谱。']},
    work:{flow:'竞争、变化、即时反馈、能拍板。',toxic:'空谈、层层审批、长期无反馈。',recharge:'运动、新挑战、短周期目标。'},
    tips:['如果关系里总用玩笑躲过去，挑一次认真听完再回应。','如果容易冲动，把重大决定延迟 24 小时再拍板。','如果闲下来就焦虑，用身体活动先降噪。','如果忽略长期，找一个稳的人帮你做一次三个月复盘。'],
    stack:'Se-Ti-Fe-Ni'},
  ESFP:{name:'表演者',meme:'沙锤姐',av:{c1:'#fde047',c2:'#d97706',prop:'maracas'},
    tagline:'你照亮全场，散场后也会突然觉得没人真的看见你。',
    tension:{surface:'热情、爱社交、会热场、活在当下。',inner:'你不是永远开心，只是怕气氛烂掉；散场后也会突然空。'},
    voices:['大家开心我就开心，但谁管我累不累？','我不想讲沉重的事，不是没心，是怕气氛烂掉。','你们喜欢热闹的我，会不会不喜欢安静的我？'],
    slices:[{k:'工作',v:'擅长临场感染人，讨厌长计划和孤立环境。'},{k:'关系',v:'给足情绪价值，但容易回避深层冲突；热闹后突然失落。'},{k:'独处',v:'独处久了容易空，需要朋友和真实连接。'}],
    backfire:['热情变成透支，答应太多。','活在当下变成逃避规划。','气氛担当变成没人问你心情。'],
    stress:{mild:'更爱转移注意力，更不想独处。',heavy:'劣势 Ni 接管：突然过度解读一个眼神，悲观断定关系要完。',aid:'回到身体与当下，别在情绪低点给关系下结论。'},
    rel:{misunderstood:'没心没肺、永远开心、不靠谱。',need:'被允许低落，不只是被需要热场。',scripts:['我今天不想活跃，你能不能陪我安静会儿。','我不是不想认真，我是怕气氛太沉重。']},
    work:{flow:'互动、体验、即时反馈、有人味。',toxic:'孤立、死板、长期无反馈。',recharge:'朋友、体验、被具体喜欢。'},
    tips:['如果总在暖场，试一次允许冷场，不用救所有人。','如果回避沉重话题，挑一件真实不舒服说出来。','如果害怕散场后的空，提前约一个安静的一对一。','如果冲动消费或决定，给自己设一个隔夜缓冲。'],
    stack:'Se-Fi-Te-Ni'},
  ENFP:{name:'竞选者',meme:'快乐小狗',av:{c1:'#4ade80',c2:'#15803d',prop:'puppy'},
    tagline:'你点燃别人很容易，坚持到收尾最难；你不是不靠谱，是怕被困在无趣里。',
    tension:{surface:'热情、点子多、会连接人、感染力强。',inner:'脑子里同时有十个可能；热情是真的，累也是真的，怕被重复困死。'},
    voices:['我脑子里有十个可能，为什么只选一个？','别催我，我越被催越不想做。','我热情是真的，累也是真的。'],
    slices:[{k:'工作',v:'开头创意爆棚，收尾痛苦；重复报表和死板流程会枯。'},{k:'关系',v:'很快亲近，也需要空间；承诺太多时自己先累。'},{k:'独处',v:'靠新鲜感回血，但真正恢复也需要稳定节律。'}],
    backfire:['创意变成发散，收尾掉线。','热情变成承诺过多，最后失约。','连接很广，却没几个人真的走近。'],
    stress:{mild:'更分心、更想开新坑。',heavy:'劣势 Si 接管：突然纠结过去细节、身体不适放大、反复回忆错误。',aid:'固定最小节律：睡觉、吃饭、三件事清单。'},
    rel:{misunderstood:'善变、不靠谱、谁都爱。',need:'自由被尊重，同时有人提醒你收尾。',scripts:['我热情不是玩笑，但我需要你提醒我收尾。','我现在想静一下，不是不喜欢你。']},
    work:{flow:'创意、人、变化、意义感。',toxic:'重复报表、死板流程、长期无反馈。',recharge:'新体验、深聊、意义感。'},
    tips:['如果总开新坑，每天只定三件必须完成的事。','如果承诺太多，试着拒绝一次新机会保住旧承诺。','如果被催就逆反，把任务拆小，先做十分钟。','如果散了太多精力，留一个固定深聊的人。'],
    stack:'Ne-Fi-Te-Si'},
  INFP:{name:'调停者',meme:'小蝴蝶',av:{c1:'#86efac',c2:'#166534',prop:'butterfly'},
    tagline:'你表面很好说话，内心却有一座很硬的法庭；你不吵，只是默默把人和事判了刑。',
    tension:{surface:'温和、随和、慢热、没什么攻击性。',inner:'心里有极高的真诚标准，只是懒得争；不是逃避，是怕现实把珍贵的东西弄脏。'},
    voices:['我不是懒，我是怕做出来不是我想的样子。','我表面说都行，心里已经否定八百遍。','我难受时不想吵，只想躲起来；真在乎我，就来找我一下。'],
    slices:[{k:'工作',v:'有意义时极投入；被琐事打断、强压考核会瞬间没电。'},{k:'关系',v:'委屈先忍，忍到某天突然冷掉或断联；对方还以为你没事。'},{k:'独处',v:'靠音乐、写作、散步、想象恢复；内心丰富，也容易自己审判自己。'}],
    backfire:['善良变成不敢拒绝，答应后后悔。','想象变成拖延，脑内版本太完美。','价值观坚定变成对自己苛刻，没做到就整体否定自己。'],
    stress:{mild:'更拖延、更想消失、更爱说算了。',heavy:'劣势 Te 接管：突然刻薄、焦躁、强迫挑错、逼自己列清单，觉得世界和自己都很糟。',aid:'只做一件最小现实任务，先完成一点，别用完美标准审判自己。'},
    rel:{misunderstood:'没主见、玻璃心、不食人间烟火。',need:'被认真倾听、被主动确认、允许你不坚强。',scripts:['我现在有点乱，先别讲道理，听我说完就好。','我说都行，其实是在等你问我真正想要什么。']},
    work:{flow:'价值观契合、允许创作、安静、低内斗、有真实意义。',toxic:'强压考核、当众批评、虚伪社交、纯数字内卷。',recharge:'独处创作、自然、音乐、深度一对一。'},
    tips:['如果总说算了，挑一件小事换成具体需求。','如果完美主义拖住你，允许某件事先以 60 分交出去。','如果不想去的局总硬答应，试一次提前说去不了。','如果难受时消失，给信任的人发一句“今天状态不好”。','如果脑内自责很响，把骂自己的话改成对朋友会说的话。'],
    stack:'Fi-Ne-Si-Te'},
  INFJ:{name:'提倡者',meme:'绿老头 / 老抹茶',av:{c1:'#4ade80',c2:'#14532d',prop:'tea'},
    tagline:'你看穿很多人，却很少让人看穿你；你怕的不是孤独，是解释了自己还是被误解。',
    tension:{surface:'温和、好说话、善解人意。',inner:'像一台一直在读人心的雷达；看穿很多却不说破，攒够失望才关门。'},
    voices:['我早就看到问题会怎么发展，但我说了你也未必听。','我不是突然冷淡，我是攒够了失望。','我理解所有人，那谁理解我？'],
    slices:[{k:'工作',v:'表面配合，心里早判断人和局；虚伪社交和长期冲突会耗干你。'},{k:'关系',v:'前期深度投入，后期突然关门；别人只看到你变冷。'},{k:'独处',v:'脑子停不下来，靠独处回血，但也容易在脑内反复推演。'}],
    backfire:['洞察变成预设，过早下结论。','共情变成吸情绪，谁的事都往心里放。','理想变成对现实持续失望。'],
    stress:{mild:'更抽离、更想消失、更不想社交。',heavy:'劣势 Se 接管：暴食/冲动消费/沉迷感官、对环境细节暴躁、身体紧绷。',aid:'感官落地：散步、整理房间、洗热水澡，别在精神过载时做重大决定。'},
    rel:{misunderstood:'冷淡、难懂、突然消失。',need:'深度连接，同时允许你暂停而不是硬撑。',scripts:['我现在需要暂停，不是不要你，是怕我说重话。','我在乎你，但我需要一点时间把感受整理清楚。']},
    work:{flow:'意义感、深度、自主、低内耗。',toxic:'虚伪社交、长期冲突、价值观不合。',recharge:'独处、写作、深度一对一、自然。'},
    tips:['如果把没事挂嘴边，挑一次说出真实感受。','如果怕耗竭后消失，提前设边界，不要等攒够失望。','如果总在分析别人，留一天完全不解读任何人。','如果压力大想靠感官麻痹，先做一件让身体落地的小事。'],
    stack:'Ni-Fe-Ti-Se'},
  ENFJ:{name:'主人公',meme:'宝剑哥 / 大剑',av:{c1:'#22c55e',c2:'#166534',prop:'sword'},
    tagline:'你最会鼓励人，却最不敢承认自己也需要被接住。',
    tension:{surface:'有感染力、会组织、会照顾团队。',inner:'别人还没开口你已经在想怎么帮；怕自己一倒气氛就散，所以总说没事。'},
    voices:['我看得到他们的潜力，为什么他们看不到我的累？','我组织大家，是因为我不想有人被落下。','我说没事，是怕我一倒，气氛就散了。'],
    slices:[{k:'工作',v:'天然组织者和激励者，容易揽责；无意义内斗最消耗你。'},{k:'关系',v:'过度共情，被批评往心里去；常忘了自己也需要被照顾。'},{k:'独处',v:'人前稳，独处突然空；需要被允许不做老师。'}],
    backfire:['关心变成越界，替别人承担太多。','激励变成控制感，别人有压力。','负责变成耗竭，最后突然抽离。'],
    stress:{mild:'更想控制结果、更操心。',heavy:'劣势 Ti 接管：突然抽离冷淡、挑逻辑漏洞、怀疑别人动机。',aid:'先承认“我也累了”，别用理性冷漠盖住耗竭。'},
    rel:{misunderstood:'永远强大、永远有办法、不会累。',need:'被照顾，被允许说“这次我不行”。',scripts:['这次我不组织，我想被你们安排一次。','我需要帮忙，不是客套，是真的需要。']},
    work:{flow:'带人、培训、协调、有共同目标。',toxic:'内斗、无意义消耗、付出被当应该。',recharge:'深度关系、独处、被允许不做老师。'},
    tips:['如果总替别人解决，试一次只说“我陪你”，不动手。','如果累，明确说需要帮助，不用先撑到崩。','如果被批评就往心里去，隔一天再判断对方本意。','如果总在组织，退一次后排，看别人怎么接。'],
    stack:'Fe-Ni-Se-Ti'},
  INTP:{name:'逻辑学家',meme:'药水姐 / 小瓶子',av:{c1:'#a855f7',c2:'#581c87',prop:'potion'},
    tagline:'你脑子里开了 20 个标签页，现实里连一条消息都懒得回；你不是冷漠，是情绪你不知道怎么处理。',
    tension:{surface:'好奇、理性、爱较真原理、有点抽离。',inner:'脑子里一直在推演；不是不关心，是不知道怎么接情绪，怕被打断。'},
    voices:['我先想明白原理，不然做了也是瞎做。','我不是不关心你，我是不知道现在该说什么。','别催，我脑子正在加载。'],
    slices:[{k:'工作',v:'分析强，执行容易卡；强社交和高频打断会让你短路。'},{k:'关系',v:'讲道理很顺，安慰人很笨；越在乎越容易较真。'},{k:'独处',v:'脑内推演、忽略生活维护，靠自由探索回血。'}],
    backfire:['理性变成疏离，别人以为你不在乎。','好奇变成拖延，想得多做得少。','独立变成不求助，情绪攒到崩。'],
    stress:{mild:'更逃避、更不想回消息。',heavy:'劣势 Fe 接管：突然情绪崩、觉得被排斥、敏感多疑，或突然迎合/发火。',aid:'别把情绪当 bug，先找安全的人说人话。'},
    rel:{misunderstood:'冷漠、怪、不需要人。',need:'低打扰的理解，慢一点但别消失。',scripts:['我需要一点时间整理，但我不会消失。','我先听你说完，不急着给逻辑。']},
    work:{flow:'研究、算法、策略、自由探索。',toxic:'强社交、高频打断、无脑执行。',recharge:'独处思考、智力挑战、低社交压力。'},
    tips:['如果对方要情绪，先回应感受再讲道理。','如果想法太多，挑一个落到最小动作。','如果不想回消息，发一句“晚点回”比消失好。','如果压力大，先找安全的人说人话，别独自硬推。'],
    stack:'Ti-Ne-Si-Fe'},
  ENTP:{name:'辩论家',meme:'骨折眉毛',av:{c1:'#c084fc',c2:'#6b21a8',prop:'brow'},
    tagline:'你不一定想赢，但你忍不住看这个观点能不能被推翻；结果别人觉得你难搞，你只是脑子停不下来。',
    tension:{surface:'机敏、爱挑战、点子多、会逗人。',inner:'脑子停不下来，享受碰撞；开头兴奋，收尾真的烦。'},
    voices:['我不是抬杠，我是真觉得这有问题。','开头我最兴奋，收尾我真的烦。','我说服你，不代表我不尊重你。'],
    slices:[{k:'工作',v:'点子多、善临场，收尾掉线；重复流程会枯。'},{k:'关系',v:'爱逗人，认真情感容易岔开；其实怕沉重。'},{k:'独处',v:'靠新鲜和刺激回血，安静下来反而容易纠结细节。'}],
    backfire:['聪明变成咄咄逼人，别人心累。','创新变成烂尾，开坑多收尾少。','幽默变成回避，关系难深入。'],
    stress:{mild:'更爱辩、更不耐烦。',heavy:'劣势 Si 接管：突然纠结细节差错、身体不适放大、固执翻旧账、异常保守焦虑。',aid:'把最小流程固定下来，别在疲惫时推翻所有规则。'},
    rel:{misunderstood:'爱抬杠、不认真、难搞。',need:'能接住你的思辨，也懂你严肃时刻。',scripts:['我现在想讨论，不是想否定你。','我先复述一下你的意思，再说我的想法。']},
    work:{flow:'创业、咨询、产品、创意、聪明人。',toxic:'重复流程、无脑执行、不能试错。',recharge:'新问题、聪明人、自由辩论。'},
    tips:['争论前先复述对方观点，减少无谓摩擦。','如果开坑太多，先收尾一个再开新坑。','如果怕沉重，挑一次不插科打诨认真聊。','如果疲惫时突然保守焦虑，先休息再判断。'],
    stack:'Ne-Ti-Fe-Si'},
  INTJ:{name:'建筑师',meme:'紫老头 / 老紫薯',av:{c1:'#818cf8',c2:'#312e81',prop:'chess'},
    tagline:'你不是高冷，你只是提前把结局推演完了，懒得再陪所有人走一遍弯路。',
    tension:{surface:'冷静、独立、不好接近、说话像终稿。',inner:'脑子里长期跑未来地图；不是没情绪，是觉得情绪不变成方案就没用。你怕的不是孤独，是明明看到了还得看着事情往坏处走。'},
    voices:['我不是不合群，我是不想参加没有结论的会。','我提前想三步，是怕最后替所有人收拾烂摊子。','我也需要被理解，但解释太费力，所以干脆算了。'],
    slices:[{k:'工作',v:'没想清楚不开口，一开口像终稿；反复改需求、外行指挥会让你心里减分。'},{k:'关系',v:'对方诉苦，你先给步骤；被说“不懂我”时你也委屈——你把解决当关心。'},{k:'独处',v:'靠安静、深度工作、掌控感回血；怕无意义饭局和被打断。'}],
    backfire:['远见变成提前焦虑，总预演最坏结果。','理性变成情感表达生硬，越在乎越像讲道理。','独立变成孤军奋战，扛到最后才说。'],
    stress:{mild:'更毒舌、更孤僻、更没耐心。',heavy:'劣势 Se 接管：突然暴食/刷手机/冲动消费/沉迷感官，或对环境细节暴躁、身体紧绷。',aid:'离开信息过载，做具体身体动作，别在深夜做长期判断。'},
    rel:{misunderstood:'冷血、不需要人、瞧不起别人。',need:'高质量、不打扰的陪伴；说清要建议还是要倾听。',scripts:['我先确认一下：你要建议，还是只要我听？','我需要十分钟安静，不是离开你。']},
    work:{flow:'目标清楚、自主权高、允许深度工作、以结果说话。',toxic:'琐碎会议、反复改口、外行微操、情绪劳动多。',recharge:'独处、系统整理、身体运动、长期目标推进。'},
    tips:['如果想少一点关系摩擦，给方案前先问“要听还是要想办法”。','如果最近容易孤军奋战，挑一个信得过的人说一句“我有点卡”，不用附带方案。','如果压力上来易失控烦躁，先设“暂停十分钟”边界，别让疲惫替你下决定。','如果别人说你太强势，把“这不行”换成“如果……会更好”。','如果总觉不被理解，允许一次不解释完整逻辑，只表达立场和感受。'],
    stack:'Ni-Te-Fi-Se'},
  ENTJ:{name:'指挥官',meme:'大姐头 / 紫大姐',av:{c1:'#f472b6',c2:'#831843',prop:'greatsword'},
    tagline:'你不是爱控制，你是看不得事情烂着；别人只看到你强，没看到你也会怕失控。',
    tension:{surface:'果断、目标感强、扛事、能定方向。',inner:'看问题先看目标和路径；别人只看到你强，没看到你也会累，也怕一示弱局就散。'},
    voices:['能推进就别绕，为什么还要照顾面子？','我扛可以，但别把我当不需要被关心的人。','我一示弱，会不会整个局就散了？'],
    slices:[{k:'工作',v:'混乱中定方向、拆任务；无权、扯皮、低效最让你烦。'},{k:'关系',v:'容易把沟通变项目管理；强势会让人不敢靠近。'},{k:'独处',v:'累也不说，只想着怎么解决；需要允许自己示弱。'}],
    backfire:['果断变成压迫，团队有压力。','承担变成没人敢靠近，没人敢提醒你。','高效变成忽略感受，关系里只剩对错。'],
    stress:{mild:'更强势、更没耐心、更控制。',heavy:'劣势 Fi 接管：突然敏感脆弱、觉得被背叛、不被理解，情绪化或自我否定。',aid:'允许示弱，找可信的人说“我需要支持”，别用控制盖住受伤。'},
    rel:{misunderstood:'只需要服从、不需要被理解、不会受伤。',need:'被理解而不是被怕；有人能接住你示弱。',scripts:['我现在不是下命令，我是在表达担心。','这件事我需要你帮我，不是考核你。']},
    work:{flow:'战略、管理、创业、目标清晰、能拍板。',toxic:'无权、扯皮、低效、外行指挥。',recharge:'运动、掌控感、深度信任关系。'},
    tips:['如果把沟通变项目管理，试着先问对方感受再给方案。','如果总扛着，挑一件小事说“我需要你帮我”。','如果示弱让你不安，先从一句“我现在有点累”开始。','如果别人怕你，把命令改成提问：“你打算怎么推进？”'],
    stack:'Te-Ni-Se-Fi'},
  ISFJ:{name:'守卫者',meme:'小护士',av:{c1:'#67e8f9',c2:'#0e7490',prop:'nurse'},
    tagline:'你记得所有人的忌口和情绪，却很少有人问你今天累不累。',
    tension:{surface:'温和、细心、可靠、不爱冲突。',inner:'记得别人随口提的小事；不是没脾气，是不想让场面难看，怕被当成应该。'},
    voices:['我不是没脾气，我只是不想让场面难看。','我做了这么多，不是要你报答，但至少别当成应该。','我说没事，是希望你再多问一句。'],
    slices:[{k:'工作',v:'默默补漏洞，功劳常被拿走；情绪勒索和随时变卦最耗你。'},{k:'关系',v:'拒绝前先内疚，答应后自己委屈；付出被当理所当然最受伤。'},{k:'独处',v:'回放对话，担心自己说错话；靠安静整理和规律生活恢复。'}],
    backfire:['体贴变成讨好，越答应越委屈。','稳定变成不敢变，怕突发状况。','忍让到最后突然冷掉，别人莫名其妙。'],
    stress:{mild:'更反复想别人是不是不高兴。',heavy:'劣势 Ne 接管：对未知变化恐慌，脑补最坏结果，唠叨或异常悲观。',aid:'写下“已发生/我脑补的”两栏，把担心落回现实。'},
    rel:{misunderstood:'没意见、永远会帮、不会累。',need:'付出被看见，需求被主动问。',scripts:['我可以帮，但这次我也需要你负责这一块。','我说没事不代表真的没事，你可以再问我一次。']},
    work:{flow:'耐心、照护、稳定支持、可预期。',toxic:'情绪勒索、随时变卦、付出无反馈。',recharge:'安静整理、被具体感谢、规律生活。'},
    tips:['如果总答应，每天拒绝一件非必要小事。','如果委屈，挑一件直接说“我需要你帮我”。','如果怕变化，把担心写下来区分现实和脑补。','如果总照顾人，留一个只属于你的恢复时间。'],
    stack:'Si-Fe-Ti-Ne'},
  ESTJ:{name:'总经理',meme:'尺子姐',av:{c1:'#38bdf8',c2:'#0369a1',prop:'ruler'},
    tagline:'你扛事最多，也最容易被说“强势”；你不是爱管，是看不下去事情烂着。',
    tension:{surface:'果断、务实、有组织力、说话直。',inner:'能推进就不想绕；你们只看到我凶，没看到我兜底，也怕失控。'},
    voices:['如果能推进，为什么还要绕圈子？','我说得直，是因为我没空演。','你们只看到我凶，没看到我兜底。'],
    slices:[{k:'工作',v:'会议没结论你会接过来定分工；反复扯皮最让你烦。'},{k:'关系',v:'对方诉苦，你先给步骤；被说强势时你也委屈。'},{k:'独处',v:'嘴上说没事，心里对失控耿耿于怀；靠运动和控制感恢复。'}],
    backfire:['效率变成压迫，别人不敢提意见。','果断变成不给空间，团队只看你脸色。','承担变成没人敢提醒你，最后自己扛爆。'],
    stress:{mild:'更挑剔、更控制、更没耐心。',heavy:'劣势 Fi 接管：突然委屈、玻璃心、觉得被辜负，甚至爆发“我为谁辛苦”。',aid:'先承认累，别用发火遮受伤。'},
    rel:{misunderstood:'强势、只需要服从、不会受伤。',need:'被理解不是被怕；有人能提醒你慢一点。',scripts:['我先说我的感受，不是要你现在解决。','这件事你怎么想？我想听一下。']},
    work:{flow:'目标清晰、权责明确、能拍板。',toxic:'反复扯皮、无权、低效。',recharge:'运动、可控任务、明确成果。'},
    tips:['下一次先问“你怎么想”，再给方案。','把一次命令改成选项，别人更容易接住。','如果委屈，先承认累，不用发火遮。','如果别人怕你，留一点空间让对方说完。'],
    stack:'Te-Si-Ne-Fi'},
  ISTJ:{name:'物流师',meme:'蓝老头 / 人机',av:{c1:'#7dd3fc',c2:'#075985',prop:'folder'},
    tagline:'你不怕事多，你怕“说好的又变”；你不是冷，是把承诺当账本。',
    tension:{surface:'冷静、靠谱、守规则、话不多。',inner:'提前做不是爱忙，是不想最后求人；你说没事，但风险早记在心里。'},
    voices:['我提前做，不是因为我爱忙，是不想最后一刻求人。','你说没事，但我已经把你上次没做到的记在风险里。','我不是不难受，只是难受也不能让事情准时完成吗？'],
    slices:[{k:'工作',v:'方案改三次表面配合，心里把这个人列入不可托付；反复改口最耗你。'},{k:'关系',v:'关心常变成提醒和挑错；别人以为你冷，其实你在乎可靠。'},{k:'独处',v:'反复复盘哪一步能更稳；靠整理、清单、身体劳动恢复。'}],
    backfire:['稳变成固执，对变化烦躁。','负责变成别人以为你不需要帮。','细节记忆变成翻旧账的弹药。'],
    stress:{mild:'对流程异常更焦躁。',heavy:'劣势 Ne 接管：突然把未来脑补成一串灾难，失眠、反复怀疑要出大事。',aid:'只写“今天能完成的下一步”，别在深夜做长期判断。'},
    rel:{misunderstood:'冷血、控制、不近人情。',need:'可靠被珍惜，付出被看见。',scripts:['我不是不信你，我是需要明确时间点。','我都做了，但我也需要你看见我做了。']},
    work:{flow:'清晰规则、可验证结果、稳定流程。',toxic:'反复改口、口头画饼、临时加戏。',recharge:'独处整理、完成清单、身体劳动。'},
    tips:['每天一次把提醒改成请求。','一天不纠正一个非原则小错。','如果担心未来，写下来区分可控和不可控。','如果默默扛，挑一件说“这件事我需要帮忙”。'],
    stack:'Si-Te-Fi-Ne'},
  ESFJ:{name:'执政官',meme:'伞哥 / 男妈妈',av:{c1:'#22d3ee',c2:'#155e75',prop:'umbrella'},
    tagline:'你最会照顾气氛，也最容易在热闹散场后觉得自己没人照顾。',
    tension:{surface:'热心、合群、会张罗、重视和谐。',inner:'组局不是闲，是怕有人被落下；我可以说都行，但你能不能主动猜一次？'},
    voices:['我组局不是闲，是怕有人被落下。','我记你生日，不是要回报，是想确认我在你心里也有位置。','我可以说都行，但你能不能主动猜一次？'],
    slices:[{k:'工作',v:'协调大家，最后自己活加班干；冷漠内卷、付出无反馈最耗你。'},{k:'关系',v:'对方冷淡你立刻反思是不是自己错；过度介入别人事务反而累。'},{k:'独处',v:'表面热闹，内心怕不被需要；靠小圈子深聊和被感谢恢复。'}],
    backfire:['热心变成过度介入。','和谐变成讨好，不敢说不。','负责变成大家都找你救火。'],
    stress:{mild:'更在意评价、更想张罗。',heavy:'劣势 Ti 接管：突然冷漠、挑理、翻旧账讲道理，觉得“没人讲理”。',aid:'先离开情绪现场，不在委屈顶点做关系判断。'},
    rel:{misunderstood:'爱张罗没边界、永远会照顾人。',need:'被回应、被主动关心，不只是被需要。',scripts:['我这次不安排了，你们来定，我也想被照顾。','我需要你帮我，不是客套。']},
    work:{flow:'人际协调、服务、组织、有温度。',toxic:'冷漠内卷、付出无反馈、当众难堪。',recharge:'小圈子深聊、被具体感谢、规律生活。'},
    tips:['一次不主动圆场，看别人怎么接。','一次直接说“我需要你帮我”。','如果总讨好，试一次说不，不用解释长篇。','如果委屈，先离场再判断关系。'],
    stack:'Fe-Si-Ne-Ti'}
};

function ids(a,b){const r=[];for(let i=a;i<=b;i++)r.push('q'+String(i).padStart(3,'0'));return r;}
const TIERS = {
  quick:{label:'极速版',ids:[...ids(1,5),...ids(25,29),...ids(49,53),...ids(72,76)],warn:'极速版每维5题，只作方向参考；想了解压力警报、关系话术与工作能量，建议选标准版或专业版。'},
  standard:{label:'标准版',ids:[...ids(1,13),...ids(25,37),...ids(49,61),...ids(72,84)],warn:'标准版每维13题，适合多数人；若某个维度处于边界，专业版会更稳定。'},
  pro:{label:'专业版',ids:ids(1,93),warn:'专业版93题，参考官方 Form M 题量结构；本测试为自编题库，非官方 MBTI，也不作临床诊断。'}
};

function safeEqual(a,b){const x=Buffer.from(String(a));const y=Buffer.from(String(b));return x.length===y.length&&crypto.timingSafeEqual(x,y);}
function sign(str){return crypto.createHmac('sha256',SECRET).update(str).digest('base64url');}
function answerDigest(tier,answers){const keys=Object.keys(answers||{}).sort();return crypto.createHash('sha256').update(tier+'|'+keys.map(k=>k+':'+answers[k]).join(',')).digest('base64url');}

function checkAnswerSet(tier,answers){
  const t=TIERS[tier];if(!t)return false;
  if(!answers||typeof answers!=='object'||Array.isArray(answers))return false;
  if(Object.keys(answers).length!==t.ids.length)return false;
  for(const id of t.ids){const v=answers[id];if(v!=='a'&&v!=='b')return false;}
  return true;
}

function makeChallenge(tier,answers){
  const digest=answerDigest(tier,answers);
  const ops=['+','-','×'];const op=ops[Math.floor(Math.random()*ops.length)];
  let a,b,ans;
  if(op==='+'){a=Math.floor(Math.random()*80)+10;b=Math.floor(Math.random()*80)+10;ans=a+b;}
  else if(op==='-'){a=Math.floor(Math.random()*80)+30;b=Math.floor(Math.random()*(a-10))+5;ans=a-b;}
  else{a=Math.floor(Math.random()*9)+2;b=Math.floor(Math.random()*9)+2;ans=a*b;}
  const nonce=crypto.randomBytes(12).toString('hex');
  const exp=Date.now()+5*60*1000;
  const h=crypto.createHmac('sha256',SECRET).update(nonce+':'+String(ans)).digest('base64url');
  const payload=Buffer.from(JSON.stringify({n:nonce,e:exp,h,a:digest})).toString('base64url');
  const token=payload+'.'+sign(payload);
  return {question:`${a} ${op} ${b} = ?`,token};
}

function verifyToken(token,mathAnswer,digest){
  if(typeof token!=='string')return false;
  const p=token.split('.');if(p.length!==2)return false;
  if(!safeEqual(p[1],sign(p[0])))return false;
  let payload;try{payload=JSON.parse(Buffer.from(p[0],'base64url').toString('utf8'));}catch{return false;}
  if(typeof payload.e!=='number'||Date.now()>payload.e)return false;
  if(!safeEqual(payload.a,digest))return false;
  const h=crypto.createHmac('sha256',SECRET).update(payload.n+':'+String(mathAnswer)).digest('base64url');
  return safeEqual(payload.h,h);
}

/* ================= 16 型 SVG 小人 ================= */
function makeAvatarSVG(type,isBoundary){
  const av=(TYPES[type]||TYPES.INTJ).av;
  const c1=av.c1,c2=av.c2,skin='#fde8d0',hair='#1e293b';
  const uid='av-'+type+'-'+(isBoundary?'b':'n');
  let head='',body='',prop='',extra='';
  const eyes=(brow)=>`<circle cx="54" cy="48" r="2.4" fill="#1e293b"/><circle cx="66" cy="48" r="2.4" fill="#1e293b"/>${brow||''}<path d="M54 56 Q60 61 66 56" stroke="#1e293b" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  switch(type){
    case 'ISTP':
      head=`<path d="M44 42 Q60 28 76 42 L74 46 Q60 36 46 46 Z" fill="#eab308"/><rect x="44" y="39" width="32" height="5" rx="2" fill="#a16207"/>`;
      body=`<path d="M36 108 L42 72 Q60 67 78 72 L84 108 Z" fill="#eab308"/><path d="M46 73 L60 92 L74 73" fill="none" stroke="#713f12" stroke-width="2"/>`;
      prop=`<g transform="translate(82,68) rotate(-15)"><rect x="0" y="0" width="18" height="9" rx="2" fill="#64748b"/><rect x="18" y="2" width="10" height="5" fill="#94a3b8"/><path d="M28 4.5 L34 4.5" stroke="#cbd5e1" stroke-width="2"/></g>`;
      break;
    case 'ESFP':
      head=`<circle cx="44" cy="38" r="6" fill="${hair}"/><circle cx="76" cy="38" r="6" fill="${hair}"/><path d="M46 42 Q60 30 74 42" fill="none" stroke="${hair}" stroke-width="4"/>`;
      body=`<path d="M38 108 L44 72 Q60 67 76 72 L82 108 Z" fill="#facc15"/><path d="M44 72 L60 88 L76 72" fill="#ca8a04"/>`;
      prop=`<g transform="translate(22,62) rotate(-25)"><rect x="0" y="0" width="5" height="15" fill="#78350f"/><circle cx="2.5" cy="-3" r="6" fill="#fde047" stroke="#ca8a04" stroke-width="1.5"/></g><g transform="translate(92,62) rotate(25)"><rect x="0" y="0" width="5" height="15" fill="#78350f"/><circle cx="2.5" cy="-3" r="6" fill="#fde047" stroke="#ca8a04" stroke-width="1.5"/></g>`;
      break;
    case 'ESTP':
      head=`<path d="M44 44 Q60 28 76 44 L72 48 L48 48 Z" fill="#eab308"/><rect x="47" y="44" width="11" height="6" rx="2" fill="#0f172a"/><rect x="62" y="44" width="11" height="6" rx="2" fill="#0f172a"/><path d="M58 47 L62 47" stroke="#0f172a" stroke-width="2"/>`;
      body=`<path d="M36 108 L42 72 Q60 67 78 72 L84 108 Z" fill="#eab308"/><path d="M42 72 L60 88 L78 72" fill="#713f12"/>`;
      prop=`<g transform="translate(16,74)"><rect x="0" y="0" width="20" height="16" rx="3" fill="#475569"/><rect x="3" y="4" width="14" height="3" fill="#cbd5e1"/><rect x="3" y="9" width="9" height="2" fill="#94a3b8"/></g>`;
      break;
    case 'ISFP':
      head=`<path d="M44 46 L48 34 L54 44 L60 32 L66 44 L72 34 L76 46 Q60 38 44 46 Z" fill="#eab308"/><path d="M46 38 L54 44 L60 32 L66 44 L74 38" fill="none" stroke="#a16207" stroke-width="2"/>`;
      body=`<path d="M38 108 L44 72 Q60 67 76 72 L82 108 Z" fill="#fde047"/><path d="M46 72 L60 88 L74 72" fill="#ca8a04"/>`;
      prop=`<g transform="translate(84,68)"><ellipse cx="10" cy="8" rx="12" ry="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/><circle cx="5" cy="6" r="2" fill="#f472b6"/><circle cx="11" cy="4" r="2" fill="#38bdf8"/><circle cx="15" cy="9" r="2" fill="#4ade80"/></g><line x1="75" y1="72" x2="88" y2="64" stroke="#78350f" stroke-width="2.5"/>`;
      break;
    case 'ENFP':
      head=`<path d="M42 38 L46 22 L54 34 Z" fill="#4ade80"/><path d="M78 38 L74 22 L66 34 Z" fill="#4ade80"/><path d="M46 42 Q60 32 74 42" fill="none" stroke="${hair}" stroke-width="4"/>`;
      body=`<path d="M38 108 L44 72 Q60 67 76 72 L82 108 Z" fill="#22c55e"/><path d="M52 72 L60 82 L68 72" fill="#86efac"/>`;
      prop=`<path d="M84 92 Q98 86 94 74" stroke="#86efac" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      break;
    case 'INFP':
      head=`<path d="M44 40 L48 30 L52 42 Z" fill="#14532d"/><path d="M76 40 L72 30 L68 42 Z" fill="#14532d"/><circle cx="44" cy="36" r="3" fill="#86efac"/><circle cx="76" cy="36" r="3" fill="#86efac"/>`;
      body=`<path d="M38 108 L44 72 Q60 67 76 72 L82 108 Z" fill="#4ade80"/><path d="M44 74 Q60 96 76 74" fill="#bbf7d0" opacity=".5"/>`;
      prop=`<g transform="translate(86,64)"><path d="M8 0 Q18 6 8 14 Q-2 6 8 0 Z" fill="#f472b6"/><path d="M8 0 Q18 6 8 14 Q-2 6 8 0 Z" fill="#a855f7" transform="rotate(35 8 8)"/><circle cx="8" cy="8" r="2" fill="#fff"/></g>`;
      break;
    case 'INFJ':
      head=`<path d="M44 46 Q60 30 76 46" fill="none" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round"/><path d="M48 58 Q60 78 72 58 Q60 66 48 58 Z" fill="#e2e8f0"/>`;
      body=`<path d="M36 108 L42 72 Q60 66 78 72 L84 108 Z" fill="#16a34a"/><path d="M42 72 L60 88 L78 72" fill="#14532d"/>`;
      prop=`<g transform="translate(84,68)"><rect x="0" y="2" width="14" height="12" rx="2" fill="#dcfce7"/><path d="M14 5 Q20 8 14 11" stroke="#16a34a" stroke-width="2" fill="none"/></g>`;
      break;
    case 'ENFJ':
      head=`<path d="M44 44 Q60 28 76 44 L72 50 L48 50 Z" fill="${hair}"/>`;
      body=`<path d="M38 108 L44 72 Q60 67 76 72 L82 108 Z" fill="#15803d"/><path d="M44 72 L60 88 L76 72" fill="#22c55e"/>`;
      prop=`<g transform="translate(88,42) rotate(18)"><rect x="0" y="0" width="5" height="34" rx="2" fill="#e2e8f0"/><rect x="-4" y="0" width="13" height="4" rx="1" fill="#94a3b8"/><rect x="-2" y="31" width="9" height="4" rx="1" fill="#78350f"/></g>`;
      break;
    case 'INTP':
      head=`<rect x="46" y="44" width="12" height="7" rx="1" fill="none" stroke="#1e293b" stroke-width="2"/><rect x="62" y="44" width="12" height="7" rx="1" fill="none" stroke="#1e293b" stroke-width="2"/><path d="M58 47 L62 47" stroke="#1e293b" stroke-width="2"/>`;
      body=`<path d="M38 108 L44 72 Q60 67 76 72 L82 108 Z" fill="#e9d5ff"/><path d="M54 72 L60 96 L66 72" fill="#7e22ce"/>`;
      prop=`<g transform="translate(86,66)"><rect x="2" y="4" width="12" height="16" rx="3" fill="#c084fc" stroke="#fff" stroke-width="1"/><rect x="5" y="0" width="6" height="5" fill="#a855f7"/><circle cx="8" cy="12" r="3" fill="#f0abfc"/></g>`;
      break;
    case 'ENTP':
      head=`<path d="M46 42 L56 38" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/><path d="M64 40 L74 45" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/><path d="M54 56 Q62 58 68 54" stroke="#1e293b" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      body=`<path d="M38 108 L44 72 Q60 67 76 72 L82 108 Z" fill="#7e22ce"/><path d="M52 72 L60 84 L68 72" fill="#d8b4fe"/>`;
      prop=`<g transform="translate(84,60)"><circle cx="8" cy="8" r="6" fill="none" stroke="#fde047" stroke-width="2"/><path d="M11 11 L18 18" stroke="#fde047" stroke-width="2.5"/></g>`;
      break;
    case 'INTJ':
      head=`<path d="M44 46 L46 34 L52 40 L60 28 L68 40 L74 34 L76 46 Q60 38 44 46 Z" fill="#7e22ce"/>`;
      body=`<path d="M36 108 L42 72 Q60 66 78 72 L84 108 Z" fill="#4c1d95"/><path d="M42 72 L60 88 L78 72" fill="#6d28d9"/>`;
      prop=`<g transform="translate(86,66)"><circle cx="8" cy="10" r="5" fill="#1e1b4b" stroke="#c4b5fd" stroke-width="1"/><path d="M8 2 L8 6" stroke="#c4b5fd" stroke-width="2"/><circle cx="8" cy="1" r="2" fill="#c4b5fd"/></g>`;
      break;
    case 'ENTJ':
      head=`<path d="M42 48 Q44 30 60 30 Q76 30 78 48 L72 52 L48 52 Z" fill="${hair}"/><path d="M78 50 Q86 58 82 72" stroke="${hair}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      body=`<path d="M36 108 L42 72 Q60 66 78 72 L84 108 Z" fill="#9d174d"/><path d="M42 72 L60 88 L78 72" fill="#f472b6"/>`;
      prop=`<g transform="translate(88,36) rotate(15)"><rect x="0" y="0" width="6" height="42" rx="2" fill="#e2e8f0"/><polygon points="-4,0 10,0 3,-8" fill="#fbbf24"/><rect x="-3" y="40" width="12" height="4" rx="1" fill="#be185d"/></g>`;
      break;
    case 'ISFJ':
      head=`<path d="M44 38 Q60 22 76 38 L74 44 Q60 34 46 44 Z" fill="#e0f2fe"/><path d="M52 34 L60 26 L68 34" fill="none" stroke="#0ea5e9" stroke-width="2"/><rect x="58" y="28" width="4" height="8" fill="#ef4444"/>`;
      body=`<path d="M38 108 L44 72 Q60 67 76 72 L82 108 Z" fill="#22d3ee"/><path d="M52 72 L60 86 L68 72" fill="#cffafe"/>`;
      prop=`<path d="M60 80 C54 74 48 80 60 90 C72 80 66 74 60 80 Z" fill="#f472b6"/>`;
      break;
    case 'ESTJ':
      head=`<path d="M44 44 Q60 30 76 44 L74 48 L46 48 Z" fill="${hair}"/>`;
      body=`<path d="M36 108 L42 72 Q60 66 78 72 L84 108 Z" fill="#0369a1"/><path d="M42 72 L60 88 L78 72" fill="#38bdf8"/>`;
      prop=`<g transform="translate(86,44) rotate(8)"><rect x="0" y="0" width="6" height="46" fill="#fde047" stroke="#a16207" stroke-width="1"/><path d="M2 6 L2 14 M2 20 L2 28 M2 34 L2 40" stroke="#713f12" stroke-width="1.5"/></g>`;
      break;
    case 'ISTJ':
      head=`<rect x="45" y="43" width="12" height="7" rx="1" fill="none" stroke="#1e293b" stroke-width="2"/><rect x="63" y="43" width="12" height="7" rx="1" fill="none" stroke="#1e293b" stroke-width="2"/><path d="M57 46.5 L63 46.5" stroke="#1e293b" stroke-width="2"/><path d="M44 42 Q60 30 76 42" fill="#cbd5e1"/>`;
      body=`<path d="M36 108 L42 72 Q60 66 78 72 L84 108 Z" fill="#075985"/><path d="M52 72 L60 86 L68 72" fill="#38bdf8"/>`;
      prop=`<g transform="translate(16,72)"><rect x="0" y="0" width="20" height="16" rx="2" fill="#38bdf8"/><rect x="2" y="3" width="16" height="2" fill="#fff"/><rect x="2" y="7" width="12" height="2" fill="#e0f2fe"/></g>`;
      break;
    case 'ESFJ':
      head=`<path d="M44 46 Q60 30 76 46 L72 50 L48 50 Z" fill="${hair}"/>`;
      body=`<path d="M38 108 L44 72 Q60 67 76 72 L82 108 Z" fill="#0e7490"/><path d="M50 72 L60 88 L70 72" fill="#67e8f9"/>`;
      prop=`<g transform="translate(14,42)"><path d="M2 20 Q20 0 38 20" fill="none" stroke="#38bdf8" stroke-width="3"/><path d="M20 20 L20 46" stroke="#94a3b8" stroke-width="2.5"/><path d="M20 46 Q20 50 14 50" fill="none" stroke="#94a3b8" stroke-width="2.5"/></g><g transform="translate(88,74)"><rect x="0" y="6" width="18" height="12" rx="2" fill="#fde68a"/><path d="M0 6 Q9 0 18 6" fill="#fef3c7"/><rect x="7" y="2" width="4" height="6" fill="#f472b6"/></g>`;
      break;
  }
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <defs><radialGradient id="${uid}" cx="32%" cy="26%" r="80%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></radialGradient></defs>
    <circle cx="60" cy="60" r="58" fill="url(#${uid})"/>
    <circle cx="60" cy="60" r="58" fill="none" stroke="${isBoundary?'#f472b6':'rgba(255,255,255,.25)'}" stroke-width="${isBoundary?'3':'2'}" ${isBoundary?'stroke-dasharray="6 4"':''}/>
    ${prop.includes('translate(14,42)')?'':prop}
    ${body}
    <circle cx="60" cy="48" r="16" fill="${skin}"/>
    ${head}
    ${eyes()}
    <circle cx="48" cy="54" r="2.6" fill="#fca5a5" opacity=".55"/>
    <circle cx="72" cy="54" r="2.6" fill="#fca5a5" opacity=".55"/>
    ${prop.includes('translate(14,42)')?prop:''}
  </svg>`;
}

function scoreAnswers(tier,answers){
  if(!checkAnswerSet(tier,answers))return {error:'答案格式或数量不正确'};
  const counts={EI:{E:0,I:0},SN:{S:0,N:0},TF:{T:0,F:0},JP:{J:0,P:0}};
  for(const qid of TIERS[tier].ids){
    const v=answers[qid];
    const n=parseInt(qid.slice(1),10);
    let dim,idx;
    if(n<=24){dim='EI';idx=n-1;}
    else if(n<=48){dim='SN';idx=n-25;}
    else if(n<=71){dim='TF';idx=n-49;}
    else{dim='JP';idx=n-72;}
    const aL=A_LETTERS[dim][idx];
    const pair=PAIRS[dim];
    const bL=aL===pair[0]?pair[1]:pair[0];
    counts[dim][v==='a'?aL:bL]++;
  }

  let anchor='';
  const typeChars=[];
  const tieDims=[];
  const dims=ORDER.map(key=>{
    const [fa,fb]=PAIRS[key];
    const ca=counts[key][fa],cb=counts[key][fb],total=ca+cb;
    const isTie=ca===cb;
    const pctA=Math.round(ca/total*100),pctB=100-pctA,diff=Math.abs(pctA-50);
    let clarity,note,letter;
    if(isTie){
      clarity='双通道';
      note='两种偏好势均力敌，属于切换态，不必硬归类。';
      letter=fa+'/'+fb;
      tieDims.push(key);
      anchor+=fa;
    }else if(diff<=7){
      clarity='边界';
      note='接近中间，但略有倾向；情境变化时可能切换。';
      letter=ca>cb?fa:fb;
      anchor+=ca>cb?fa:fb;
    }else if(diff<=18){
      clarity='中等';
      note='有一定倾向，但压力或情境下也会调用另一侧。';
      letter=ca>cb?fa:fb;
      anchor+=ca>cb?fa:fb;
    }else{
      clarity='清晰';
      note='这一偏好比较稳定明显。';
      letter=ca>cb?fa:fb;
      anchor+=ca>cb?fa:fb;
    }
    typeChars.push(letter);
    return {key,labelA:DIM_LABELS[key][0],labelB:DIM_LABELS[key][1],pctA,pctB,clarity,note};
  });

  const info=TYPES[anchor]||TYPES.INTJ;
  const isBoundary=tieDims.length>0;
  const typeDisplay=typeChars.join('·');
  let boundaryNote=null;
  if(tieDims.length===1){
    boundaryNote=`你在 ${tieDims[0]} 维度处于 50%:50% 双通道状态。结果以「${info.name}」为参考锚点，不代表典型${info.name}，你同时具备两侧特征。`;
  }else if(tieDims.length>=2){
    boundaryNote=`你在 ${tieDims.join('、')} 维度处于双通道/未分化状态（${tieDims.length}个维度50:50）。因此本次不给单一极端人格标签，以下以最清晰倾向与「${info.name}」为参考锚点解读，并标注你的双通道特征。`;
  }

  const report={
    tier,tierLabel:TIERS[tier].label,
    tierWarning:TIERS[tier].warn,
    type:anchor,name:info.name,meme:info.meme,typeDisplay,isBoundary,boundaryNote,
    tagline:info.tagline,tension:info.tension,voices:info.voices,slices:info.slices,
    backfire:info.backfire,stress:info.stress,rel:info.rel,work:info.work,tips:info.tips,
    stack:info.stack,
    avatarSvg:makeAvatarSVG(anchor,isBoundary),
    dims,
    disclaimer:`本测试参考荣格/ MBTI 理论框架自编（非官方题库/非官方认证）。心理测量学综述显示 MBTI 内部一致性可接受（KR-20约0.845–0.921，Erford et al., 2025），但二分法与重测信度仍有争议；短版在边界维度误差更大（Harvey et al., 1994）。压力状态参考 Quenk“劣势功能接管”。结果仅供自我探索与娱乐参考，不作临床诊断。`
  };
  if(tier!=='quick'){report.science='功能栈参考：'+info.stack;}
  return {report};
}

exports.handler = async (event) => {
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'};
  if(event.httpMethod==='GET')return {statusCode:200,headers,body:JSON.stringify({ok:true,service:'mbti-score'})};
  if(event.httpMethod!=='POST')return {statusCode:405,headers,body:JSON.stringify({ok:false,error:'Method Not Allowed'})};
  let body={};try{body=JSON.parse(event.body||'{}');}catch{return {statusCode:400,headers,body:JSON.stringify({ok:false,error:'JSON 格式错误'})};}

  if(body.action==='challenge'){
    if(!checkAnswerSet(body.tier,body.answers))return {statusCode:400,headers,body:JSON.stringify({ok:false,error:'答案不完整'})};
    return {statusCode:200,headers,body:JSON.stringify({ok:true,...makeChallenge(body.tier,body.answers)})};
  }
  if(body.action==='unlock'){
    if(!checkAnswerSet(body.tier,body.answers))return {statusCode:400,headers,body:JSON.stringify({ok:false,error:'答案不完整'})};
    const digest=answerDigest(body.tier,body.answers);
    if(!verifyToken(body.token,body.mathAnswer,digest))return {statusCode:403,headers,body:JSON.stringify({ok:false,error:'验证未通过'})};
    const r=scoreAnswers(body.tier,body.answers);
    if(r.error)return {statusCode:400,headers,body:JSON.stringify({ok:false,error:r.error})};
    return {statusCode:200,headers,body:JSON.stringify({ok:true,report:r.report})};
  }
  return {statusCode:400,headers,body:JSON.stringify({ok:false,error:'未知操作'})};
};
