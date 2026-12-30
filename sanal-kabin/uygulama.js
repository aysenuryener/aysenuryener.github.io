import { STUDYO, URUNLER } from "./katalog.js";
import { sahne, kabiniAc } from "./kabin.js";

const $ = (id) => document.getElementById(id);
const wa = (mesaj) => `https://wa.me/${STUDYO.whatsapp}?text=${encodeURIComponent(mesaj)}`;
$("wa").href = wa(STUDYO.mesaj);
$("ig").href = STUDYO.instagram;

// Adresin sonuna ?urun=canta yazınca o ürünle açılır
const istenen = new URLSearchParams(location.search).get("urun");
let urun = URUNLER.find((u) => u.id === istenen) ?? URUNLER[0];

const el = (etiket, ozellik) => Object.assign(document.createElement(etiket), ozellik);

// ---- Vitrin: ürünü tutup kişinin üstüne bırakma ----
const yer = $("vitrin-sahne"), aski = $("aski"), ipucu = $("ipucu");
let s, giyik, mesgul, tur = 0, tut = null, suruklendi = false;

function durum(g) {
  giyik = g;
  yer.classList.toggle("bos-aski", g);
  aski.setAttribute("aria-label", g ? `${urun.kisa}: çıkar` : `${urun.kisa}: üstünde göster`);
  ipucu.textContent = g ? "Çizgiyi kaydırıp karşılaştır." : `${urun.tut} tut, kadının üstüne bırak.`;
}
async function giydir() {
  if (mesgul || giyik) return;
  mesgul = true;
  const benim = s;
  durum(true);
  await benim.hazir;
  await benim.giydir();
  if (benim === s) mesgul = false;
}
async function cikar() {
  if (mesgul) return;
  mesgul = true;
  const benim = s;
  await benim.cikar();
  if (benim !== s) return;
  durum(false);
  mesgul = false;
}

function vitrin() {
  s?.remove();
  s = sahne(urun.kisi, urun.sonra, urun.ad);
  yer.prepend(s);
  yer.dataset.urun = urun.id;
  $("aski-gorsel").src = urun.kesik;
  mesgul = false;
  durum(false);
  // Kimse dokunmazsa bir kez kendiliğinden göster
  const benim = ++tur;
  s.hazir.then(() => setTimeout(() => benim === tur && giydir(), 2600));
}

aski.addEventListener("pointerdown", (e) => {
  tur++;
  suruklendi = false;
  if (giyik || mesgul) return;
  tut = { x: e.clientX, y: e.clientY };
  aski.setPointerCapture(e.pointerId);
});
aski.addEventListener("pointermove", (e) => {
  if (!tut) return;
  const x = e.clientX - tut.x, y = e.clientY - tut.y;
  if (!suruklendi && Math.hypot(x, y) < 6) return;
  suruklendi = true;
  aski.classList.add("tutuluyor");
  aski.style.translate = `${x}px ${y}px`;
  yer.classList.toggle("ustunde", kisininUstunde());
});
function kisininUstunde() {
  const a = aski.getBoundingClientRect(), b = s.getBoundingClientRect();
  const ox = a.left + a.width / 2, oy = a.top + a.height / 2;
  return ox > b.left + b.width * 0.22 && ox < b.right - b.width * 0.15 && oy > b.top && oy < b.bottom;
}
const birak = () => {
  if (!tut) return;
  tut = null;
  const olur = suruklendi && kisininUstunde();
  aski.classList.remove("tutuluyor");
  yer.classList.remove("ustunde");
  aski.style.translate = "";
  if (olur) giydir();
};
aski.addEventListener("pointerup", birak);
aski.addEventListener("pointercancel", birak);
// dokunma ve klavye de aynı işi yapar
aski.addEventListener("click", () => {
  tur++;
  if (suruklendi) return void (suruklendi = false);
  giyik ? cikar() : giydir();
});

// ---- Ürün sayfası ----
function urunSayfasi() {
  const foto = `urunler/${urun.id}.jpg`;
  $("urun-ad").textContent = urun.ad;
  $("fiyat").textContent = urun.fiyat;
  $("aciklama").textContent = urun.aciklama;
  $("sepet-not").textContent = "";

  const kareler = [[foto, "ürün fotoğrafı"], [urun.detay, "yakın plan"], [urun.sonra, "üstünde"]];
  const sec = (b, src, ne) => {
    for (const k of $("kucukler").children) k.setAttribute("aria-pressed", String(k === b));
    $("buyuk").src = src;
    $("buyuk").alt = `${urun.ad}, ${ne}`;
  };
  $("kucukler").replaceChildren(...kareler.map(([src, ne]) => {
    const b = el("button", { type: "button" });
    b.append(el("img", { src, alt: ne }));
    b.onclick = () => sec(b, src, ne);
    return b;
  }));
  sec($("kucukler").firstChild, ...kareler[0]);

  $("beden").hidden = !urun.bedenler;
  $("beden").replaceChildren(el("legend", { textContent: "Beden" }), ...(urun.bedenler ?? []).map((n, i) => {
    const l = el("label", {});
    l.append(el("input", { type: "radio", name: "beden", value: n, checked: i === 1 }), el("span", { textContent: n }));
    return l;
  }));

  $("t-once").src = urun.kisi;
  $("t-urun").src = foto;
  $("t-sonra").src = urun.sonra;
}

function urunSec(u) {
  urun = u;
  for (const b of $("secim").children) b.setAttribute("aria-pressed", String(b.dataset.id === u.id));
  vitrin();
  urunSayfasi();
}
$("secim").replaceChildren(...URUNLER.map((u) => {
  const b = el("button", { type: "button", textContent: u.kisa });
  b.dataset.id = u.id;
  b.onclick = () => u !== urun && urunSec(u);
  return b;
}));
$("sepet").onclick = () => ($("sepet-not").textContent = "Bu bir demo mağaza, ürün satılık değil. Alttaki düğmeyi dene.");
$("dene").onclick = () => kabiniAc(urun, { kodBaglantisi: wa(STUDYO.kodMesaji) });
urunSec(urun);
