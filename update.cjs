// <stdin>
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");

// app/initial-news.json
var initial_news_default = ["102525", "102524", "102518", "102523", "102522", "102521", "102520", "102519", "102517", "102516", "102514", "102513", "102502", "102512", "102511", "102510", "102509", "102508", "102506", "102504", "102505", "102507", "102503", "102501", "102500", "102499", "102498", "102496", "102495", "102480", "102497", "102494", "102493", "102492", "102491", "102490", "102489", "102488", "102487", "102486", "102479", "102485", "102484", "102483", "102482", "102481", "102478", "102477", "102476", "102475", "102474", "102468", "102473", "102472", "102471", "102469", "102470", "102467", "102466", "102465", "102464", "102463", "102462", "102460", "102459", "102458", "102461", "102445", "102457", "102451", "102456", "102455", "102453", "102454", "102452", "102450", "102449", "102448", "102446", "102447", "102442", "102443", "102444", "102440", "102441", "102439", "102438", "102437", "102436", "102435", "102434", "102433", "102432", "102431", "102430", "102429", "102428", "102423", "102426", "102425", "102424", "102422", "102413", "102421", "102420", "102417", "102418", "102419", "102412", "102416", "102415", "102411", "102410", "102409", "102414", "102408", "102406", "102407", "102405", "102404", "102403", "102402", "102401", "102399", "102400", "102398", "102397", "102395", "102396", "102394", "102393", "102392", "102391", "102390", "102388", "102389", "102387", "102386", "102385", "102384", "102383", "102381", "102382", "102373", "102380", "102378", "102379", "102377", "102376", "102375", "102374", "102372", "102371", "102370", "102369", "102368", "102367", "102366", "102365", "102364", "102363", "102361", "102346", "102362", "102359", "102360", "102354", "102355", "102358", "102357", "102356", "102353", "102351", "102352", "102350", "102349", "102348", "102347", "102345", "102344", "102342", "102341", "102343", "102338", "102339", "102336", "102337", "102335", "102334", "102333", "102329", "102326", "102328", "102331", "102327", "102309", "102332", "102330", "102324", "102325"];

// app/data.ts
var reviewed = new Set(initial_news_default);
var six = "\u611B\u5B95\u5FC3\u97FF\u3001\u5927\u8D8A\u3072\u306A\u306E\u3001\u5C0F\u6D25\u73B2\u5948\u3001\u6D77\u9089\u6731\u8389\u3001\u5DDD\u7AEF\u6643\u83DC\u3001\u9234\u6728\u4F51\u637A\u3001\u702C\u6238\u53E3\u5FC3\u6708\u3001\u9577\u5D8B\u51DB\u685C\u3001\u5897\u7530\u4E09\u8389\u97F3\u3001\u68EE\u5E73\u9E97\u5FC3\u3001\u77E2\u7530\u840C\u83EF";
var base = "https://www.nogizaka46.com/s/n46/";
var url = (n) => base + "news/detail/" + n;
var pad = (n) => String(n).padStart(2, "0");
function source(key2) {
  if (key2 === "news") return base + "api/list/news";
  if (!/^20\d\d(0[1-9]|1[012])$/.test(key2)) throw Error("month");
  return base + "api/list/schedule?dy=" + key2;
}
function plain(s) {
  return String(s || "").replace(/<br\s*\/?>|<\/p>/gi, "\n").replace(/<[^>]*>/g, " ").replace(/&(?:amp|nbsp|quot|#39|ldquo|rdquo|lt|gt);/g, (m) => ({ "&amp;": "&", "&nbsp;": " ", "&quot;": '"', "&#39;": "'", "&ldquo;": "\u201C", "&rdquo;": "\u201D", "&gt;": ">", "&lt;": "<" })[m] || " ").replace(/[ \t　]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
}
function category(cat, t) {
  if (/ミート.{0,2}グリート|握手会|サイン会|トーク会/.test(t) || cat.startsWith("meet")) return "meet";
  if (cat === "live" && /脱出ゲーム|ファンフェスタ/.test(t)) return "other";
  if (cat === "live" && /工事延長中/.test(t)) return "web";
  return { live: "live", tv: "tv", birthday: "birthday", book: "book", musical: "stage", radio: "radio", web: "web", movie: "tv", streaming: "web", mobile: "web", photo_book: "book", release: "book", goods: "other", event: "other" }[cat] || "other";
}
var clock = (s = "") => {
  const m = s.normalize("NFKC").match(/^(\d{1,2}):([0-5]\d)/);
  return m ? pad(+m[1]) + ":" + m[2] : "";
};
function parse(key2, rows) {
  if (!Array.isArray(rows) || !rows.length && key2 === "news") throw Error("no data");
  const events = [], news = [];
  for (const r of rows) {
    if (!/^\d+$/.test(r.code) || !r.title || !r.date) continue;
    const t = plain(r.title), d = r.date.slice(0, 10).replaceAll("/", "-"), c = category(r.cate || "", t);
    if (!/^20\d\d-\d\d-\d\d$/.test(d)) continue;
    if (key2 === "news") {
      news.push({ id: r.code, d, c, t, s: r.date.slice(11, 16), url: url(r.code) });
      if (!reviewed.has(r.code) && d >= "2026-12-19" && !/欠席|延期|中止|当落|完売|変更|グッズ|受付終了|ご注意/.test(t)) {
        const body2 = plain(r.text).normalize("NFKC");
        const lines2 = [t.normalize("NFKC"), ...body2.split("\n")], seen2 = /* @__PURE__ */ new Set();
        let inDates = false;
        for (const line of lines2) {
          if (/【日程】|開催日一覧/.test(line)) inDates = true;
          else if (/受付|申込|応募|時間】|販売|締切|先行|結果|入金|当選|欠席|中止|配布|配送|保障/.test(line)) {
            inDates = false;
            continue;
          }
          if (!inDates && !/開催日|日時|開演|生配信|出演日|放送日|発売日|公演日/.test(line) && !(line === lines2[0] && /開催|出演|発売|放送|公開/.test(line))) continue;
          const dates = [...line.matchAll(/(20\d\d)年(\d{1,2})月(\d{1,2})日/g)];
          if (dates.length !== 1 || /[~〜～]\s*(?:\d+月)?\d+日/.test(line)) continue;
          const [, y, m, b] = dates[0], day2 = y + "-" + pad(+m) + "-" + pad(+b);
          if (day2 < d || seen2.has(day2) || Number.isNaN(Date.parse(day2)) || new Date(day2).toISOString().slice(0, 10) !== day2) continue;
          const s2 = clock(line.match(/(?:開演|生配信|放送開始|イベント開始)\s*[:/ ]*\s*(\d{1,2}:\d{2})/)?.[1]);
          if (s2 || !events.some((i) => i.id === "a" + r.code + day2)) {
            if (s2) seen2.add(day2);
            const id = "a" + r.code + day2, i = events.findIndex((e) => e.id === id);
            const row = { id, d: day2, t, c, url: url(r.code), s: s2, guess: true, info: line.slice(0, 240) };
            if (i >= 0) events[i] = row;
            else events.push(row);
          }
        }
      }
      continue;
    }
    if (d.slice(0, 7).replace("-", "") !== key2) continue;
    const body = plain(r.text).normalize("NFKC"), [, month2, day] = d.split("-").map(Number);
    const lines = body.split("\n"), same = lines.find((l) => l.includes(month2 + "\u6708" + day + "\u65E5") && /開演|配信/.test(l));
    const part = same || (lines.filter((l) => l.includes("\u958B\u6F14")).length < 2 ? body : "");
    let s = clock(r.start_time) || clock(part.match(/開演\s*[: ]*\s*(\d{1,2}:\d{2})/)?.[1]);
    if (!s && c === "web") s = clock(part.match(/生配信[^\n]{0,28}?(\d{1,2}:\d{2})/)?.[1]) || clock((part.match(/(\d{1,2})時公開/)?.[1] || "") + ":00");
    const open = clock(part.match(/開場\s*[: ]*\s*(\d{1,2}:\d{2})/)?.[1]), v = body.match(/会場[: ]+([^\n]+)/)?.[1]?.slice(0, 90);
    const artist = r.link?.match(/\/artist\/(\d+)/)?.[1];
    const item = { id: "m" + r.code + "-" + d + "-" + s, d, c, t, s, e: clock(r.end_time), open, v, url: base + (artist ? "artist/" + artist : "media/detail/" + r.code) };
    const rawArtists = r.arti_code;
    if (Array.isArray(rawArtists)) item.artists = [...new Set(rawArtists.flat().map(String).filter((x) => /^\d+$/.test(x)))];
    if (c === "live" && t.includes("\u30B9\u30BF\u30FC\u8A95\u751F\uFF01") && d.startsWith("2027-01")) {
      const enc = t.includes("\u30A2\u30F3\u30B3\u30FC\u30EB");
      item.ref = url(enc ? 102483 : 102396);
      item.info = enc ? "\u56DB\u3001\u4E94\u671F\u751F\uFF1A\u9060\u85E4\u3055\u304F\u3089\u3001\u91D1\u5DDD\u7D17\u8036\u3001\u67F4\u7530\u67DA\u83DC\u3001\u7530\u6751\u771F\u4F51\u3001\u6797\u7460\u5948\u3001\u5F13\u6728\u5948\u65BC\u3001\u5C0F\u5DDD\u5F69\u3001\u5965\u7530\u3044\u308D\u306F\u3001\u83C5\u539F\u54B2\u6708\u3001\u51A8\u91CC\u5948\u592E\u3001\u4E2D\u897F\u30A2\u30EB\u30CE\u3002\u516D\u671F\u751F\u4E5F\u5C06\u53C2\u52A0\u90E8\u5206\u6F14\u51FA\u3002" : "\u516D\u671F\u751F\u5168\u5458\u51FA\u6F14\n" + six;
    }
    if (/FOUR MINUTES/.test(t) && c === "stage" && d < "2027-01-12") {
      item.v = d.startsWith("2027") ? "\u5927\u962A \xB7 \u6885\u7530\u82B8\u8853\u5287\u5834 \u30B7\u30A2\u30BF\u30FC\u30FB\u30C9\u30E9\u30DE\u30B7\u30C6\u30A3" : "\u4E1C\u4EAC \xB7 \u6771\u4EAC\u82B8\u8853\u5287\u5834 \u30B7\u30A2\u30BF\u30FC\u30A6\u30A8\u30B9\u30C8";
      item.ref = url(102168);
    }
    if (/JUMP/.test(t) && c === "stage" && d < "2027-02-08") {
      item.v = "THEATER MILANO-Za \xB7 \u4E1C\u4EAC";
      item.ref = url(102369);
    }
    if (d === "2027-03-07" && /RUNWAY/.test(t)) Object.assign(item, { s: s || "12:00", open: open || "11:00", e: item.e || "16:00", v: "\u56FD\u7ACB\u4EE3\u3005\u6728\u7AF6\u6280\u5834 \u7B2C\u4E00\u4F53\u80B2\u9928", info: "\u6D3B\u52A8\u9884\u8BA1\u4E8E 16:00\uFF08\u65E5\u672C\u65F6\u95F4\uFF09\u7ED3\u675F\u3002\u7EC4\u5408\u51FA\u573A\u65F6\u523B\u8BF7\u67E5\u770B\u4E3B\u529E\u65B9\u5B89\u6392\u3002", ref: url(102498) });
    if (d === "2027-04-03" && /CENTRAL/.test(t)) Object.assign(item, { s: s || "12:30", open: open || "11:00", v: "\u6A2A\u6EE8\u6E2F\u672A\u6765", info: "\u8FD9\u662F\u97F3\u4E50\u8282\u5F00\u6F14\u65F6\u95F4\u3002\u5404\u4F1A\u573A\u65F6\u95F4\u4E0D\u540C\uFF0C\u4E43\u6728\u574246 \u4EC5\u5728 4 \u6708 3 \u65E5\u51FA\u6F14\u3002", ref: url(102500) });
    events.push(item);
  }
  if (rows.length && !events.length && !news.length) throw Error("invalid feed");
  return { at: Date.now(), events, news };
}

// app/fan.ts
var shop = "https://www.nogizaka46shop.com";
var official = [["\u4E43\u6728\u604B", "https://nogikoi.jp/"], ["\u4E43\u6728Fes", "https://nogifes.jp/"], ["OFFICIAL WEB SHOP", shop + "/information"]];

// app/api/collect.ts
var channels = { koi: "UCekZSp8FYtUPO4RzD3nLBsQ", fes: "UC7bncU8cVYcvrqZYX78Yjmg" };
var clean = (s) => plain(s.replace(/&nbsp;/gi, " ")).normalize("NFKC").replace(/\s+/g, " ").trim();
var unique = (a) => Array.from(new Map(a.map((x) => [x.id, x])).values());
var date = (ref, m, b, y) => {
  const year = y ? +y : +ref.slice(0, 4) + (+m - +ref.slice(5, 7) < -6 ? 1 : +m - +ref.slice(5, 7) > 6 ? -1 : 0);
  const d = year + "-" + pad(+m) + "-" + pad(+b);
  return Number.isFinite(Date.parse(d)) && new Date(d).toISOString().startsWith(d) ? d : "";
};
var clock2 = (h, m = "00") => h && +h < 24 && +m < 60 ? pad(+h) + ":" + pad(+m) : "";
var pair = (a, b) => {
  a.pair = b.id;
  b.pair = a.id;
  return [a, b];
};
function period(id, c, t, link, d, s, end, e, extra = {}) {
  if (!d || !s || !end || !e || d + s >= end + e) return [];
  return pair(
    { id: id + "-a", d, s, c, t, url: link, phase: c === "sale" ? "\u5F00\u552E" : "\u5F00\u59CB", ...extra },
    { id: id + "-b", d: end, s: e, c: c === "sale" ? "close" : c, t, url: link, phase: "\u622A\u6B62", ...extra }
  );
}
function videoFeed(c, xml, events, news) {
  if (!xml.includes("<yt:channelId>" + channels[c] + "</yt:channelId>") || !xml.includes("<entry>")) throw Error("video");
  const seen2 = /* @__PURE__ */ new Set();
  for (const entry of xml.split("<entry>").slice(1)) {
    const tag = (k) => entry.split("<" + k + ">")[1]?.split("</" + k + ">")[0] || "";
    const code = tag("yt:videoId"), at = Date.parse(tag("published"));
    if (!/^[\w-]{11}$/.test(code) || !at) continue;
    const pub = new Date(at + 324e5).toISOString(), d = pub.slice(0, 10);
    const link = "https://www.youtube.com/watch?v=" + code;
    const description = tag("media:description").normalize("NFKC");
    const title = clean(tag("title"));
    let heading = "", name = "";
    for (const raw of description.split("\n")) {
      const line = clean(raw);
      if (/^[■◆]/.test(line)) {
        heading = line.slice(1).replace(/^アプリ内イベント/, "").trim().slice(0, 85);
        continue;
      }
      if (!/開催期間|実施期間|販売期間|第\d+弾/.test(line)) continue;
      const m = line.replace(/\s/g, "").match(/(?:(20\d\d)[年/])?(\d{1,2})[月/](\d{1,2})日?(?:\(.\))?(\d{1,2}):(\d\d)[~〜～\-](?:(20\d\d)[年/])?(\d{1,2})[月/](\d{1,2})日?(?:\(.\))?(\d{1,2}):(\d\d)/);
      if (!m) continue;
      const from = date(d, m[2], m[3], m[1]), to = date(d, m[7], m[8], m[6]), s = clock2(m[4], m[5]), e = clock2(m[9], m[10]);
      const t = heading || title.slice(0, 65), key2 = [c, t, from, s].join("-");
      if (seen2.has(key2)) {
        if (/第\d+弾/.test(line)) {
          for (const row of events) if (row.id === key2 + "-a" || row.id === key2 + "-b") {
            row.t = t + line.match(/第\d+弾/)[0];
            row.url = link;
          }
        }
        continue;
      }
      const draw = /ガチャ/.test(t);
      const rows = period(key2, c, t + (line.match(/第\d+弾/)?.[0] || ""), link, from, s, to, e, { draw });
      if (rows.length) {
        events.push(...rows);
        seen2.add(key2);
        if (!name) name = t;
      }
    }
    if (/バースデーガチャ告知/.test(title)) {
      const m = description.match(/(\d{1,2})[月/](\d{1,2})日?\(?.\)?は.{1,20}誕生日/);
      if (m) {
        const day = date(d, m[1], m[2]);
        if (day) events.push({ id: c + code, d: day, s: "", c, t: title.replace("\u3010\u30D0\u30FC\u30B9\u30C7\u30FC\u30AC\u30C1\u30E3\u544A\u77E5\u3011", ""), url: link, phase: "\u751F\u65E5\u5361\u6C60", draw: true });
      }
    }
    if (name || c === "fes") news.push({ id: "yt" + code, d, s: pub.slice(11, 16), c, t: name || title.slice(0, 95), url: link });
  }
}
function groupFeed(raw, events, news) {
  const rows = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)).data;
  if (!Array.isArray(rows) || !rows.length) throw Error("news");
  for (const r of rows) {
    const t = clean(r.title), code = String(r.code), d = r.date.slice(0, 10).replaceAll("/", "-");
    const c = /乃木フェス|乃木坂46リズムフェスティバル/.test(t) ? "fes" : /乃木恋/.test(t) ? "koi" : /グッズ|物販|会場販売/.test(t) ? "venue" : "";
    if (!c || !/^\d+$/.test(code)) continue;
    const link = url(code), body = clean(r.text);
    news.push({ id: "n" + code, d, s: r.date.slice(11, 16), c, t, url: link });
    if (/中止|延期|取消|完売/.test(t)) continue;
    if (c === "venue") {
      const section = body.split(/【販売時間】|■販売時間/)[1];
      if (!section) continue;
      const opening = body.slice(0, 340).replace(/\s/g, "").split("\u4FEE\u6B63\u3044\u305F\u3057\u307E\u3057\u305F").pop() || "";
      const set = Array.from(opening.matchAll(/(?:(20\d{2})年)?(\d{1,2})月(\d{1,2})日(?:\(.\))?((?:[・、,](?:\d{1,2}月)?\d{1,2}日?\(.\))*)/g)).at(-1);
      const hours = section.trim().match(/^[※\s各日共通:]*([0-2]?\d):(\d\d)\s*[〜~～]\s*(?:(\d{1,2}):(\d\d)|(終演後[^。(]{0,32}))/);
      if (!set || !hours) continue;
      const ds = [date(d, set[2], set[3], set[1]), ...Array.from(set[4].matchAll(/(?:([0-9]+)月)?(\d+)日?\(.\)/g), (m) => date(d, m[1] || set[2], m[2]))];
      const v = body.match(/場所:\s*([^■※]{1,80})/)?.[1].trim() || t.split("\uFF20")[1];
      for (const day of new Set(ds)) if (day && day >= d && clock2(hours[1], hours[2])) events.push({ id: "venue" + code + day, d: day, s: clock2(hours[1], hours[2]), e: clock2(hours[3], hours[4]), c, v, t: t.replace(/^【.*?】/, "").split(/[@＠]/)[0], url: link, phase: "\u4F1A\u573A\u8D29\u5356", info: hours[5] || "" });
    } else {
      const compact = body.replace(/\s/g, "");
      for (const match of compact.matchAll(/(?:(20\d\d)年)?(\d{1,2})月(\d{1,2})日(?:\(.\))?(?:(\d{1,2})(?::(\d\d)|時(?:(\d{1,2})分)?))?(から|より|まで)([^。!！\n]{1,94})/g)) {
        const [, year, m, b, h, mm, min, word, rest] = match;
        const day = date(d, m, b, year), s = clock2(h, mm || min || "00");
        if (!day || !/ガチャ|イベント|EVENT|キャンペーン/.test(rest) || /応募|配送|申込|当選/.test(rest)) continue;
        const draw = rest.includes("\u30AC\u30C1\u30E3"), phase = word === "\u307E\u3067" ? "\u622A\u6B62" : "\u5F00\u59CB";
        const title = rest.match(/(\d+周年(?:記念|メモリアル)?(?:イベント|ガチャ)(?:第\d+弾)?)/)?.[1] || (draw ? rest.match(/(\d+)周年を記念したガチャ第(\d+)弾/)?.[0] || t : t);
        const id = "ng" + code + day + phase + (draw ? "g" : "e");
        if (!events.some((i) => i.id === id)) events.push({ id, d: day, c, s, t: title, url: link, phase, draw });
      }
    }
  }
}
var path = (s) => shop + s;
async function storeFeed(get2, events, news, failed) {
  const html2 = await get2(path("/information"));
  const articles = [...html2.matchAll(/(20\d\d\.\d\d\.\d\d)\s*<\/p>\s*<\/div>\s*<p[^>]*>\s*<a href="(\/information\/(\d+))">([^<]+)<\/a>/g)];
  if (!articles.length) throw Error("shop");
  let pages = 0, groups = 0;
  const tasks = [];
  for (const [, stamp, slug, code, name] of articles) {
    if (!/新商品|販売開始|再販/.test(name)) continue;
    const d = stamp.replaceAll(".", "-"), link = path(slug);
    news.push({ id: "shop" + code, d, s: "", c: "sale", t: clean(name), url: link });
    if (pages++ >= 7) continue;
    tasks.push(async () => {
      try {
        const body = (await get2(link)).split('class="newsCont"')[1]?.split("NEWS\u4E00\u89A7")[0] || "";
        const at = clean(body).replace(/\s/g, "").match(/(20\d\d)\/(\d+)\/(\d+)(?:\(.\))?(\d+):(\d\d)(?:より|から)販売/);
        const links = [...body.matchAll(/<a[^>]+href="(?:https:\/\/www\.nogizaka46shop\.com)?(\/(?:category|product)\/\d+)"[^>]*>([\s\S]{1,400}?)<\/a>/g)];
        if (!links.length || !at) return;
        for (const [, category2, label] of links) {
          if (groups++ >= 10) break;
          const t = clean(label).replace(/^▼\s*/, "").slice(0, 120), day = date(d, at[2], at[3], at[1]), s = clock2(at[4], at[5]);
          if (!day || !s || !t) continue;
          const id = "shop" + code + "-" + category2.split("/").pop();
          const start = { id: id + "-a", d: day, s, c: "sale", phase: "\u5F00\u552E", t, url: link, ref: path(category2) };
          try {
            const product = category2.startsWith("/product/") ? category2 : (await get2(path(category2))).match(/href="(\/product\/\d+)"/)?.[1];
            if (!product) {
              events.push(start);
              continue;
            }
            const page = await get2(path(product));
            const times = page.split("\u3010\u8CA9\u58F2\u53D7\u4ED8\u671F\u9593\u3011")[1]?.slice(0, 280);
            const window = times && clean(times).replace(/\s/g, "").match(/(20\d\d)\/(\d+)\/(\d+)\(.\)(\d+):(\d\d)[〜~～](20\d\d)\/(\d+)\/(\d+)\(.\)(\d+):(\d\d)/);
            const sku = clean(page.match(/<h1 class="LTxt[^"]*">([^<]+)<\/h1>/)?.[1] || "");
            if (window && date(d, window[2], window[3], window[1]) === day && clock2(window[4], window[5]) === s && sku) {
              const rows = period(id, "sale", t, link, day, s, date(d, window[7], window[8], window[6]), clock2(window[9], window[10]), { ref: path(category2), product: path(product), sku });
              if (rows.length) {
                events.push(...rows);
                continue;
              }
            }
          } catch {
            failed.push("shop");
          }
          events.push(start);
        }
      } catch {
        failed.push("shop");
      }
    });
  }
  async function run() {
    while (tasks.length) await tasks.shift()();
  }
  await Promise.all([run(), run(), run()]);
}
async function collect(get2, prev) {
  const errors = {};
  const events = [], news = [], failed = [], times = { ...prev?.times };
  async function run(key2, work) {
    try {
      await work();
      if (!failed.includes(key2)) times[key2] = Date.now();
    } catch (e) {
      failed.push(key2);
      const m = e instanceof Error ? e.message : "";
      errors[key2] = /^(HTTP [0-9]{3}|shop|news|video|time)$/.test(m) ? m : e instanceof Error ? e.name : "unavailable";
    }
  }
  await Promise.all([
    run("official", async () => groupFeed(await get2(source("news")), events, news)),
    run("shop", () => storeFeed(get2, events, news, failed)),
    ...["koi", "fes"].map((c) => run(c, async () => videoFeed(c, await get2("https://www.youtube.com/feeds/videos.xml?channel_id=" + channels[c]), events, news)))
  ]);
  const before = prev?.events || [], archive = prev?.news || [];
  const floor = (/* @__PURE__ */ new Date()).getUTCFullYear() - 1 + "-01-01";
  const changed = new Set(events.filter((x) => x.c === "venue" || x.c === "fes" && x.id.startsWith("ng")).map((x) => x.url));
  const keep = before.filter((i) => !changed.has(i.url));
  const last = unique([...keep, ...events.map((i) => i.c === "sale" && !i.pair ? before.find((x) => x.id === i.id && x.pair) || i : i)]).filter((i) => i.d >= floor);
  const articles = unique([...archive, ...news]).sort((a, b) => (b.d + b.s).localeCompare(a.d + a.s)).slice(0, 220);
  return { rev: 2, errors, events: last, news: articles, failed: [...new Set(failed)], at: Date.now(), times };
}

// <stdin>
var file = (0, import_node_path.join)(__dirname, "index.html");
var html = (0, import_node_fs.readFileSync)(file, "utf8");
var slot = /<script id="public-calendar" type="application\/json">([\s\S]*?)<\/script>/;
var state = JSON.parse(html.match(slot)[1]);
var db = state.db;
function validate(page) {
  const body = JSON.parse(page.match(slot)[1]);
  if (!body.db?.news?.news?.length || !Array.isArray(body.fan?.events) || !Array.isArray(body.fan?.news))
    throw Error("Missing calendar data");
  const months = Object.keys(body.db).filter(k => /^20[0-9]{4}$/.test(k));
  if (!months.length || !months.some(k => body.db[k].events?.length)) throw Error("Missing monthly data");
  for (const key of [...months, "news"]) {
    const block = body.db[key];
    if (!Number.isFinite(block.at) || !Array.isArray(block.events) || !Array.isArray(block.news)) throw Error("Bad feed " + key);
  }
  const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  if (scripts.length !== 1 || !page.includes('id="calendar"') || !page.includes('</html>')) throw Error("Incomplete site");
  new (require("node:vm").Script)(scripts[0][1]);
  console.log("Verified " + months.length + " months, " + body.db.news.news.length + " news entries, " + body.fan.events.length + " fan entries.");
}
if (process.argv[2] === "--check") {
  validate(html);
  process.exit(0);
}
if (process.argv.length > 2) throw Error("Use node update.cjs [--check]");
var month = new Date(Date.now() + 324e5);
var key = (offset) => new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + offset, 1)).toISOString().slice(0, 7).replace("-", "");
var keys = ["news", ...Array.from({length: 13}, (_, i) => key(i))];
var seen = /* @__PURE__ */ new Map();
function get(address) {
  if (!seen.has(address)) seen.set(address, (async () => {
    for (let n = 0; n < 2; n++) {
      try {
        const r = await fetch(address, { signal: AbortSignal.timeout(24e3), redirect: "error" });
        if (!r.ok) throw Error("HTTP " + r.status);
        return await r.text();
      } catch (err) {
        if (n || /^HTTP 4/.test(err.message)) throw err;
        await new Promise((done) => setTimeout(done, 1500));
      }
    }
    throw Error("time");
  })());
  return seen.get(address);
}
async function update() {
  const tasks = keys.slice(), errors = [], updated = [];
  async function next() {
    while (tasks.length) {
      const k = tasks.shift();
      try {
        const raw = await get(source(k));
        if (!/^\s*res\s*\(/.test(raw)) throw Error("format");
        const rows = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)).data;
        const v = parse(k, rows);
        if (!rows.length && k !== "news" && k > key(1) && !db[k]?.events?.length) continue;
        if (!rows.length || rows.length !== (k === "news" ? v.news : v.events).length) throw Error("format");
        if (k === "news") {
          const ids = new Set(v.news.map((n) => n.id));
          const keep = db.news.events.filter((i) => !ids.has(i.url.split("/").pop()));
          v.events = [...new Map([...v.events, ...keep].map((i) => [i.id, i])).values()];
        }
        db[k] = v;
        updated.push(k);
      } catch (e) {
        errors.push(k);
        console.error("Kept previous data for", k, e.message);
      }
    }
  }
  const [fan] = await Promise.all([collect(get, state.fan), next(), next()]);
  if (!updated.length && fan.failed.length === 4) throw Error("All sources unavailable. Existing calendar unchanged.");
  if (fan.failed.length === 4) {
    fan.at = state.fan.at;
    fan.news = state.fan.news;
    fan.events = state.fan.events;
  }
  const json = JSON.stringify({ db, fan, failedMonths: errors }).replaceAll("<", "\\u003c");
  const result = html.replace(slot, () => '<script id="public-calendar" type="application/json">' + json + "</script>");
  validate(result);
  (0, import_node_fs.writeFileSync)(file + ".tmp", result);
  (0, import_node_fs.renameSync)(file + ".tmp", file);
  console.log((/* @__PURE__ */ new Date()).toISOString(), updated.length, "of", keys.length, "feeds with data,", fan.events.length, "game and shop entries. Unavailable:", [...errors, ...fan.failed]);
  if (errors.length || fan.failed.length) process.exitCode = 2;
}
update().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
