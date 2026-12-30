// Sanal kabin: kıyafetin giyildiği sahne ve deneme penceresi.

const el = (etiket, ozellik = {}, ...cocuk) => {
  const e = Object.assign(document.createElement(etiket), ozellik);
  e.append(...cocuk);
  return e;
};
const sakin = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Aynı kişinin iki fotoğrafı üst üste durur. giydir() kıyafeti yukarıdan aşağı indirir,
// sonra çizgi kaydırılarak önce ve sonra karşılaştırılır.
export function sahne(once, sonra, urunAdi) {
  const alt = el("img", { src: once, alt: "Denemeden önce", draggable: false });
  const ust = el("img", { src: sonra, alt: `${urunAdi} denendikten sonra`, className: "sahne-sonra", draggable: false });
  const kaydir = el("input", { type: "range", min: 0, max: 100, value: 100 });
  kaydir.setAttribute("aria-label", "Önce ve sonra arasında kaydır");
  const kutu = el("div", { className: "sahne" }, alt, ust, el("span", { className: "sahne-cizgi" }), kaydir);
  kaydir.disabled = true;
  kaydir.addEventListener("input", () => { no++; kutu.style.setProperty("--k", kaydir.value + "%"); });

  let no = 0;
  const oynat = (sure, fn) => new Promise((bitti) => {
    const benim = ++no;
    if (sakin()) { fn(1); return bitti(true); }
    const bas = performance.now();
    const kare = (t) => {
      if (benim !== no) return bitti(false);
      const p = Math.max(0, Math.min(1, (t - bas) / sure));
      fn(p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
      p < 1 ? requestAnimationFrame(kare) : bitti(true);
    };
    requestAnimationFrame(kare);
  });
  const cizgi = (v) => { kaydir.value = v; kutu.style.setProperty("--k", v + "%"); };

  kutu.giydir = async () => {
    cizgi(100);
    kutu.classList.add("giyiyor");
    const tamam = await oynat(1300, (p) => kutu.style.setProperty("--d", p * 100 + "%"));
    kutu.style.setProperty("--d", "100%");
    kutu.classList.remove("giyiyor");
    kutu.classList.add("giyik");
    kaydir.disabled = false;
    // çizginin kaydırılabildiğini bir kez göster
    if (tamam && !sakin()) await oynat(1500, (p) => cizgi(100 - Math.sin(p * Math.PI) * 48));
    if (kaydir.value > 99) cizgi(100);
  };
  kutu.cikar = async () => {
    cizgi(100);
    kaydir.disabled = true;
    kutu.classList.remove("giyik");
    kutu.classList.add("giyiyor");
    await oynat(700, (p) => kutu.style.setProperty("--d", 100 - p * 100 + "%"));
    kutu.style.setProperty("--d", "0%");
    kutu.classList.remove("giyiyor");
  };
  kutu.hazir = Promise.all([alt, ust].map((g) => g.decode().catch(() => {})));
  return kutu;
}

// Fotoğrafı telefonda küçültür. Yeniden çizildiği için konum gibi gizli bilgiler de silinir.
async function kucult(dosya) {
  const adres = URL.createObjectURL(dosya);
  try {
    const img = new Image();
    img.src = adres;
    await img.decode();
    const oran = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
    const t = el("canvas", { width: Math.round(img.naturalWidth * oran), height: Math.round(img.naturalHeight * oran) });
    const c = t.getContext("2d");
    c.fillStyle = "#fff";
    c.fillRect(0, 0, t.width, t.height);
    c.drawImage(img, 0, 0, t.width, t.height);
    return { adres: t.toDataURL("image/jpeg", 0.86), en: t.width, boy: t.height };
  } finally {
    URL.revokeObjectURL(adres);
  }
}

const canliMi = () => fetch("api/dene").then((c) => c.json()).then((d) => d.acik === true).catch(() => false);

export function kabiniAc(urun, { kodBaglantisi }) {
  let foto = null, sonucAdresi = null, iptal = null;
  const govde = el("div", { className: "kabin-govde" });
  const baslik = el("h2", { id: "kabin-baslik" });
  const kapat = el("button", { type: "button", className: "kapat", textContent: "Kapat" });
  const pencere = el("dialog", { className: "kabin" }, el("div", { className: "kabin-ust" }, baslik, kapat), govde);
  pencere.setAttribute("aria-labelledby", "kabin-baslik");
  kapat.onclick = () => pencere.close();
  pencere.addEventListener("click", (e) => { if (e.target === pencere) pencere.close(); });
  pencere.addEventListener("close", () => {
    iptal?.abort();
    if (sonucAdresi) URL.revokeObjectURL(sonucAdresi);
    foto = null;
    pencere.remove();
  });
  const yaz = (b, ...icerik) => { baslik.textContent = b; govde.replaceChildren(...icerik); pencere.scrollTop = 0; };

  async function ornek() {
    const s = sahne(urun.kisi, urun.sonra, urun.ad);
    yaz("Üstünde böyle durabilir", s,
      el("p", { className: "not", textContent: "Hazır kişiyle örnek. Çizgiyi kaydırıp önceki hâliyle karşılaştır." }),
      el("button", { type: "button", className: "dugme", textContent: "Kendi fotoğrafımla dene", onclick: form }));
    await s.hazir;
    setTimeout(() => s.isConnected && s.giydir(), 500);
  }

  async function form() {
    yaz("Kendi fotoğrafınla dene", el("p", { textContent: "Kabin hazırlanıyor…" }));
    const acik = await canliMi();
    if (!pencere.open) return;
    if (!acik) {
      return yaz("Kendi fotoğrafınla dene",
        el("p", { textContent: "Fotoğrafla deneme şu an kapalı. Denemek istersen yaz, senin için açayım." }),
        el("a", { className: "dugme", href: kodBaglantisi, target: "_blank", rel: "noopener", textContent: "Deneme iste" }),
        el("button", { type: "button", className: "bag", textContent: "Örneğe dön", onclick: ornek }));
    }

    const hata = el("p", { className: "hata", role: "alert" });
    const onizleme = el("img", { alt: "Seçtiğin fotoğraf", hidden: true });
    const secYazi = el("span", { textContent: "Fotoğraf seç veya çek" });
    const dosya = el("input", { type: "file", accept: "image/*" });
    const kod = el("input", { type: "text", id: "kabin-kod", autocomplete: "off", autocapitalize: "none", spellcheck: false, required: true });
    const kutu = () => el("input", { type: "checkbox", required: true });
    const yetiskin = kutu(), riza = kutu();
    const gonder = el("button", { type: "submit", className: "dugme", textContent: "Üstümde göster" });

    const fotoGoster = () => {
      onizleme.hidden = !foto;
      if (foto) { onizleme.src = foto.adres; secYazi.textContent = "Fotoğrafı değiştir"; }
    };
    dosya.onchange = async () => {
      if (!dosya.files[0]) return;
      hata.textContent = "";
      try { foto = await kucult(dosya.files[0]); }
      catch { foto = null; hata.textContent = "Bu dosya açılamadı. JPG veya PNG bir fotoğraf seç."; }
      fotoGoster();
    };
    fotoGoster();

    const f = el("form", { className: "form", noValidate: true },
      el("label", { className: "foto-sec" }, onizleme, secYazi, dosya),
      el("p", { className: "not", textContent: "En iyi sonuç için tek başına, boydan ve aydınlık bir yerde çekilmiş bir fotoğraf seç." }),
      el("label", { className: "onay" }, yetiskin, el("span", { textContent: "18 yaşından büyüğüm ve fotoğraftaki kişi benim." })),
      el("label", { className: "onay" }, riza, el("span", {}, "Fotoğrafımın bu görseli hazırlamak için işlenmesine ve yurt dışındaki Google sunucularına gönderilmesine açık rıza veriyorum.")),
      el("p", { className: "not" }, el("a", { href: "aydinlatma.html", target: "_blank", textContent: "Fotoğrafıma ne oluyor?" })),
      el("label", { className: "kod", htmlFor: "kabin-kod" }, "Deneme kodu", kod),
      el("p", { className: "not" }, "Kodun yok mu? ", el("a", { href: kodBaglantisi, target: "_blank", rel: "noopener", textContent: "WhatsApp'tan iste" })),
      hata, gonder);

    f.onsubmit = async (e) => {
      e.preventDefault();
      if (!foto) return void (hata.textContent = "Önce bir fotoğraf seç.");
      if (!yetiskin.checked || !riza.checked) return void (hata.textContent = "Devam etmek için iki onayı da vermen gerekiyor.");
      if (!kod.value.trim()) return void (hata.textContent = "Deneme kodunu yaz.");
      hata.textContent = "";
      gonder.disabled = true;
      f.classList.add("bekliyor");
      gonder.textContent = "Hazırlanıyor, sayfayı kapatma";
      iptal = new AbortController();
      try {
        const c = await fetch("api/dene", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: iptal.signal,
          body: JSON.stringify({ urun: urun.id, foto: foto.adres.split(",")[1], en: foto.en, boy: foto.boy, kod: kod.value, yetiskin: true, riza: true }),
        });
        if (!c.ok) throw new Error((await c.json().catch(() => ({}))).hata || "Kabin şu an cevap vermiyor. Biraz sonra tekrar dene.");
        const veri = await c.blob();
        if (!pencere.open) return;
        if (sonucAdresi) URL.revokeObjectURL(sonucAdresi);
        sonucAdresi = URL.createObjectURL(veri);
        sonuc();
      } catch (x) {
        if (x.name === "AbortError") return;
        hata.textContent = x instanceof TypeError ? "İnternet bağlantını kontrol edip tekrar dene." : x.message;
      } finally {
        gonder.disabled = false;
        f.classList.remove("bekliyor");
        gonder.textContent = "Üstümde göster";
      }
    };
    yaz("Kendi fotoğrafınla dene", f, el("button", { type: "button", className: "bag", textContent: "Örneğe dön", onclick: ornek }));
  }

  function sonuc() {
    const s = sahne(foto.adres, sonucAdresi, urun.ad);
    s.style.aspectRatio = `${foto.en} / ${foto.boy}`;
    yaz("Üstünde böyle durabilir", s,
      el("p", { className: "not", textContent: "Yapay zekâ ile hazırlanmış temsilî görseldir. Beden uyumunu göstermez." }),
      el("a", { className: "dugme", href: sonucAdresi, download: `${urun.id}-deneme`, textContent: "Görseli indir" }),
      el("button", { type: "button", className: "bag", textContent: "Başka fotoğraf dene", onclick: form }));
    s.hazir.then(() => s.isConnected && s.giydir());
  }

  document.body.append(pencere);
  pencere.showModal();
  ornek();
}
