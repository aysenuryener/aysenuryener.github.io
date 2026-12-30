// Demo mağazanın içeriği. Hem sayfa hem sunucu bu listeyi kullanır.

export const STUDYO = {
  ad: "AY AI Creative Studio",
  whatsapp: "905052346674",
  instagram: "https://instagram.com/aysenryenr.aistudio",
  mesaj: "Merhaba, sanal kabin demonuzu gördüm. Kendi mağazam için bilgi almak istiyorum.",
  kodMesaji: "Merhaba, sanal kabini kendi fotoğrafımla denemek için kod rica ediyorum.",
};

// kisi: denemeden önceki fotoğraf, sonra: denenmiş hâli. İkisi aynı kadrajda olmalı.
// kesik: arka planı silinmiş ürün. urunler/<id>.jpg: ürün fotoğrafı, yapay zekâya bu gönderilir.
export const URUNLER = [
  {
    id: "elbise",
    kisa: "Elbise",
    ad: "Drapeli krep elbise",
    tut: "Elbiseyi",
    tur: "elbise",
    fiyat: "2.450 TL",
    aciklama: "Koyu kiraz kırmızısı, mat krep. Belde büküm detayı, manşetlerde kumaş kaplı düğmeler.",
    bedenler: ["36", "38", "40", "42"],
    kisi: "foto/musteri.jpg",
    sonra: "foto/elbise.jpg",
    kesik: "foto/elbise-kesik.webp",
    detay: "foto/detay.jpg",
  },
  {
    id: "abaya",
    kisa: "Abaya",
    ad: "Sırma işlemeli abaya",
    tut: "Abayayı",
    tur: "abaya",
    fiyat: "3.900 TL",
    aciklama: "Koyu yeşil mat krep, tam boy ve bol kesim. Yaka, ön pat ve kol ağızlarında altın renkli yaprak işleme.",
    bedenler: ["S", "M", "L", "XL"],
    kisi: "foto/abaya-once.jpg",
    sonra: "foto/abaya.jpg",
    kesik: "foto/abaya-kesik.webp",
    detay: "foto/abaya-detay.jpg",
  },
  {
    id: "canta",
    kisa: "Çanta",
    ad: "Kapaklı deri çanta",
    tut: "Çantayı",
    tur: "canta",
    fiyat: "3.200 TL",
    aciklama: "Koyu kahve düz deri. Döner kilit, ayarlanabilir omuz askısı, ton sür ton dikiş.",
    kisi: "foto/musteri.jpg",
    sonra: "foto/canta.jpg",
    kesik: "foto/canta-kesik.webp",
    detay: "foto/canta-detay.jpg",
  },
  {
    id: "kolye",
    kisa: "Kolye",
    ad: "Dövme madalyon kolye",
    tut: "Kolyeyi",
    tur: "kolye",
    fiyat: "1.150 TL",
    aciklama: "Altın renkli oval halka zincir. Dövme dokulu madalyon, koyu yeşil taş.",
    kisi: "foto/kolye-once.jpg",
    sonra: "foto/kolye.jpg",
    kesik: "foto/kolye-kesik.webp",
    detay: "foto/kolye-detay.jpg",
  },
];
