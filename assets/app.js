/* ====== ตั้งค่า ====== */
// คีย์ชนิด Publishable วางไว้ในหน้าเว็บได้ ความปลอดภัยคุมด้วย RLS ใน Supabase
// ห้ามนำคีย์ชนิด Secret / service_role มาใส่ในไฟล์นี้เด็ดขาด
const SUPABASE_URL = "https://evjpbqswibfixnnmrtes.supabase.co";
const SUPABASE_KEY = "sb_publishable_pBoePUuHjZ5-MYFmPefhVw_JYjjoHtw";
const IMG_DIR = "images/";
/* ===================== */

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const baht = n => Number(n).toLocaleString("th-TH") + " บาท";

function sb(path, opts = {}) {
  return fetch(SUPABASE_URL + "/rest/v1/" + path, {
    ...opts,
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json", ...(opts.headers || {}) }
  });
}

let _data;
async function loadData() {
  if (_data) return _data;
  const [pr, st] = await Promise.all([
    sb("products?select=*,product_variants(*)&status=eq.active&order=sort_order.asc"),
    sb("settings?select=key,value")
  ]);
  for (const [n, r] of [["products", pr], ["settings", st]]) {
    if (!r.ok) {
      let m = ""; try { m = (await r.json()).message || ""; } catch (_) {}
      throw new Error(n + " " + r.status + (m ? ": " + m : ""));
    }
  }
  const rows = await pr.json(), settings = {};
  (await st.json()).forEach(r => settings[r.key] = r.value);
  const products = rows.map(p => {
    const variants = (p.product_variants || [])
      .filter(v => v.status === "active")
      .sort((a, b) => a.sort_order - b.sort_order)
      .map(v => ({ ...v, stock: Number(v.stock) || 0 }));
    return {
      ...p,
      price: Number(p.price) || 0,
      features: p.features || [],
      images: [p.image_main, p.image_2].map(x => String(x || "").trim()).filter(Boolean),
      variants,
      stock: variants.reduce((a, v) => a + v.stock, 0)
    };
  }).filter(p => p.variants.length);
  return (_data = { products, settings });
}

function chrome(s, active) {
  const name = esc(s.shop_name || "PEN");
  $("#hdr").outerHTML = `<header class="hdr"><div class="wrap"><a class="logo" href="index.html">${name}</a>
  <nav class="nav"><a href="collection.html" class="${active === "c" ? "on" : ""}">คอลเลกชัน</a><a href="order.html" class="${active === "o" ? "on" : ""}">สั่งซื้อ / ติดต่อ</a></nav></div></header>`;
  const line = s.line_id ? `LINE: ${esc(s.line_id)}` : "", ph = s.phone ? ` · โทร ${esc(s.phone)}` : "";
  $("#ftr").outerHTML = `<footer class="ftr"><div class="wrap"><span class="logo">${name}</span>${line}${ph}<br><small>© ${new Date().getFullYear()} สงวนลิขสิทธิ์</small></div></footer>`;
}

function card(p) {
  const out = p.stock <= 0;
  return `<a class="card fade" href="product.html?id=${encodeURIComponent(p.id)}">
  ${out ? '<span class="tag">หมดชั่วคราว</span>' : ""}
  <div class="ph"><img src="${IMG_DIR}${esc(p.images[0] || "")}" alt="${esc(p.name)}" loading="lazy"></div>
  <div class="bd"><span class="nm">${esc(p.name)}</span><span class="tp">${esc(p.type)}</span>
  <span class="cl">มี ${p.variants.length} สี</span><span class="pr">${baht(p.price)}</span></div></a>`;
}

const lineUrl = id => "https://line.me/R/ti/p/" + encodeURIComponent(id || "");
function fail(el, e) { el.innerHTML = `<div class="state">โหลดข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง<br><small>${esc(e.message)}</small></div>`; }
