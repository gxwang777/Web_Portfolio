export const projects = [
  ['u10','YANGWANG U10 Concept','仰望 U10 概念车','auto',10,17,16,0xc88e66,'Silhouette studies, proportion development, exterior renders and concept film.','车身轮廓、比例推敲、外观效果图与概念影片。'],
  ['bao5','FANGCHENGBAO Bao 5','方程豹 豹 5','suv',19,20,19,0x4b87b1,'Off-road SUV exterior and vehicle details.','越野 SUV 外观及整车细节。'],
  ['tai3','FANGCHENGBAO Tai 3','方程豹 钛 3','suv',21,23,21,0xa4afa5,'SUV exterior shown in architectural and urban settings.','在建筑与城市环境中展示的 SUV 外观。'],
  ['u7','YANGWANG U7','仰望 U7','auto',24,26,24,0x9ebdd1,'Sedan exterior proportions, surface treatments and multiple views.','轿车的外观比例、曲面处理与多视角展示。'],
  ['qinl','BYD Qin L','比亚迪 秦 L','auto',27,28,27,0x7299dd,'Sedan side profile and front and rear exterior details.','轿车侧面轮廓以及前后外观细节。'],
  ['magicdog','MagicDog Y1','MagicDog Y1 四足机器人','dog',5,6,5,0xa9a5ed,'Quadruped design renderings and close-up views of the joints and body.','四足机器人的设计效果图与关节、机身特写。'],
  ['racing','Full-size Racing Humanoid (180+)','全尺寸竞速人形（180+）','humanoid',3,4,3,0xec7ba2,'Industrial design concepts, model renderings and detail views.','工业设计前期方案、模型渲染与细节展示。'],
  ['compact','Compact Humanoid (165)','小尺寸人形（165）','humanoid',9,9,9,0x80c7ce,'Three design directions for a compact humanoid robot.','小尺寸人形机器人的三种设计方向。'],
  ['magichand','MagicHand S02','MagicHand S02 灵巧手','hand',7,7,7,0xc4d9a2,'Articulated robotic hand shown from multiple angles.','多角度展示关节式机器手。'],
  ['robot-arm','Robot Arm','机械臂','arm',8,8,8,0xe6a076,'Industrial design renderings of the MagicLab articulated robot arm.','MagicLab 关节式机械臂的工业设计效果图。'],
  ['mini-gt','Honda Mini-GT Concept','本田 Mini-GT 概念车','auto',30,35,30,0xd1c9ce,'A 2030 compact GT study, from research and CR-Z:e sketches to exterior and cockpit renderings.','面向 2030 年的紧凑型 GT 设计，涵盖调研、CR-Z:e 草图、外观和座舱渲染。',true],
  ['polestar-coupe','Polestar Coupé','极星 Coupé 概念车','auto',36,41,36,0xe8b947,'A coupé study exploring Scandinavian simplicity, vehicle packaging and two exterior directions.','以北欧简约为灵感的双门概念车，包含整车布局及两套外观方案。',true],
  ['honda-survivor','Honda Survivor SUV','本田 Survivor SUV 概念车','suv',42,46,42,0xeb497e,'An angular SUV concept developed through layout studies, sketches, exterior renderings and a hand-built clay model.','以硬朗折线为特征的 SUV 概念，展示整车布局、草图、外观渲染与手工油泥模型。',true],
  ['models','Personal 3D Printing Projects','个人3D打印作品','printer',29,29,29,0xe5af58,'Personal 3D-printed models and fabrication process.','个人 3D 打印模型及制作过程。']
].map(([id,en,zh,kind,first,last,cover,color,descriptionEn,descriptionZh,student=false],index)=>({
  thumbnail:id==='racing' ? 'assets/2026/racing/render-05.webp' : null,
  film:id==='u10' ? {src:'assets/2026/u10.mp4',poster:'assets/2026/u10-poster.jpg',width:1920,height:544}
    : id==='robot-arm' ? {src:'assets/2026/MagicArmR1.mp4',width:2560,height:1440} : null,
  id,en,zh,kind,first,last,cover,color,descriptionEn,descriptionZh,student,personal:student || kind==='printer',number:String(index+1).padStart(2,'0')
}));

export const spreads = number => 'assets/2026/page-' + String(number).padStart(2,'0') + '.jpg';

// The static build supplies compressed variants. Local previews use originals.
const variants = {};
export const fullImage = src => variants[src]?.full ?? src;
export const thumbnail = src => variants[src]?.thumb ?? fullImage(src);
export const mobileImage = src => variants[src]?.mobile;

// Use the same image in the index and both interactive scenes.
export function projectCover(p){
  if(p.id==='compact') return 'assets/2026/compact/51.webp';
  if(p.id==='u10') return spreads(p.first);
  return p.thumbnail ?? spreads(p.id==='u7'?26:p.cover);
}

export const resume = [
  [['Experience','工作经历'],[
    ['2026 · Senior Industrial Designer at MagicLab · Suzhou / Shenzhen, China','2026 · 魔法原子机器人科技 高级工业设计师 · 中国苏州 / 深圳'],
    ['2025–2026 · Lead Designer at CYBERSPACE · Guangzhou, China','2025–2026 · 超境汽车 主设计师 · 中国广州'],
    ['2022–2025 · Advanced Exterior Designer at BYD Global Design Center · Shenzhen, China','2022–2025 · 比亚迪全球设计中心高级外饰设计师 · 中国深圳'],
    ['2021 · Automotive Design Intern at SUBARU · Online','2021 · 斯巴鲁汽车设计实习 · 线上'],
    ['2020 · Automotive Design Intern at Mitsubishi Motors · Okazaki, Japan','2020 · 三菱汽车设计实习 · 日本冈崎'],
    ['2018 · Automotive Design Intern at Honda R&D · Saitama, Japan','2018 · 本田技研汽车设计实习 · 日本埼玉']]],
  [['Education','教育背景'],[
    ['2021–2022 · Tokyo Communication Arts College · Postgraduate Degree, Car Design','2021–2022 · 东京交流艺术学院 · 汽车设计研究生'],
    ['2018–2021 · Tokyo Communication Arts College · Advanced Diploma, Car Design','2018–2021 · 东京交流艺术学院 · 汽车设计高度专门士'],
    ['2013–2017 · Wuhan University of Technology · Bachelor of Fine Arts, Product Design','2013–2017 · 武汉理工大学 · 产品设计学士']]],
  [['Software','设计软件'],[['Codex, Photoshop, Rhino, Blender, Alias, 3ds Max, Fusion 360','Codex、Photoshop、Rhino、Blender、Alias、3ds Max、Fusion 360']]],
  [['Languages','语言'],[['Chinese (Native), English (Fluent), Japanese (Fluent)','中文（母语）、英语（流利）、日语（流利）']]]
];


export const designNotes = {
  "u10": [
    "A long profile and continuous roof arc establish flagship sedan proportions. Early sketches explore a low, near-monovolume silhouette before testing more defined three-box volumes. Dark glazing unifies the cabin, and a distinct rear shoulder gives the long body a clear ending. Vertical grille elements contrast with slim lamps, while a rear light bar emphasizes width. Champagne paint traces the shoulder in the studio renders and concept film.",
    "修长的侧面和连续的车顶弧线确立了行政旗舰轿车的尺度感。草图从低伏、接近单厢的体量出发，逐步探索更明确的三厢比例。深色玻璃把座舱连成完整的图形，后肩的转折则为长车身收尾。前脸的竖向格栅与细长灯组形成对比，车尾用横向光带强调宽度。香槟色车漆沿着肩部和侧围形成连续高光。图集从比例草图推进到双车渲染与场景展示，展示同一轮廓在不同视角和光线下的变化。"
  ],
  "bao5": [
    "The Bao 5 builds its off-road silhouette around a level roof, upright ends and substantial wheel arches. Blue-gray panels sit above dark arches, sills and cladding. Horizontal lamps and grille elements emphasize width, and the external spare wheel gives the rear a clear visual anchor. Desert imagery establishes the stance, while closer views show the relationship between body panels and lower trim.",
    "豹 5 以平直车顶、直立的前后体量和宽厚轮拱建立方正的越野车轮廓。蓝灰色车身与深色轮眉、门槛及下部护板形成上下分层，侧视图因此能清楚读出乘员舱与底盘的关系。前脸用横向灯组和格栅拉开宽度，后部外挂备胎成为侧后视角中明确的识别点。图集先以沙地行驶画面呈现整车姿态，再用侧后视角和局部图交代车身覆盖件、轮拱和保险杠之间的衔接。"
  ],
  "tai3": [
    "The Tai 3 concentrates a boxy silhouette into a compact body. A flat roof and short ends make its profile legible, while dark arches and sills frame the wheels. Lamps, grille and bumper divide the front into distinct layers. Light and dark body finishes are shown against glass architecture, colorful streets and underground spaces to reveal how the forms read in different surroundings.",
    "钛 3 将方盒子轮廓压缩在较短的车身中，以平直车顶和紧凑的前后端保持利落的比例。深色轮拱与侧裙勾勒轮胎和下车体，灯组、格栅与保险杠在前脸形成层次。较直的轮廓线与转角处的切面一起塑造整车体量。作品图将深色与浅色车身放在玻璃建筑、彩色街面和地下空间里对比。背景和光线改变了表面的明暗关系，而方正轮廓和清晰的前脸图形依然贯穿各组画面。"
  ],
  "u7": [
    "The U7 pairs a low nose with a smooth roof arc that tapers into the tail. Dark glazing unifies the cabin, while shoulder highlights and lower door shadows describe the side volumes. Front and rear three-quarter views relate the lights to the vehicle’s width. Snow and dark architecture bring out different aspects of the blue-silver finish and continuous surfaces.",
    "U7 的侧面从低伏的车头起笔，车顶平滑地延伸并在车尾收拢，形成连贯的轿车轮廓。深色车窗把座舱组织为一块完整的图形，肩部高光和车门下缘的阴影共同表现侧围体量。前、后四分之三视角补充说明灯组、车宽和后肩之间的关系。雪地场景让蓝银色车身与深色玻璃的对比更清楚，暗色建筑背景则突出高光沿曲面移动的路径。图集以不同环境呈现同一造型的比例与曲面细节。"
  ],
  "qinl": [
    "The Qin L uses a clear three-box silhouette. The roof arc and elongated window graphic connect the main volumes, while light and shadow give the broad door surfaces depth. Slim front lamps contrast with darker lower trim, and a continuous rear light emphasizes width. Profile, three-quarter and detail views show how the lighting and shoulder line relate to the body surfaces.",
    "秦 L 采用清晰的三厢比例，以平缓的车顶弧线和延伸的侧窗图形联接车头、座舱与车尾。侧面上下曲面借助光影形成起伏，让宽阔的车门保有层次。前脸用窄灯组与下部深色区域形成对比，尾部则通过横向贯穿灯带强调宽度。作品图从浅色场景中的完整侧视图开始，依次展示前后四分之三视角和细部。几组图之间可以对照灯组如何贴合车身外缘，以及腰线如何从前翼子板延伸到后肩。"
  ],
  "magicdog": [
    "A horizontal body anchors the MagicDog Y1, with segmented leg covers and visible pivots defining its four limbs. Silver-gray panels contrast with dark mechanisms, and darker elements at the front establish orientation. The portfolio moves from the complete silhouette on a dark backdrop to close-ups of seams, joints and connections.",
    "MagicDog Y1 以横向机身为主体，四条腿通过分段外壳和可辨识的转轴与机身相连。银灰色覆盖件与深色机构形成对比，使固定外壳和活动部位在不同视角下都容易辨认。头端集中布置深色部件，帮助建立清晰的前后方向。作品图先在暗背景中展示完整的四足姿态，再将视角移到腿部关节、外壳接缝和机身连接位置，从整体与局部两种尺度呈现这台四足机器人的外观结构。"
  ],
  "racing": [
    "The Geometry Metal concept pairs a compact silver shell with exposed motors. Black bands trace the facets of the chest and frame the number 02. The gallery follows the design from the finished model through alternative shells and the original racing sketches.",
    "几何金属方案以紧凑的银色外壳衬托外露的驱动电机。黑色饰带顺着胸甲折面延伸，围出 02 号标识的位置。下方图集从定稿的三视图与局部细节，延伸至不同外壳方案和早期竞速草图。"
  ],
  "compact": [
    "Atom uses a light symbol to give a general-purpose robot a recognizable identity. Mountaineer explores a sturdier silhouette for outdoor guiding and rescue. Butler pairs a white shell with a dark visor for indoor tours and reception.",
    "原子以灯光符号建立辨识度，适应多种使用场景。攀登者面向户外导览与救援，以饱满的体量强调可靠感。阿尔弗雷德以白色外壳搭配深色面罩，用于室内导览和活动接待。"
  ],
  "magichand": [
    "MagicHand S02 is organized around the palm, articulated fingers and wrist interface. Light covers define the back of the hand and parts of the fingers, while darker fingertips and palm surfaces mark the contact side. Visible pivots and finger spacing clarify articulation. The different poses show how the covers and exposed hardware relate as the hand opens and bends.",
    "MagicHand S02 的外观围绕手掌、指节和腕部接口组织。浅色壳体覆盖手背与部分指节，深色掌面和指尖标出与物体接触的一侧。分段外壳、可见转轴和指间间隙为弯折部位留出明确的视觉边界。拇指从掌侧独立伸出，圆形腕端则收束整只手的结构。图集通过手背、掌侧与屈指等视角呈现不同姿态，可以比较手指张开和弯曲时，覆盖件、关节和接触面之间的关系。"
  ],
  "robot-arm": [
    "The arm’s visual structure follows the base, joints, links and end effector. Circular joint caps provide a recurring cue, while light covers and dark inner sections distinguish the enclosure from the structure. A square base contrasts with the cylindrical swivel. Extended and folded views show how the joints and links form a compact silhouette.",
    "机械臂的外观沿底座、关节、臂段和末端执行器展开。圆形端盖为各轴建立统一的视觉特征，浅色覆盖件与深色内段呈现机构的层次。方形底座与上方的圆柱转接件形成对照，把支撑部分和活动部分区分开。末端夹爪和上方的小型方形组件各自保有清晰轮廓。图集中并置了伸展与折叠姿态，用来比较不同角度下关节的位置，以及两段臂体如何在折叠后组成紧凑的外形。"
  ]
};


