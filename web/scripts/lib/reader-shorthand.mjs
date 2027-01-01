/**
 * Reader pages drop agent shorthand. A field that is only that shorthand
 * becomes the early-test line. Facts that remain in the sentence stay.
 * ponytail: pattern list, not a rewrite of each old day.
 */
const EARLY_EN = "Early test. Summary omitted.";
const EARLY_ZH = "早期测试期，摘要从略。";

/**
 * Desk names and chip tails already used in English on the site.
 * Longest key first so 见闻 does not eat 华尔街见闻 and a dated tail
 * does not eat a shorter one.
 * ponytail: static pairs, add a row when a new Chinese chip shows on the English page.
 */
const SOURCE_EN = [
  ["华尔街见闻 1月1日早餐", "Wallstreetcn Jan 1 brief"],
  ["华尔街见闻 12月31日高盛", "Wallstreetcn Dec 31 Goldman"],
  ["华尔街见闻 12月31日国常会", "Wallstreetcn Dec 31 State Council"],
  ["华尔街见闻 12月31日碧桂园", "Wallstreetcn Dec 31 Country Garden"],
  ["华尔街见闻 12月31日油价", "Wallstreetcn Dec 31 oil"],
  ["第一财经 1月1日美股", "Yicai Jan 1 US stocks"],
  ["第一财经 12月31日A股", "Yicai Dec 31 A-shares"],
  ["第一财经 12月31日盘前", "Yicai Dec 31 premarket"],
  ["新华社 12月31日港股", "Xinhua Dec 31 Hang Seng"],
  ["新华社 12月31日PMI", "Xinhua Dec 31 PMI"],
  ["中国政府网 12月31日PMI", "gov.cn Dec 31 PMI"],
  ["中国政府网 12月31日国常会", "gov.cn Dec 31 State Council"],
  ["中国政府网 12月31日金融法", "gov.cn Dec 31 financial law"],
  ["CNBC 12月31日美股", "CNBC Dec 31 US stocks"],
  ["CNBC 12月31日原油", "CNBC Dec 31 oil"],
  ["CNBC 12月31日美债", "CNBC Dec 31 Treasuries"],
  ["CoinDesk 12月31日比特币", "CoinDesk Dec 31 bitcoin"],
  ["Cointelegraph 12月31日比特币", "Cointelegraph Dec 31 bitcoin"],
  ["律动 1月1日快讯", "BlockBeats Jan 1 newsflash"],
  ["Glassnode 12月29日", "Glassnode Dec 29"],
  ["国家统计局 12月31日PMI", "NBS Dec 31 PMI"],
  ["CNBC TV18 12月31日申领", "CNBC TV18 Dec 31 claims"],
  ["中金 12月31日PMI", "CICC Dec 31 PMI"],
  ["彭博财经早茶 Dec 31", "Bloomberg morning brief Dec 31"],
  ["华尔街见闻 12月31日美股", "Wallstreetcn Dec 31 US stocks"],
  ["华尔街见闻 12月31日纪要", "Wallstreetcn Dec 31 minutes"],
  ["华尔街见闻 12月31日SpaceX", "Wallstreetcn Dec 31 SpaceX"],
  ["华尔街见闻 12月31日意大利", "Wallstreetcn Dec 31 Italy"],
  ["华尔街见闻 12月30日外卖", "Wallstreetcn Dec 30 delivery"],
  ["华尔街见闻 12月30日罚款", "Wallstreetcn Dec 30 fines"],
  ["华尔街见闻 12月30日国新", "Wallstreetcn Dec 30 Guoxin"],
  ["财新 12月31日早知道", "Caixin Dec 31 morning brief"],
  ["第一财经 12月31日美股", "Yicai Dec 31 US stocks"],
  ["第一财经 12月30日A股", "Yicai Dec 30 A-shares"],
  ["律动 12月31日快讯", "BlockBeats Dec 31 newsflash"],
  ["CNBC 12月30日美股", "CNBC Dec 30 US stocks"],
  ["CNBC 12月30日原油", "CNBC Dec 30 oil"],
  ["CNBC 12月30日黄金", "CNBC Dec 30 gold"],
  ["新华社 12月30日港股", "Xinhua Dec 30 Hong Kong"],
  ["联合通讯社 12月30日韩国", "Yonhap Dec 30 Kospi"],
  ["日经指数 12月30日", "Nikkei indexes Dec 30"],
  ["中金 12月18日美元", "CICC Dec 18 dollar"],
  ["中金 12月16日贵金属", "CICC Dec 16 precious metals"],
  ["BSCN 12月31日比特币", "BSCN Dec 31 bitcoin"],
  ["ChainCatcher 12月31日比特币", "ChainCatcher Dec 31 bitcoin"],
  ["TradingView 12月30日芝加哥PMI", "TradingView Dec 30 Chicago PMI"],
  ["美联储 12月纪要", "Fed December minutes"],
  ["证券时报 2027休市", "STCN 2027 holidays"],
  ["港交所 2026假期", "HKEX 2026 holidays"],
  ["日本交易所休市", "JPX market holidays"],
  ["ISM 2027日历", "ISM 2027 calendar"],
  ["标普全球PMI日历", "S&P Global PMI calendar"],
  ["美国劳工部申领", "US Labor Department claims"],
  ["证券时报 12月30日银行", "STCN Dec 30 banks"],
  ["中国政府网 12月30日条例", "gov.cn Dec 30 rules"],
  ["彭博财经早茶 Dec 30", "Bloomberg morning brief Dec 30"],
  ["华尔街见闻 12月29日美债", "Wallstreetcn Dec 29 Treasuries"],
  ["华尔街见闻 12月29日谷歌", "Wallstreetcn Dec 29 Google"],
  ["华尔街见闻 12月29日公安", "Wallstreetcn Dec 29 police"],
  ["华尔街见闻 12月29日汽车", "Wallstreetcn Dec 29 autos"],
  ["华尔街见闻 12月29日国资", "Wallstreetcn Dec 29 SASAC"],
  ["华尔街见闻 12月29日房价", "Wallstreetcn Dec 29 house prices"],
  ["财新 12月30日早知道", "Caixin Dec 30 morning brief"],
  ["财新 12月29日国补", "Caixin Dec 29 subsidies"],
  ["第一财经 12月30日美股", "Yicai Dec 30 US stocks"],
  ["第一财经 12月30日隔夜", "Yicai Dec 30 overnight"],
  ["第一财经 12月29日A股", "Yicai Dec 29 A-shares"],
  ["律动 12月30日快讯", "BlockBeats Dec 30 flashes"],
  ["CNBC 12月29日美股", "CNBC Dec 29 US stocks"],
  ["CNBC 12月29日黄金", "CNBC Dec 29 gold"],
  ["CNBC 12月29日原油", "CNBC Dec 29 oil"],
  ["CNBC 12月29日美债", "CNBC Dec 29 Treasuries"],
  ["新华社 12月29日港股", "Xinhua Dec 29 Hang Seng"],
  ["联合通讯社 12月29日韩国", "Yonhap Dec 29 Kospi"],
  ["日经指数 12月29日", "Nikkei Indexes Dec 29"],
  ["Cointelegraph 12月29日比特币", "Cointelegraph Dec 29 bitcoin"],
  ["Cointelegraph 12月29日ETF", "Cointelegraph Dec 29 ETF"],
  ["Glassnode 12月29日", "Glassnode Dec 29"],
  ["中金 12月16日配置", "CICC Dec 16 allocation"],
  ["每经 12月29日国补", "NBD Dec 29 subsidies"],
  ["新华社 12月28日关税", "Xinhua Dec 28 tariffs"],
  ["财联社 12月28日银企", "CLS Dec 28 payment links"],
  ["路透 12月28日网安", "Reuters Dec 28 cyber"],
  ["华尔街见闻 12月29日收盘", "Wallstreetcn Dec 29 wrap"],
  ["华尔街见闻 12月28日AI法", "Wallstreetcn Dec 28 AI law"],
  ["华尔街见闻 12月21日日程", "Wallstreetcn Dec 21 calendar"],
  ["财新 12月29日早知道", "Caixin Dec 29 morning brief"],
  ["财新 12月29日长鑫", "Caixin Dec 29 CXMT"],
  ["财新 12月28日芯片", "Caixin Dec 28 chips"],
  ["第一财经 12月29日盘前", "Yicai Dec 29 premarket"],
  ["第一财经 12月29日隔夜", "Yicai Dec 29 overnight"],
  ["第一财经 12月28日A股", "Yicai Dec 28 A-shares"],
  ["第一财经 12月28日央行", "Yicai Dec 28 central bank"],
  ["律动 12月29日芯片", "BlockBeats Dec 29 chips"],
  ["律动 12月29日比特币", "BlockBeats Dec 29 bitcoin"],
  ["律动 12月29日链上", "BlockBeats Dec 29 on-chain"],
  ["律动 12月28日ETF", "BlockBeats Dec 28 ETF"],
  ["律动 12月25日高盛", "BlockBeats Dec 25 Goldman"],
  ["彭博财经早茶 Dec 29", "Bloomberg morning brief Dec 29"],
  ["新华财经 12月28日日元", "Xinhua Finance Dec 28 yen"],
  ["日经 12月29日日元", "Nikkei Dec 29 yen"],
  ["新华社 12月28日港股", "Xinhua Dec 28 Hang Seng"],
  ["联合通讯社 12月28日韩国", "Yonhap Dec 28 Kospi"],
  ["日经指数 12月28日", "Nikkei Indexes Dec 28"],
  ["CNBC 12月28日美股", "CNBC Dec 28 US stocks"],
  ["CNBC 12月28日黄金", "CNBC Dec 28 gold"],
  ["CNBC 12月28日原油", "CNBC Dec 28 oil"],
  ["经济时报 12月28日贸易", "Economic Times Dec 28 trade"],
  ["路透 12月28日原油", "Reuters Dec 28 oil"],
  ["路透 12月28日贸易", "Reuters Dec 28 trade"],
  ["路透 12月28日长鑫", "Reuters Dec 28 CXMT"],
  ["央视 12月29日关税", "CCTV Dec 29 tariffs"],
  ["CoinDesk 12月28日古巴", "CoinDesk Dec 28 Cuba"],
  ["Cointelegraph 12月28日比特币", "Cointelegraph Dec 28 bitcoin"],
  ["能源情报 12月28日天然气", "Energy Intelligence Dec 28 gas"],
  ["美联储 12月日历", "Fed December calendar"],
  ["FHFA房价指数", "FHFA house prices"],
  ["MNI芝加哥PMI", "MNI Chicago PMI"],
  ["美国财政部拍卖日程", "US Treasury auction schedule"],
  ["华尔街见闻 12月28日早餐", "Wallstreetcn Dec 28 brief"],
  ["华尔街见闻 12月25日早餐", "Wallstreetcn Dec 25 brief"],
  ["财新 12月28日早知道", "Caixin Dec 28 morning brief"],
  ["财新 12月28日芯片", "Caixin Dec 28 chips"],
  ["第一财经 12月28日央行", "Yicai Dec 28 central bank"],
  ["第一财经 12月25日A股", "Yicai Dec 25 A-shares"],
  ["律动 12月28日芯片", "BlockBeats Dec 28 chips"],
  ["律动 12月27日比特币", "BlockBeats Dec 27 bitcoin"],
  ["律动 12月27日美联储", "BlockBeats Dec 27 Fed"],
  ["彭博财经早茶 Dec 28", "Bloomberg morning brief Dec 28"],
  ["中金 12月28日利润", "CICC Dec 28 profits"],
  ["路透 12月28日日本央行", "Reuters Dec 28 BOJ"],
  ["路透 12月28日日本生产", "Reuters Dec 28 Japan output"],
  ["新华社 12月27日利润", "Xinhua Dec 27 profits"],
  ["路透 12月28日日本零售", "Reuters Dec 28 Japan retail"],
  ["新华社 12月24日港股", "Xinhua Dec 24 Hang Seng"],
  ["联合通讯社 12月24日韩国", "Yonhap Dec 24 Kospi"],
  ["日经指数 12月25日", "Nikkei Indexes Dec 25"],
  ["CoinDesk 12月25日圣诞", "CoinDesk Dec 25 bitcoin"],
  ["CoinDesk 12月25日Coinbase", "CoinDesk Dec 25 Coinbase"],
  ["商务部 12月27日调查", "MOFCOM Dec 27 probes"],
  ["人民银行 12月25日例会", "PBOC Dec 25 meeting"],
  ["证监会 12月25日稳市", "CSRC Dec 25 stabilization"],
  ["中新网 12月27日利润", "China News Dec 27 profits"],
  ["标普全球 12月16日PMI", "S&P Global Dec 16 PMI"],
  ["AP 12月27日芯片", "AP Dec 27 chips"],
  ["阿拉伯新闻 12月28日油轮", "Arab News Dec 28 tanker"],
  ["华尔街见闻 12月25日芯片", "Wallstreetcn Dec 25 chips"],
  ["华尔街见闻 12月25日铝", "Wallstreetcn Dec 25 aluminum"],
  ["华尔街见闻 12月25日人民币", "Wallstreetcn Dec 25 yuan"],
  ["华尔街见闻 12月25日住建", "Wallstreetcn Dec 25 housing"],
  ["华尔街见闻 12月25日植田", "Wallstreetcn Dec 25 Ueda"],
  ["第一财经 12月25日美股", "Yicai Dec 25 US stocks"],
  ["财新 12月24日休战", "Caixin Dec 24 trade truce"],
  ["彭博财经早茶 Dec 25", "Bloomberg morning brief Dec 25"],
  ["CNBC 12月24日美股", "CNBC Dec 24 US stocks"],
  ["CoinDesk 12月24日比特币", "CoinDesk Dec 24 bitcoin"],
  ["CoinDesk 12月24日走势", "CoinDesk Dec 24 bitcoin range"],
  ["律动 12月24日比特币", "BlockBeats Dec 24 bitcoin"],
  ["律动 12月24日芯片", "BlockBeats Dec 24 chips"],
  ["律动 12月24日休战", "BlockBeats Dec 24 trade truce"],
  ["中金 12月14日美元", "CICC Dec 14 dollar"],
  ["人民银行 12月25日MLF", "PBOC Dec 25 MLF"],
  ["路透 12月24日原油", "Reuters Dec 24 oil"],
  ["日经 12月25日东京物价", "Nikkei Dec 25 Tokyo CPI"],
  ["OANDA 12月25日东京物价", "OANDA Dec 25 Tokyo CPI"],
  ["Glassnode 12月22日链上", "Glassnode Dec 22 on-chain"],
  ["港台 12月24日港股", "RTHK Dec 24 Hang Seng"],
  ["华尔街见闻 12月24日早餐", "Wallstreetcn Dec 24 brief"],
  ["华尔街见闻 12月24日美股", "Wallstreetcn Dec 24 US stocks"],
  ["第一财经 12月24日美股", "Yicai Dec 24 US stocks"],
  ["财新 12月24日镓", "Caixin Dec 24 gallium"],
  ["新华社 12月23日港股", "Xinhua Dec 23 Hang Seng"],
  ["新华社 12月23日A股", "Xinhua Dec 23 Shanghai"],
  ["新华社 12月23日创业板", "Xinhua Dec 23 ChiNext"],
  ["新华社 12月23日原油", "Xinhua Dec 23 oil"],
  ["韩联社 12月23日综指", "Yonhap Dec 23 Kospi"],
  ["彭博财经早茶 Dec 24", "Bloomberg morning brief Dec 24"],
  ["CNBC 12月23日美股", "CNBC Dec 23 US stocks"],
  ["CNBC 12月23日原油", "CNBC Dec 23 oil"],
  ["CNBC 12月23日PCE", "CNBC Dec 23 PCE"],
  ["CoinDesk 12月23日比特币", "CoinDesk Dec 23 bitcoin"],
  ["律动 12月24日比特币", "BlockBeats Dec 24 bitcoin"],
  ["律动 12月24日稳定币", "BlockBeats Dec 24 stablecoins"],
  ["中金 12月16日展望", "CICC Dec 16 outlook"],
  ["人民银行 12月23日逆回购", "PBOC Dec 23 reverse repo"],
  ["美国经济分析局 11月PCE", "BEA November PCE"],
  ["美国经济分析局 三季度GDP", "BEA third-quarter GDP"],
  ["日经指数 12月23日", "Nikkei indexes Dec 23"],
  ["CNBC 12月23日休战", "CNBC Dec 23 trade truce"],
  ["律动 12月24日对冲基金", "BlockBeats Dec 24 hedge funds"],
  ["华尔街见闻 12月23日早餐", "Wallstreetcn Dec 23 brief"],
  ["华尔街见闻 12月23日美股", "Wallstreetcn Dec 23 US stocks"],
  ["华尔街见闻 12月23日信心", "Wallstreetcn Dec 23 confidence"],
  ["第一财经 12月23日美股", "Yicai Dec 23 US stocks"],
  ["财新 12月23日早报", "Caixin Dec 23 brief"],
  ["财新 12月22日芯片", "Caixin Dec 22 chips"],
  ["新华社 12月22日港股", "Xinhua Dec 22 Hang Seng"],
  ["新华社 12月22日A股", "Xinhua Dec 22 Shanghai"],
  ["新华社 12月22日原油", "Xinhua Dec 22 oil"],
  ["韩联社 12月22日综指", "Yonhap Dec 22 Kospi"],
  ["彭博财经早茶 Dec 23", "Bloomberg morning brief Dec 23"],
  ["路透 12月22日黄金", "Reuters Dec 22 gold"],
  ["律动 12月23日比特币", "BlockBeats Dec 23 bitcoin"],
  ["律动 12月23日展望", "BlockBeats Dec 23 outlook"],
  ["CNBC 12月22日美股", "CNBC Dec 22 US stocks"],
  ["世界大型企业联合会 12月22日", "Conference Board Dec 22"],
  ["商务部 12月22日", "MOFCOM Dec 22"],
  ["中金 12月16日黄金", "CICC Dec 16 gold"],
  ["CoinDesk 12月22日比特币", "CoinDesk Dec 22 bitcoin"],
  ["Cointelegraph 12月22日ETF", "Cointelegraph Dec 22 ETF"],
  ["人民银行 12月22日逆回购", "PBOC Dec 22 reverse repo"],
  ["CNBC 12月22日阿斯麦", "CNBC Dec 22 ASML"],
  ["新浪 12月22日半导体协会", "Sina Dec 22 chip association"],
  ["美国财政部收益率", "US Treasury yields"],
  ["华尔街见闻 12月22日早餐", "Wallstreetcn Dec 22 brief"],
  ["华尔街见闻 12月22日美股", "Wallstreetcn Dec 22 US stocks"],
  ["华尔街见闻 12月22日芯片", "Wallstreetcn Dec 22 chips"],
  ["华尔街见闻 12月22日比特币", "Wallstreetcn Dec 22 bitcoin"],
  ["华尔街见闻 12月22日中金", "Wallstreetcn Dec 22 CICC"],
  ["华尔街见闻 12月22日策略", "Wallstreetcn Dec 22 strategy"],
  ["第一财经 12月22日美股", "Yicai Dec 22 US stocks"],
  ["财新 12月22日早报", "Caixin Dec 22 brief"],
  ["财新 12月22日财政", "Caixin Dec 22 fiscal"],
  ["财新 12月21日券商", "Caixin Dec 21 brokers"],
  ["新华社 12月22日原油", "Xinhua Dec 22 oil"],
  ["韩联社 12月21日综指", "Yonhap Dec 21 Kospi"],
  ["彭博财经早茶 Dec 22", "Bloomberg morning brief Dec 22"],
  ["路透 12月21日黄金", "Reuters Dec 21 gold"],
  ["AP 12月21日黄金", "AP Dec 21 gold"],
  ["律动 12月22日比特币", "BlockBeats Dec 22 bitcoin"],
  ["CNBC 12月21日美股", "CNBC Dec 21 US stocks"],
  ["华尔街见闻 12月21日早餐", "Wallstreetcn Dec 21 brief"],
  ["华尔街见闻 12月21日芯片", "Wallstreetcn Dec 21 chips"],
  ["华尔街见闻 12月21日日程", "Wallstreetcn Dec 21 calendar"],
  ["华尔街见闻 12月19日韩文秀", "Wallstreetcn Dec 19 Han Wenxiu"],
  ["华尔街见闻 12月18日日本央行", "Wallstreetcn Dec 18 Bank of Japan"],
  ["华尔街见闻 12月18日威廉姆斯", "Wallstreetcn Dec 18 Williams"],
  ["华尔街见闻 12月18日财政", "Wallstreetcn Dec 18 fiscal"],
  ["第一财经 12月19日美股", "Yicai Dec 19 US stocks"],
  ["第一财经 12月18日上证", "Yicai Dec 18 Shanghai"],
  ["新华社 12月19日原油", "Xinhua Dec 19 oil"],
  ["新华社 12月18日港股", "Xinhua Dec 18 Hang Seng"],
  ["新华社 12月20日李雪松", "Xinhua Dec 20 Li Xuesong"],
  ["财新 12月21日早报", "Caixin Dec 21 brief"],
  ["律动 12月20日比特币", "BlockBeats Dec 20 bitcoin"],
  ["律动 12月19日比特币", "BlockBeats Dec 19 bitcoin"],
  ["律动 12月19日ETF", "BlockBeats Dec 19 ETF"],
  ["律动 12月19日反弹", "BlockBeats Dec 19 rebound"],
  ["彭博财经早茶 Dec 21", "Bloomberg morning brief Dec 21"],
  ["美国普查局 12月17日", "US Census Dec 17"],
  ["日本央行 12月18日决议", "Bank of Japan Dec 18 decision"],
  ["日经指数 12月18日", "Nikkei indexes Dec 18"],
  ["韩联社 12月18日综指", "Yonhap Dec 18 Kospi"],
  ["工商银行 12月21日LPR", "ICBC Dec 21 LPR"],
  ["CNBC 12月18日美股", "CNBC Dec 18 US stocks"],
  ["Bitget 比特币历史", "Bitget bitcoin history"],
  ["中金 12月16日配置", "CICC Dec 16 allocation"],
  ["中金 12月15日A股", "CICC Dec 15 A-shares"],
  ["华尔街见闻 12月15日早餐", "Wallstreetcn Dec 15 brief"],
  ["第一财经 12月14日稳市", "Yicai Dec 14 support"],
  ["美国财政部 12月14日", "US Treasury Dec 14"],
  ["新华社 12月14日原油", "Xinhua Dec 14 oil"],
  ["澎湃新闻 12月14日金融", "The Paper Dec 14 credit"],
  ["香港电台 12月14日信贷", "RTHK Dec 14 credit"],
  ["律动 12月11日人工智能", "BlockBeats Dec 11 AI"],
  ["彭博财经早茶 Dec 15", "Bloomberg morning brief Dec 15"],
  ["华尔街见闻 12月14日霍尔木兹", "Wallstreetcn Dec 14 Hormuz"],
  ["华尔街见闻 12月14日早餐", "Wallstreetcn Dec 14 brief"],
  ["华尔街见闻 12月14日昇腾", "Wallstreetcn Dec 14 Ascend"],
  ["第一财经 12月11日货币", "Yicai Dec 11 policy"],
  ["纽约联储 12月购债", "New York Fed bill purchases"],
  ["美国财政部 12月11日", "US Treasury Dec 11"],
  ["新华社 12月11日原油", "Xinhua Dec 11 oil"],
  ["时事通信 12月14日短观", "Jiji Dec 14 Tankan"],
  ["共同社 12月6日利率", "Kyodo Dec 6 rate"],
  ["律动 12月11日草案", "BlockBeats Dec 11 draft"],
  ["彭博财经早茶 Dec 14", "Bloomberg morning brief Dec 14"],
  ["美联储 12月10日资金流量", "Fed Dec 10 financial accounts"],
  ["华尔街见闻 12月11日美股", "Wallstreetcn Dec 11 US stocks"],
  ["第一财经 12月11日算力", "Yicai Dec 11 computing"],
  ["澎湃新闻 12月11日会议", "The Paper Dec 11 conference"],
  ["美国财政部 12月10日", "US Treasury Dec 10"],
  ["路透 12月10日原油", "Reuters Dec 10 oil"],
  ["财新 12月11日楼市", "Caixin Dec 11 housing"],
  ["律动 12月11日量子", "BlockBeats Dec 11 quantum"],
  ["CICC 12月10日固收", "CICC Dec 10 bonds"],
  ["日本银行 12月日程", "Bank of Japan calendar"],
  ["彭博财经早茶 Dec 11", "Bloomberg morning brief Dec 11"],
  ["BLS 12月10日", "BLS Dec 10"],
  ["CICC 12月11日", "CICC Dec 11"],
  ["彭博财经早茶 Dec 10", "Bloomberg morning brief Dec 10"],
  ["第一财经 12月9日稳市", "Yicai Dec 9 support"],
  ["新华社 12月10日原油", "Xinhua Dec 10 oil"],
  ["国家统计局 12月9日", "NBS Dec 9"],
  ["财新 12月9日物价", "Caixin Dec 9 prices"],
  ["律动 12月9日比特币", "BlockBeats Dec 9 bitcoin"],
  ["美联储 12月9日声明", "Fed Dec 9 statement"],
  ["CNBC 12月9日美债", "CNBC Dec 9 Treasuries"],
  ["CNBC 12月9日英伟达", "CNBC Dec 9 Nvidia"],
  ["CICC 12月10日", "CICC Dec 10"],
  ["华尔街见闻 12月9日早餐", "Wallstreetcn Dec 9 breakfast"],
  ["华尔街见闻 12月8日早餐", "Wallstreetcn Dec 8 breakfast"],
  ["美国财政部 12月8日", "US Treasury Dec 8"],
  ["新华社 12月9日原油", "Xinhua Dec 9 oil"],
  ["第一财经 12月8日稳市", "Yicai Dec 8 support"],
  ["律动 12月8日比特币", "BlockBeats Dec 8 bitcoin"],
  ["澎湃新闻 12月8日外贸", "The Paper Dec 8 trade"],
  ["美国司法部 12月8日", "US Justice Department Dec 8"],
  ["彭博财经早茶 Dec 9", "Bloomberg morning brief Dec 9"],
  ["Glassnode 12月8日", "Glassnode Dec 8"],
  ["华尔街见闻 12月7日早餐", "Wallstreetcn Dec 7 breakfast"],
  ["华尔街见闻 12月7日交易时段", "Wallstreetcn Dec 7 hours"],
  ["华尔街见闻 12月7日密码", "Wallstreetcn Dec 7 crypto policy"],
  ["华尔街见闻 12月7日组阁", "Wallstreetcn Dec 7 government"],
  ["华尔街见闻 12月6日钱包", "Wallstreetcn Dec 6 wallets"],
  ["华尔街见闻 12月6日证监会", "Wallstreetcn Dec 6 CSRC"],
  ["华尔街见闻 12月6日日程", "Wallstreetcn Dec 6 calendar"],
  ["华尔街见闻 12月5日英伟达", "Wallstreetcn Dec 5 Nvidia"],
  ["华尔街见闻 12月5日策略", "Wallstreetcn Dec 5 strategy"],
  ["华尔街见闻 12月4日美股", "Wallstreetcn Dec 4 US stocks"],
  ["第一财经 12月6日稳市", "Yicai Dec 6 support"],
  ["律动 12月5日ETF", "BlockBeats Dec 5 ETFs"],
  ["美国财政部 12月4日", "US Treasury Dec 4"],
  ["新华社 12月8日原油", "Xinhua Dec 8 oil"],
  ["新华社 12月7日储备", "Xinhua Dec 7 reserves"],
  ["新华社 12月5日原油", "Xinhua Dec 5 oil"],
  ["CNBC 12月7日原油", "CNBC Dec 7 oil"],
  ["CNBC 12月7日比特币", "CNBC Dec 7 bitcoin"],
  ["CNBC 12月4日原油", "CNBC Dec 4 oil"],
  ["中新网 12月8日特斯拉", "China News Dec 8 Tesla"],
  ["美国财政部 12月7日", "US Treasury Dec 7"],
  ["第一财经 12月7日政治局", "Yicai Dec 7 Politburo"],
  ["财新 12月7日黄金", "Caixin Dec 7 gold"],
  ["财政部 12月7日社保", "Ministry of Finance Dec 7 fund"],
  ["律动 12月7日比特币", "BlockBeats Dec 7 bitcoin"],
  ["律动 12月7日回补", "BlockBeats Dec 7 covering"],
  ["彭博财经早茶 Dec 8", "Bloomberg morning brief Dec 8"],
  ["CICC 12月2日", "CICC Dec 2"],
  ["BLS 11月就业", "BLS November employment"],
  ["彭博财经早茶 Dec 7", "Bloomberg morning brief Dec 7"],
  ["华尔街见闻 12月4日早餐", "Wallstreetcn Dec 4 breakfast"],
  ["华尔街见闻 12月3日加密", "Wallstreetcn Dec 3 crypto"],
  ["华尔街见闻 12月3日ISM", "Wallstreetcn Dec 3 ISM"],
  ["第一财经 12月3日逆回购", "Yicai Dec 3 reverse repo"],
  ["财新 12月3日潘功胜", "Caixin Dec 3 Pan"],
  ["律动 12月3日ETF", "BlockBeats Dec 3 ETFs"],
  ["CNBC 12月3日原油", "CNBC Dec 3 oil"],
  ["美国财政部 12月3日", "US Treasury Dec 3"],
  ["新华社 12月4日原油", "Xinhua Dec 4 oil"],
  ["CICC 11月26日", "CICC Nov 26"],
  ["彭博财经早茶 Dec 4", "Bloomberg morning brief Dec 4"],
  ["彭博 Markets Daily China / 财经早茶", "Bloomberg Markets Daily China"],
  ["彭博财经早茶 Dec 3", "Bloomberg Markets Daily China Dec 3"],
  ["彭博财经早茶 Dec 2", "Bloomberg Markets Daily China Dec 2"],
  ["华尔街见闻 12月3日早餐", "Wallstreetcn Dec 3 breakfast"],
  ["美国财政部 12月2日", "US Treasury Dec 2"],
  ["第一财经 12月3日货基", "Yicai Dec 3 money funds"],
  ["第一财经 12月2日李强", "Yicai Dec 2 Li Qiang"],
  ["律动 12月3日", "BlockBeats Dec 3"],
  ["CNBC 12月2日原油", "CNBC Dec 2 oil"],
  ["CNBC 12月2日ADP", "CNBC Dec 2 ADP"],
  ["CICC 11月27日", "CICC Nov 27"],
  ["彭博财经早茶", "Bloomberg Markets Daily China"],
  ["华尔街见闻 12月2日早餐", "Wallstreetcn Dec 2 breakfast"],
  ["美国财政部 12月1日", "US Treasury Dec 1"],
  ["欧盟统计局 12月1日", "Eurostat Dec 1"],
  ["第一财经 12月1日逆回购", "Yicai Dec 1 reverse repo"],
  ["中国金融信息网 12月1日", "China Financial Information Network Dec 1"],
  ["律动 12月1日", "BlockBeats Dec 1"],
  ["CNBC 12月1日原油", "CNBC Dec 1 oil"],
  ["CNBC 12月1日职位", "CNBC Dec 1 job openings"],
  ["CICC 11月1日", "CICC Nov 1"],
  ["华尔街见闻 12月1日早餐", "Wallstreetcn Dec 1 breakfast"],
  ["华尔街见闻 11月30日美股", "Wallstreetcn Nov 30 US stocks"],
  ["华尔街见闻 11月30日铜", "Wallstreetcn Nov 30 copper"],
  ["华尔街见闻 12月1日", "Wallstreetcn Dec 1"],
  ["第一财经 11月30日同业", "Yicai Nov 30 interbank"],
  ["证券日报 12月1日", "Securities Daily Dec 1"],
  ["德国统计局 11月30日", "Destatis Nov 30"],
  ["欧洲央行 11月30日", "ECB Nov 30"],
  ["美国财政部 11月30日", "US Treasury Nov 30"],
  ["律动 11月30日", "BlockBeats Nov 30"],
  ["达拉斯联储 11月30日", "Dallas Fed Nov 30"],
  ["加拿大统计局 11月30日", "Statistics Canada Nov 30"],
  ["新华社 11月30日沪", "Xinhua Nov 30 Shanghai"],
  ["新华社 11月30日港", "Xinhua Nov 30 Hong Kong"],
  ["CNBC 11月30日原油", "CNBC Nov 30 oil"],
  ["华尔街见闻 11月27日", "Wallstreetcn Nov 27"],
  ["华尔街见闻 11月24日早餐", "Wallstreetcn Nov 24 breakfast"],
  ["第一财经 11月30日关注", "Yicai Nov 30 daybook"],
  ["第一财经 11月30日日程", "Yicai Nov 30 calendar"],
  ["第一财经 11月30日", "Yicai Nov 30"],
  ["律动 11月29日", "BlockBeats Nov 29"],
  ["美国财政部 11月27日", "US Treasury Nov 27"],
  ["美国普查局 10月", "US Census October"],
  ["欧佩克 11月29日", "OPEC Nov 29"],
  ["美联储日程", "Fed calendar"],
  ["华尔街见闻 11月24日钴", "Wallstreetcn Nov 24 cobalt"],
  ["华尔街见闻 12月18日英伟达", "Wallstreetcn Dec 18 Nvidia"],
  ["华尔街见闻 12月18日美股", "Wallstreetcn Dec 18 US stocks"],
  ["华尔街见闻 12月18日美光", "Wallstreetcn Dec 18 Micron"],
  ["第一财经 12月18日美股", "Yicai Dec 18 US stocks"],
  ["新华社 12月18日原油", "Xinhua Dec 18 oil"],
  ["欧洲央行 12月17日决议", "ECB Dec 17 decision"],
  ["英国央行 12月17日决议", "Bank of England Dec 17"],
  ["CNBC 12月17日失业救济", "CNBC Dec 17 jobless claims"],
  ["时事通信 12月17日日经", "Jiji Dec 17 Nikkei"],
  ["韩联社 12月17日综指", "Yonhap Dec 17 Kospi"],
  ["律动 12月17日比特币", "BlockBeats Dec 17 bitcoin"],
  ["财新 12月18日早报", "Caixin Dec 18 brief"],
  ["彭博财经早茶 Dec 18", "Bloomberg morning brief Dec 18"],
  ["美国经济分析局日程", "BEA release schedule"],
  ["纽约证券交易所休市", "NYSE holidays"],
  ["华尔街见闻 12月17日美股", "Wallstreetcn Dec 17 US stocks"],
  ["华尔街见闻 12月17日鲍曼", "Wallstreetcn Dec 17 Bowman"],
  ["第一财经 12月17日收盘", "Yicai Dec 17 closes"],
  ["财新 12月17日芯片", "Caixin Dec 17 chips"],
  ["律动 12月16日比特币", "BlockBeats Dec 16 bitcoin"],
  ["新华社 12月17日原油", "Xinhua Dec 17 oil"],
  ["美联储 12月16日工业", "Fed Dec 16 industry"],
  ["中金 12月16日展望", "CICC Dec 16 outlook"],
  ["华尔街见闻", "Wallstreetcn"],
  ["第一财经 12月3日听证", "Yicai Dec 3 hearing"],
  ["第一财经 11月25日", "Yicai Nov 25"],
  ["第一财经", "Yicai"],
  ["财经早茶", "Markets Daily China"],
  ["今日图表", "Chart of the Day"],
  ["同花顺", "Tonghuashun"],
  ["共同社", "Kyodo"],
  ["新华社", "Xinhua"],
  ["财新 11月25日", "Caixin Nov 25"],
  ["财新 11月24日小米", "Caixin Nov 24 Xiaomi"],
  ["财新", "Caixin"],
  ["比特币", "bitcoin"],
  ["币安", "Binance"],
  ["律动 11月25日", "BlockBeats Nov 25"],
  ["律动", "BlockBeats"],
  ["见闻", "Wallstreetcn"],
  ["彭博", "Bloomberg"],
  ["11月6日 选举与配置", "Nov 6 election allocation"],
  ["11月5日 选举与油价", "Nov 5 election and oil"],
  ["11月4日 稳汇率", "Nov 4 yuan"],
  ["买断式逆回购结果", "outright reverse repo result"],
  ["11月10日对冲基金", "Nov 10 hedge funds"],
  ["11月10日早餐", "Nov 10 breakfast"],
  ["11月10日美股", "Nov 10 US session"],
  ["11月9日 美股", "Nov 9 US equities"],
  ["11月9日 物价", "Nov 9 prices"],
  ["11月9日早餐", "Nov 9 breakfast"],
  ["11月18日早餐", "Nov 18 breakfast"],
  ["11月18日早知道", "Nov 18 morning brief"],
  ["11月17日早餐", "Nov 17 breakfast"],
  ["11月15日外汇", "Nov 15 FX"],
  ["英伟达财报", "Nvidia results"],
  ["美银调查", "BofA survey"],
  ["昨夜今晨", "overnight wrap"],
  ["11月13日早餐", "Nov 13 breakfast"],
  ["11月13日早知道", "Nov 13 morning brief"],
  ["11月6日早餐", "Nov 6 breakfast"],
  ["英伟达游说", "Nvidia lobbying"],
  ["矿商售币", "miner coin sale"],
  ["外汇存准", "FX reserve ratio"],
  ["中金 11月8日", "CICC Nov 8"],
  ["中金", "CICC"],
  ["11月6日早报", "Nov 6 morning brief"],
  ["11月5日早知道", "Nov 5 morning brief"],
  ["11月5日早餐", "Nov 5 breakfast"],
  ["比特币跌破76000", "bitcoin under 76000"],
  ["美光暂停台厂", "Micron Taiwan plant"],
  ["金融工作报告", "financial work report"],
  ["11月6日重点", "Nov 6 calendar"],
  ["韩股熔断", "Kospi circuit breaker"],
  ["亚太早盘", "Asia morning"],
  ["买断式逆回购", "outright reverse repo"],
  ["日韩收盘", "Nikkei/Kospi closes"],
  ["本周日程", "Week calendar"],
  ["日经收盘", "Nikkei close"],
  ["美股收盘", "US close"],
  ["港股收盘", "Hong Kong close"],
  ["原油收盘", "oil settle"],
  ["Meta欧元债", "Meta euro bond"],
].sort((a, b) => b[0].length - a[0].length);

export function englishSourceNames(text) {
  let s = String(text ?? "");
  for (const [zh, en] of SOURCE_EN) s = s.split(zh).join(en);
  return s;
}

export function stripInternalShorthand(text) {
  if (!text) return "";
  const raw = String(text);
  let s = raw;
  s = s.replace(/Oil is Iran-CLAIM beta\s*[—–-]\s*/gi, "");
  s = s.replace(/Oil is Iran-CLAIM beta\.?\s*/gi, "");
  s = s.replace(/Oil is CLAIM\.?\s*/gi, "");
  s = s.replace(/[（(][^）)\n]{0,160}CLAIM[^）)\n]{0,80}[）)]/g, "");
  s = s.replace(/\bdesk\/CLAIM\b/gi, "");
  s = s.replace(/\bCLAIM\/desk\b/gi, "");
  s = s.replace(/\bIran-CLAIM\b/g, "");
  s = s.replace(/\bCLAIM\b/g, "");
  s = s.replace(/[ \t]{2,}/g, " ");
  s = s.replace(/ *([,.;，。；])/g, "$1");
  s = s.replace(/\(\s*\)/g, "");
  s = s.replace(/（\s*）/g, "");
  s = s.replace(/^[\s;；,，.。—–-]+/, "");
  s = s.trim();
  if (/^[A-Z]/.test(raw.trim()) && /^[a-z]/.test(s)) {
    s = s[0].toUpperCase() + s.slice(1);
  }
  return s;
}

const AMT = String.raw`\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?`;

function amount(s) {
  return Number(String(s).replace(/,/g, ""));
}

function trim(n) {
  return String(Math.round(n * 1e6) / 1e6);
}

/** Largest unit a reader would say. 1万 = 10 thousand, 1亿 = 100 million, 1万亿 = 1 trillion. */
function enCount(n) {
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  const scales = [
    [1e12, "trillion"],
    [1e9, "billion"],
    [1e6, "million"],
    [1e3, "thousand"],
  ];
  for (const [div, name] of scales) {
    if (abs + 1e-8 >= div) return `${sign}${trim(abs / div)} ${name}`;
  }
  return `${sign}${trim(abs)}`;
}

function zhCount(n) {
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  if (abs + 1e-8 >= 1e12) return `${sign}${trim(abs / 1e12)}万亿`;
  if (abs + 1e-8 >= 1e8) return `${sign}${trim(abs / 1e8)}亿`;
  if (abs + 1e-8 >= 1e4) return `${sign}${trim(abs / 1e4)}万`;
  if (abs + 1e-8 >= 1e3) return `${sign}${trim(abs / 1e3)}千`;
  if (abs + 1e-8 >= 100) return `${sign}${trim(abs / 100)}百`;
  return `${sign}${trim(abs)}`;
}

const ZH_CCY = {
  美元: " dollars",
  欧元: " euros",
  英镑: " pounds",
  盎司: " ounces",
  元: " yuan",
  人: " people",
};

const EN_CCY = {
  dollars: "美元",
  dollar: "美元",
  yuan: "元",
  ounces: "盎司",
  ounce: "盎司",
  euros: "欧元",
  euro: "欧元",
  pounds: "英镑",
  pound: "英镑",
};

function zhCcy(word) {
  return word ? EN_CCY[word.toLowerCase()] || "" : "";
}

/**
 * English: thousand, million, billion, trillion.
 * Chinese: 个, 百, 千, 万, 亿, on a scale a reader would say.
 * ponytail: a number glued to the unit. A scale named only later in the sentence stays.
 */
function unitsForLang(text, lang) {
  if (!text) return text || "";
  if (lang === "en") return toEnglishUnits(text);
  return toChineseUnits(text);
}

function toEnglishUnits(text) {
  let s = text;
  const zhTail = "(美元|欧元|英镑|盎司|元|人)?";
  s = s.replace(
    new RegExp(`(${AMT})\\s+after\\s+a\\s+prior\\s+(${AMT}),\\s+in\\s+units\\s+of\\s+ten\\s+thousand(?:\\s+([A-Za-z]+))?`, "gi"),
    (_, a, b, noun) =>
      `${enCount(amount(a) * 1e4)} after a prior ${enCount(amount(b) * 1e4)}${noun ? ` ${noun}` : ""}`,
  );
  s = s.replace(new RegExp(`(${AMT})\\s*(万亿|亿|万|千)${zhTail}`, "g"), (_, n, unit, suf) => {
    const mul = unit === "万亿" ? 1e12 : unit === "亿" ? 1e8 : unit === "万" ? 1e4 : 1e3;
    return `${enCount(amount(n) * mul)}${ZH_CCY[suf] || ""}`;
  });
  const enTail = "(?:\\s+(dollars?|yuan|ounces?|euros?|pounds?))?";
  s = s.replace(
    new RegExp(`(${AMT})\\s+hundred\\s+million${enTail}`, "gi"),
    (_, n, ccy) => `${enCount(amount(n) * 1e8)}${ccy ? ` ${ccy}` : ""}`,
  );
  s = s.replace(
    new RegExp(`(${AMT})\\s+in\\s+ten\\s+thousands?${enTail}`, "gi"),
    (_, n, ccy) => `${enCount(amount(n) * 1e4)}${ccy ? ` ${ccy}` : ""}`,
  );
  s = s.replace(
    new RegExp(`(${AMT})\\s+ten\\s+thousands?(?:\\s+([A-Za-z]+))?`, "gi"),
    (_, n, noun) => `${enCount(amount(n) * 1e4)}${noun ? ` ${noun}` : ""}`,
  );
  return s;
}

function toChineseUnits(text) {
  let s = text;
  s = s.replace(new RegExp(`(${AMT})\\s*千(?!亿)`, "g"), (full, n) => {
    const x = amount(n);
    return x >= 10 ? zhCount(x * 1e3) : full;
  });
  s = s.replace(new RegExp(`(${AMT})\\s*百万(美元|元|盎司|欧元|英镑|人)?`, "g"), (_, n, suf) => {
    return zhCount(amount(n) * 1e6) + (suf || "");
  });
  const ccy = "(?:\\s+(dollars?|yuan|ounces?|euros?|pounds?))?";
  const swap = (word, mul) => {
    s = s.replace(new RegExp(`(${AMT})\\s+${word}${ccy}`, "gi"), (_, n, tail) => {
      return zhCount(amount(n) * mul) + zhCcy(tail);
    });
  };
  s = s.replace(
    new RegExp(`(${AMT})\\s+hundred\\s+million${ccy}`, "gi"),
    (_, n, tail) => zhCount(amount(n) * 1e8) + zhCcy(tail),
  );
  s = s.replace(
    new RegExp(`(${AMT})\\s+(?:in\\s+)?ten\\s+thousands?${ccy}`, "gi"),
    (_, n, tail) => zhCount(amount(n) * 1e4) + zhCcy(tail),
  );
  swap("trillions?", 1e12);
  swap("billions?", 1e9);
  swap("millions?", 1e6);
  swap("thousands?", 1e3);
  return s;
}

export function readerLine(text, lang) {
  const raw = String(text ?? "");
  const stripped = stripInternalShorthand(raw);
  if (/\bCLAIM\b|Iran-CLAIM/.test(raw) && !stripped.replace(/[\s.。;；]/g, "")) {
    return /[\u4e00-\u9fff]/.test(raw) ? EARLY_ZH : EARLY_EN;
  }
  const line = lang === "en" ? englishSourceNames(stripped) : stripped;
  return unitsForLang(line, lang === "en" ? "en" : "zh");
}
