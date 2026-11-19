export const cityProducts: Record<string, string[]> = {
  '370100': ['zhangqiu-scallion'],
  '370600': ['yantai-apple'],
  '370800': ['jinxiang-garlic'],
  '370900': ['feicheng-peach'],
  '371100': ['rizhao-tea'],
};
export const geographySource = {
  name: '阿里云 DataV.GeoAtlas',
  url: 'https://geo.datav.aliyun.com/areas_v3/bound/370000_full.json',
  fetchedAt: '2026-10-06',
  note: '行政区划边界与城市坐标；仅作数据探索示意，非测绘或导航用途。',
};

type CityArchive = {
  product: string;
  place: string;
  description: string;
  source: { name: string; url: string };
  photo?: { path: string; alt: string; author: string; original: string; license: string };
};

const shandongPlan = {
  name: '山东农业优势特色产业规划',
  url: 'https://shandong.chinatax.gov.cn/module/download/downfile.jsp?classid=0&filename=8e5f597b0c324d458943b91e80c63a3d.pdf',
};

export const cityArchives: Partial<Record<string, CityArchive>> = {
  '370100': {
    product: '章丘大葱',
    place: '济南 · 章丘',
    description:
      '从绣惠女郎山一带了解章丘大葱。写产品文案时，可把葱白长度、采收时间和包装规格列清楚。',
    source: {
      name: '济南市政协 · 葱乡话葱事',
      url: 'https://www.jnzx.gov.cn/folder325/folder413/2022-11-09/118553.html',
    },
  },
  '370200': {
    product: '崂山绿茶',
    place: '青岛 · 崂山',
    description: '崂山绿茶是青岛崂山的特色茶。写产品文案时，可从茶园、采摘时节和制茶工艺入手。',
    source: {
      name: '青岛市农业农村局 · 崂山茶产业',
      url: 'https://www.qingdao.gov.cn/zwgk/xxgk/nync/ywfl/jyta/202406/t20240620_8083472.shtml',
    },
    photo: {
      path: '/geography/photos/tea.jpg',
      alt: '崂山绿茶干茶实拍',
      author: 'Difference engine',
      original: 'https://commons.wikimedia.org/wiki/File:Laoshan_green_tea.jpg',
      license: '4.0',
    },
  },
  '370600': {
    product: '烟台苹果',
    place: '烟台 · 栖霞',
    description: '栖霞是烟台苹果的主要产区。品种、采收时间和果径应按手上这批产品的记录填写。',
    source: {
      name: '烟台市农业农村局 · 栖霞苹果',
      url: 'https://nongye.yantai.gov.cn/art/2022/12/28/art_56294_2917918.html',
    },
    photo: {
      path: '/geography/photos/apple.jpg',
      alt: '烟台富士苹果实拍',
      author: 'Walter Grassroot',
      original: 'https://commons.wikimedia.org/wiki/File:山东烟台富士苹果.jpg',
      license: '3.0',
    },
  },
  '370800': {
    product: '金乡大蒜',
    place: '济宁 · 金乡',
    description:
      '金乡大蒜列入山东农业优势特色产业培育名单。推介时可补充鲜蒜或干蒜、规格和包装方式。',
    source: shandongPlan,
  },
  '370900': {
    product: '肥城桃',
    place: '泰安 · 肥城',
    description: '肥城桃是肥城的特色水果。介绍鲜桃时，可写清品种、采收时间、分级和储存方式。',
    source: {
      name: '泰安市人民政府 · 肥城桃',
      url: 'https://www.taian.gov.cn/art/2015/4/8/art_46702_4062731.html',
    },
  },
  '371100': {
    product: '日照绿茶',
    place: '日照',
    description:
      '日照绿茶列入山东农业优势特色产业培育名单。写茶叶时，可补充采摘时节、加工方式和茶汤风味。',
    source: shandongPlan,
  },
};
