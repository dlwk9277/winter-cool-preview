/* English -> Chinese. Static page words and the starting wording. Owner-typed words go in SITE.zh (admin.html). */
(function () {
  var builtin = {
    /* navigation and buttons */
    "Skip to content": "跳到内容", "Call us": "致电我们", "Services": "服务", "Before and after": "清洗前后",
    "Prices": "价格", "Price calculator": "价格计算", "Our work": "我们的工作", "Contact": "联系", "Book now": "立即预约",
    "Book on WhatsApp": "WhatsApp 预约", "WhatsApp us": "WhatsApp 联系我们", "WhatsApp": "WhatsApp", "Call": "致电", "Close": "关闭",
    "Menu": "菜单", "Main": "主导航", "Footer": "页脚", "How to book": "预约步骤", ".": "。",
    "Work out your price": "计算您的价格", "On this page": "本页内容",
    /* hero and guide */
    "Walk in. Feel the chill.": "一进门，透心凉。",
    "Price first. See it before you book.": "价格先看清楚，再预约。",
    "Chemical wash animation": "化学清洗动画", "Skip": "跳过",
    "Swipe up to wash it": "上滑开始清洗", "Scroll to wash it": "滚动开始清洗", "Loading…": "加载中…",
    "Dirty aircon?": "冷气脏了？", "Clean and cold": "干净又清凉",
    "Illustration of a chemical wash.": "化学清洗示意动画。",
    "Aircon servicing, chemical wash, gas top-up, repair and new installation in Singapore.": "新加坡提供冷气保养、化学清洗、加气、维修和新冷气安装。",
    "See the price": "看价格", "Work out your total": "算总价",
    /* services */
    "What we do": "我们的服务", "One team for servicing, repair and installation.": "保养、维修、安装，一个团队搞定。",
    "Aircon servicing": "冷气保养", "Chemical wash": "化学清洗", "Gas top-up": "加气", "Repair and checking": "维修和检查", "New aircon installation": "新冷气安装",
    "Cleaning and checking so your aircon stays cold and quiet.": "清洗和检查，让冷气保持够冷、安静。",
    "We wash the cooling coil with chemical.": "用化学药水清洗冷凝管。",
    "R22, R410 and R32, when the air is no longer cold.": "冷气不够冷时，加 R22、R410、R32 气体。",
    "Tell us what is wrong. Ask us for a quote.": "告诉我们哪里有问题，请询问报价。",
    "Supply and fit a new unit. Ask us for a quote.": "供应并安装新冷气。请询问报价。",
    /* taken apart */
    "Taken apart, part by part": "一件一件拆开看",
    "A real photo from our work: the four main parts of a wall aircon.": "我们工作中的真实照片：壁挂冷气的四个主要部分。",
    "Tap a name to see it.": "点名称即可查看。", "Ask which clean you need": "咨询需要哪种清洗",
    "Hi, which cleaning does my aircon need?": "你好，我的冷气需要哪一种清洗？",
    "Air outlet": "出风口", "Flaps here aim the cool air.": "导风叶在这里控制冷风方向。",
    "Fan roller": "风轮", "Spins to blow air into your room.": "转动时把风送进房间。",
    "Back casing": "后壳", "The body that holds the unit on your wall.": "固定在墙上的机身。",
    "Cooling coil": "冷凝管", "Takes the heat out of the room air.": "带走室内空气里的热量。",
    "Services and prices": "服务和价格", "Aircon services and prices": "冷气服务和价格", "Work out my price": "计算我的价格",
    "Hi, I would like a quote for checking or repair.": "你好，我想询问检查或维修的报价。",
    "Hi, I would like a quote for a new aircon installation.": "你好，我想询问安装新冷气的报价。",
    /* before and after */
    "Before and after: chemical wash": "清洗前后：化学清洗",
    "Real photos from our jobs. This is what a chemical wash looks like.": "我们工作中的真实照片。化学清洗就是这样做的。",
    "Before": "清洗前", "During": "清洗中", "After": "清洗后",
    "Cooling coil, before and after cleaning.": "冷凝管清洗前和清洗后。",
    "Aircon coil before cleaning": "清洗前的冷凝管", "Aircon coil after cleaning": "清洗后的冷凝管",
    "Take it apart": "拆开冷气", "The parts come off so they can be washed.": "把零件拆下来清洗。",
    "Fan roller, back casing and cooling coil laid out after being taken apart": "拆开后摆好的风轮、后壳和冷凝管",
    "Chemical on the coil": "冷凝管上药水", "The foam lifts the dirt out of the coil.": "泡沫把冷凝管里的污垢带出来。",
    "Rinse it clean": "冲洗干净", "We rinse the coil until the fins are clear.": "冲洗冷凝管，直到散热片干净。",
    /* price list */
    "Full price list": "完整价格表", "Prices are per visit. No contract needed.": "价格按每次上门计算。不需要签合约。",
    "Normal servicing": "普通保养", "One-time, no contract": "单次，无合约", "Daikin, Mitsubishi, Panasonic": "Daikin、Mitsubishi、Panasonic",
    "Servicing contract": "保养合约", "1 year, 4 services": "一年，保养4次", "1 year, 4 services.": "一年，保养4次。", "Ask for a quote": "询问报价",
    "Other brands and models": "其他品牌和型号", "Servicing, one-time": "保养，单次", "Takes more time per unit.": "每台需要更多时间。",
    "1.5 to 2 hours per unit": "每台约1.5至2小时",
    "Price depends on the gas type and amount": "价格视气体类型和用量而定",
    "Installation, checking, repair": "安装、检查、维修", "Contact us for a quote": "联系我们索取报价",
    "Installation, checking and repair: contact us for a quote.": "安装、检查和维修：请联系我们索取报价。",
    "Promotions": "优惠",
    /* calculator and booking */
    "Work out your price, then book": "先算价格，再预约",
    "Pick the service and the number of units. Your booking goes to us on WhatsApp.": "选择服务和冷气台数。您的预约会通过 WhatsApp 发给我们。",
    "Which service?": "选择服务", "How many units?": "多少台冷气？", "Per unit": "每台", "each": "每台", "Add a unit": "增加一台", "Remove a unit": "减少一台", "Ask us for the price for this number of units.": "这个台数的价格请向我们询问。", "Which gas?": "哪种气体？", "More": "更多", "More units": "更多台数",
    "Installation or repair": "安装或维修", "We price more units on WhatsApp.": "更多台数请在 WhatsApp 询问价格。",
    "Final price depends on how much gas your unit needs.": "最终价格视您的冷气需要多少气体而定。",
    "Tell us what you need and we reply with a price.": "告诉我们您的需要，我们会回复价格。",
    "Your details": "您的资料", "Your name": "您的姓名", "Mobile number": "手机号码",
    "Address or area": "地址或地区", "Preferred date": "希望日期", "Anything else?": "还有其他需要吗？", "(optional)": "（选填）",
    "Opens WhatsApp to": "将打开 WhatsApp 发送到", "We only use your details to reply to you.": "我们只会用您的资料回复您。",
    "Please enter your name.": "请输入您的姓名。", "Please pick today or a later date.": "请选择今天或之后的日期。", "Winter Cool job photo": "Winter Cool 工作照片", "Please enter a mobile number we can reply to.": "请输入我们可以回复的手机号码。",
    "Service": "服务", "Price on website": "网站价格",
    "Send this on WhatsApp": "用 WhatsApp 发送", "Or fill in your details and we reply with a time.": "或填写您的资料，我们会回复上门时间。", "Open in Google Maps": "在谷歌地图打开",
    /* gallery and contact */
    "Photos from Winter Cool jobs.": "Winter Cool 的工作照片。",
    "Mitsubishi Electric wall unit": "Mitsubishi Electric 壁挂冷气", "Coil after rinsing": "冲洗后的冷凝管", "Daikin wall unit": "Daikin 壁挂冷气",
    "Unit taken down, pipes ready": "冷气已拆下，管线准备好", "Parts off for washing": "拆下零件清洗", "Inner cover, washed": "清洗好的内盖",
    "Chemical foam on the coil": "冷凝管上的化学泡沫",
    "Indoor unit fully taken apart": "室内机完全拆开", "Aircon indoor unit taken apart on a floor mat: air outlet, fan roller, back casing and cooling coil": "拆开放在垫子上的冷气室内机：出风口部件、风轮、后壳和冷凝管",
    "Contact us": "联系我们", "Call the office, or message our mobile on WhatsApp.": "致电办公室，或用 WhatsApp 发信息到我们的手机。",
    "Office, for calls": "办公室电话", "Call the office": "致电办公室", "Mobile, for WhatsApp": "手机（WhatsApp）", "Message on WhatsApp": "发 WhatsApp 信息", "Address": "地址", "Areas": "服务地区", "Opening hours": "营业时间",
    "We serve all of Singapore.": "我们服务全新加坡。",
    /* photo descriptions */
    "Mitsubishi Electric wall aircon above a bedroom door": "卧室门上方的 Mitsubishi Electric 壁挂冷气", "Wall aircon blowing cool air": "吹出冷风的壁挂冷气",
    "Aircon inner cover, washed clean": "清洗干净的冷气内盖", "Aircon coil covered in chemical foam": "喷上化学泡沫的冷凝管",
    "Indoor unit taken down, bracket and pipes on the wall": "拆下室内机后，墙上的支架和管线", "Daikin wall aircon": "Daikin 壁挂冷气",
    /* chemical wash animation */
    "How a chemical wash works": "化学清洗怎么做",
    "The unit comes apart, gets washed and dried, then goes back together.": "冷气拆开、清洗、吹干，再装回去。",
    "Illustration only.": "仅为示意动画。",
    "Book a chemical wash": "预约化学清洗",
    "Hi, I'd like to book a chemical wash.": "你好，我想预约化学清洗。",
    "Before the wash": "清洗前",
    "Dust and grime build up on the covers, filters, coil and fan.": "外壳、滤网、冷凝管和风扇会积灰积垢。",
    "Taken apart": "拆开",
    "The covers, filters, drain tray and inner parts come off.": "外壳、滤网、水盘和内部零件逐一拆下。",
    "Washed": "清洗",
    "Chemical foam goes on, then water rinses the dirt away.": "喷上化学泡沫，再用水把污垢冲掉。",
    "Dried": "吹干",
    "The washed parts are dried before they go back.": "洗好的零件吹干后才装回去。",
    "Put back": "装回",
    "Each part goes back on, in order.": "零件按顺序装回去。",
    "Clean again": "干净清爽",
    "Back together, clean and fresh.": "装好了，干净清爽。",
    "Scroll": "往下滑",
    "Steps": "步骤",
    "Skip to the photos": "跳到照片",
    "Skip to prices": "跳到价格",
    "Illustration of a wall aircon being taken apart, washed, dried and put back together": "壁挂冷气拆开、清洗、吹干、装回的示意动画",
    /* how to pay */
    "How to pay": "如何付款", "Pay by PayNow or your banking app. Choose any one way.": "可用 PayNow 或银行应用付款，任选一种方式。",
    "Scan to pay": "扫码付款", "Open your banking app and scan this SGQR code.": "打开银行应用，扫描此 SGQR 二维码。",
    "SGQR code for Winter Cool Air-Con Service": "Winter Cool Air-Con Service 的 SGQR 二维码",
    "PayNow to company UEN": "PayNow 公司 UEN 付款", "PayNow to mobile number": "PayNow 手机号码付款", "Copy": "复制", "Copied": "已复制",
    "Please add a payment reference": "付款时请填写参考编号",
    "Type your invoice number. No invoice number? Use your mobile number or your home unit number. It helps us match your payment quickly.": "请填写发票号码。没有发票号码？请填写您的手机号码或住家单位号码。这样我们能很快对上您的付款。",
    "Save QR": "保存二维码", "Your payment reference": "您的付款参考编号",
    "Pick what you will type as the reference. It helps us match your payment.": "请选择您将填写的参考编号，方便我们对上您的付款。",
    "Invoice number": "发票号码", "Home unit number": "住家单位号码",
    "(required, goes into your WhatsApp message)": "（必填，会写进您的 WhatsApp 信息）",
    "Please type your payment reference first.": "请先填写付款参考编号。",
    "I will send my payment screenshot in the WhatsApp chat": "我会在 WhatsApp 聊天中发送付款截图",
    "I will add a payment reference": "我会填写付款参考编号", "Please tick both boxes first, then send.": "请先勾选两个方框，再发送。", "Send payment proof on WhatsApp": "用 WhatsApp 发送付款证明",
    "Hi, I have paid by PayNow.": "你好，我已用 PayNow 付款。", "Reference": "参考编号", "My payment screenshot is below.": "我的付款截图在下面。",
    /* WhatsApp messages */
    "Hi, I'd like to book an aircon service.": "你好，我想预约冷气服务。",
    "Hi, I would like a quote for a 1-year servicing contract.": "你好，我想询问一年保养合约的报价。",
    "Hi, I would like a quote for installation, checking or repair.": "你好，我想询问安装、检查或维修的报价。"
  };
  var zh = {};
  var lang = "en";
  var param = (/[?&]lang=(en|zh)\b/.exec(location.search) || [])[1]; /* link straight to a language: ?lang=zh */
  var saved = null;
  try { saved = localStorage.getItem("wc-lang"); } catch (e) {}
  lang = param || (saved === "zh" || saved === "en" ? saved : (/^zh/i.test(navigator.language) ? "zh" : "en"));
  if (param) { try { localStorage.setItem("wc-lang", param); } catch (e) {} } /* the other page opens in the same language */
  function t(s) { if (lang !== "zh" || s == null) return s; var k = String(s).trim(); return (zh[k] || builtin[k] || s); }
  window.I18N = {
    builtin: builtin,
    t: t,
    get lang() { return lang; },
    setZh: function (m) { zh = m || {}; },
    set: function (l) {
      lang = l;
      try { localStorage.setItem("wc-lang", l); } catch (e) {}
      if (param) { try { history.replaceState(null, "", location.href.replace(/([?&]lang=)(en|zh)/, "$1" + l)); param = l; } catch (e) {} }
    }
  };
})();
