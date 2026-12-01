// 妙吉祥 冷凍宅配訂單：收單後寄給店家，並寄副本給客戶
// 部署方式：script.google.com 新增專案 → 貼上本檔 → 部署 → 新增部署作業 → 網頁應用程式
//   執行身分：我　／　誰可以存取：所有人 → 授權 → 複製「網頁應用程式網址」貼到 order.html 的 ENDPOINT

var OWNER = 'utianfoodco.mkt@gmail.com';   // 客人副本信的回覆信箱
var MAXQ = 10;   // 每項商品最多可訂購數量（需與 order.html 的 MAXQ 一致）
var NOTIFY = 'utianfoodco.mkt@gmail.com,auspicious798@gmail.com';   // 訂單通知收件人（多個用逗號分隔）

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    var em = String(d.email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) || !d.items || !d.items.length || d.items.length > 60) {
      throw new Error('invalid');
    }
    var total = 0, count = 0, lines = [];
    d.items.forEach(function (i) {
      var price = Number(i[3]), qty = Number(i[4]);
      if (!(qty >= 1 && qty <= MAXQ) || !(price > 0)) throw new Error('invalid');
      total += price * qty;
      count += qty;
      lines.push('．' + String(i[0]).slice(0, 30) + (i[1] ? '（' + String(i[1]).slice(0, 30) + '）' : '') +
        ' $' + price + '/' + String(i[2]).slice(0, 5) + ' × ' + qty + ' ＝ $' + (price * qty));
    });
    var cut = function (s, n) { return String(s || '').slice(0, n); };
    var text = [
      '【妙吉祥 冷凍宅配訂單】', '',
      '客戶姓名：' + cut(d.name, 50),
      '聯絡電話：' + cut(d.tel, 30),
      '電子信箱：' + em,
      '送貨地址：' + cut(d.addr, 120),
      '希望到貨日：' + cut(d.date, 12) + '（非實際到貨日，以店家確認為準）',
      '到貨時段：' + cut(d.slot, 20),
      '備註：' + (cut(d.note, 300) || '無'), '',
      '訂購品項：'
    ].concat(lines, ['', '共 ' + count + ' 件，總金額 $' + total + '（不含運費）']).join('\n');

    // 1) 寄給店家（回覆此信會直接回給客戶）
    MailApp.sendEmail({
      to: NOTIFY,
      subject: '【冷凍宅配訂單】' + cut(d.name, 50) + ' ' + cut(d.tel, 30),
      body: text, replyTo: em, name: '妙吉祥訂購系統'
    });
    // 2) 寄副本給客戶留底
    MailApp.sendEmail({
      to: em,
      subject: '【妙吉祥】已收到您的冷凍宅配訂單',
      body: '您好，我們已收到以下訂單。店家確認後會與您聯絡，回覆實際到貨日與匯款資訊。\n\n' + text +
        '\n\n洽詢電話：07-7803211',
      replyTo: OWNER, name: '妙吉祥'
    });
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false });
  }
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
