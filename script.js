/* ===== 1) TARİFE VE ÜCRET HESABI ===== */
const TARIFE = { acilis: 45, km: 32, bekleme: 6, enAz: 120, geceCarpani: 1.5 };

function geceMi(saat) {                 // "00:00" dahil, "06:00" hariç
  return Number(saat.split(":")[0]) < 6;
}

function ucretHesapla(km, bekleme, saat) {
  const ham = TARIFE.acilis + km * TARIFE.km + bekleme * TARIFE.bekleme;
  const taban = Math.max(ham, TARIFE.enAz);
  const gece = geceMi(saat);
  const toplam = Math.round(taban * (gece ? TARIFE.geceCarpani : 1) * 100) / 100;
  return { ham, taban, gece, toplam };
}

// 12 taksinin plakaları (örnek). Gerçek plakalarla değiştirin.
const PLAKALAR = Array.from({ length: 12 }, (_, i) => `34 TKS ${String(i + 1).padStart(2, "0")}`);

/* ===== 2) KAYIT EKLEME VE SAKLAMA ===== */
const $ = id => document.getElementById(id);
const ANAHTAR = "durakDefteri";
let kayitlar = [];
try { kayitlar = JSON.parse(localStorage.getItem(ANAHTAR)) || []; } catch (e) {}

function sakla() {
  try { localStorage.setItem(ANAHTAR, JSON.stringify(kayitlar)); } catch (e) {}
}

function sayi(metin) {                  // "8,5" ve "8.5" kabul edilir
  const m = metin.trim().replace(",", ".");
  return m === "" ? NaN : Number(m);
}

function formuOku() {
  const km = sayi($("km").value);
  const bekleme = $("bekleme").value.trim() === "" ? 0 : sayi($("bekleme").value);
  if (!(km > 0) || !(bekleme >= 0) || !$("saat").value || !$("tarih").value) return null;
  return { plaka: $("plaka").value, tarih: $("tarih").value, saat: $("saat").value, km, bekleme };
}

const tl = n => n.toLocaleString("tr-TR", { maximumFractionDigits: 2 }) + " TL";

const yaz = n => n.toLocaleString("tr-TR");

function ogeEkle(ust, etiket, metin, sinif) {
  const e = document.createElement(etiket);
  if (metin !== undefined) e.textContent = metin;
  if (sinif) e.className = sinif;
  ust.appendChild(e);
  return e;
}

function fisSatiri(ad, aciklama, tutar, sinif) {
  const satir = ogeEkle($("fis"), "div", undefined, "satir " + (sinif || ""));
  const sol = ogeEkle(satir, "span", ad);
  if (aciklama) ogeEkle(sol, "small", "(" + aciklama + ")");
  ogeEkle(satir, "b", tutar);
}

function plakaYaz(plaka) {
  $("plaka").value = plaka;
  $("plakaDugme").textContent = "";
  ogeEkle($("plakaDugme"), "span", plaka || "Plaka seçin");
  ogeEkle($("plakaDugme"), "span", "🚕");
}

function plakaAc() {
  const kutu = $("pIcerik"); kutu.textContent = "";
  const g = ogeEkle(kutu, "div", undefined, "izgara plakalar");
  PLAKALAR.forEach(p => dugmeEkle(g, p, () => {
    plakaYaz(p); $("mesaj").textContent = ""; $("pencere").close();
  }, p === $("plaka").value));
  pencereAc("Plaka seçin");
}

function onizle() {
  const k = formuOku();
  $("fis").textContent = "";
  if (!k) { fisSatiri("Mesafeyi girin, hesap burada görünsün.", "", ""); return; }
  const u = ucretHesapla(k.km, k.bekleme, k.saat);
  fisSatiri("Açılış", "sabit başlangıç ücreti", tl(TARIFE.acilis));
  fisSatiri("Mesafe", `${yaz(k.km)} km × ${TARIFE.km} TL`, "+ " + tl(k.km * TARIFE.km));
  fisSatiri("Bekleme", `${yaz(k.bekleme)} dk × ${TARIFE.bekleme} TL`, "+ " + tl(k.bekleme * TARIFE.bekleme));
  fisSatiri("Ara toplam", "", tl(u.ham), "ara");
  if (u.taban > u.ham) fisSatiri("Kısa mesafe farkı", `en az ${TARIFE.enAz} TL`, "+ " + tl(u.taban - u.ham));
  if (u.gece) fisSatiri("Gece zammı", "00.00–06.00 arası %50", "+ " + tl(u.toplam - u.taban));
  fisSatiri("Toplam", u.gece ? "gece tarifesi" : "gündüz tarifesi", tl(u.toplam), "genel");
}

/* ===== 3) GÜNLÜK RAPOR ===== */
function raporuCiz() {
  const gunun = kayitlar.filter(k => k.tarih === $("raporTarih").value)
    .sort((a, b) => a.saat.localeCompare(b.saat));
  let km = 0, bekleme = 0, para = 0;
  $("ozet").textContent = ""; $("liste").textContent = "";

  // her plakanın o günkü kazancı
  $("plakalar").textContent = "";
  const gruplar = [...PLAKALAR];
  if (gunun.some(k => !k.plaka)) gruplar.push("");    // eski, plakasız kayıtlar
  gruplar.forEach(p => {
    const onun = gunun.filter(k => (k.plaka || "") === p);
    const tutar = onun.reduce((t, k) => t + ucretHesapla(k.km, k.bekleme, k.saat).toplam, 0);
    const li = ogeEkle($("plakalar"), "li", undefined, onun.length ? "" : "bos");
    ogeEkle(ogeEkle(li, "span", p || "Plakasız kayıt"), "small", `${onun.length} yolculuk`);
    ogeEkle(li, "b", tl(tutar));
  });

  gunun.forEach(k => {
    const u = ucretHesapla(k.km, k.bekleme, k.saat);
    km += k.km; bekleme += k.bekleme; para += u.toplam;
    const li = ogeEkle($("liste"), "li");
    const bilgi = ogeEkle(li, "span", `${k.plaka || "Plakasız"} · ${k.saat} · ${u.gece ? "Gece" : "Gündüz"}`);
    ogeEkle(bilgi, "small", `${yaz(k.km)} km · ${k.bekleme} dk bekleme`);
    ogeEkle(li, "b", tl(u.toplam));
    const sil = ogeEkle(li, "button", "Sil");
    sil.onclick = () => {               // yanlışlıkla silmeyi önlemek için iki tık
      if (sil.textContent === "Sil") { sil.textContent = "Emin misiniz?"; return; }
      kayitlar = kayitlar.filter(x => x !== k);
      sakla(); raporuCiz();
    };
  });
  if (!gunun.length) ogeEkle($("liste"), "li", "Bu tarihte kayıt yok.");

  [["Toplam kazanç", tl(para), "buyuk"], ["Yolculuk", gunun.length], ["Toplam km", yaz(km)], ["Bekleme (dk)", bekleme]]
    .forEach(([ad, deger, sinif]) => ogeEkle(ogeEkle($("ozet"), "div", ad, sinif), "b", deger));
}

/* ===== 4) BAŞLANGIÇ VE OLAYLAR ===== */
const iki = n => String(n).padStart(2, "0");

function gunYaz() {                     // bugünün tarihi
  const d = new Date();
  return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
}

const gunMetni = (t) => new Date(t + "T12:00").toLocaleDateString("tr-TR",
  { day: "numeric", month: "long", year: "numeric", weekday: "long" });

function tarihYaz(id, dugme, t) {
  $(id).value = t;
  $(dugme).textContent = "";
  ogeEkle($(dugme), "span", gunMetni(t));
  ogeEkle($(dugme), "span", "📅");
}

function saatYaz(saat) {
  $("saat").value = saat;
  $("saatDugme").textContent = "";
  ogeEkle($("saatDugme"), "span", saat);
  ogeEkle($("saatDugme"), "span", "🕒");
  $("tarifeTuru").textContent = geceMi(saat) ? "🌙 Gece tarifesi" : "☀️ Gündüz";
}

function simdiSaat() {
  const d = new Date();
  return `${iki(d.getHours())}:${iki(d.getMinutes())}`;
}

function dugmeEkle(ust, metin, tikla, secili) {
  const b = ogeEkle(ust, "button", metin, secili ? "secili" : "");
  b.type = "button";
  b.onclick = tikla;
  return b;
}

function pencereAc(baslik) {
  $("pBaslik").textContent = baslik;
  if (!$("pencere").open) $("pencere").showModal();
}

function takvimAc(secili, sec) {
  let [yil, ay] = secili.split("-").map(Number);
  ay--;
  const ciz = () => {
    const kutu = $("pIcerik"); kutu.textContent = "";
    const bas = ogeEkle(kutu, "div", undefined, "ay");
    const git = n => { const d = new Date(yil, ay + n, 1); yil = d.getFullYear(); ay = d.getMonth(); ciz(); };
    dugmeEkle(bas, "‹", () => git(-1)).setAttribute("aria-label", "Önceki ay");
    ogeEkle(bas, "b", new Date(yil, ay, 1).toLocaleDateString("tr-TR", { month: "long", year: "numeric" }));
    dugmeEkle(bas, "›", () => git(1)).setAttribute("aria-label", "Sonraki ay");
    const g = ogeEkle(kutu, "div", undefined, "izgara gunler");
    ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"].forEach(x => ogeEkle(g, "small", x));
    for (let i = (new Date(yil, ay, 1).getDay() + 6) % 7; i > 0; i--) ogeEkle(g, "span");
    const son = new Date(yil, ay + 1, 0).getDate();
    for (let n = 1; n <= son; n++) {
      const t = `${yil}-${iki(ay + 1)}-${iki(n)}`;
      dugmeEkle(g, n, () => { sec(t); $("pencere").close(); }, t === secili);
    }
  };
  ciz(); pencereAc("Tarih seçin");
}

function saatAc() {
  let [sa, dk] = $("saat").value.split(":").map(Number);
  const tamam = () => { saatYaz(`${iki(sa)}:${iki(dk)}`); onizle(); $("pencere").close(); };
  const ciz = () => {
    const kutu = $("pIcerik"); kutu.textContent = "";
    ogeEkle(kutu, "h4", "Saat");
    const s = ogeEkle(kutu, "div", undefined, "izgara saatler");
    for (let i = 0; i < 24; i++) dugmeEkle(s, iki(i), () => { sa = i; ciz(); }, i === sa);
    ogeEkle(kutu, "h4", "Dakika");
    const m = ogeEkle(kutu, "div", undefined, "izgara saatler");
    for (let i = 0; i < 60; i += 5) dugmeEkle(m, iki(i), () => { dk = i; ciz(); }, i === dk);
    const ince = ogeEkle(kutu, "div", undefined, "ince");
    dugmeEkle(ince, "−1 dk", () => { dk = (dk + 59) % 60; ciz(); });
    ogeEkle(ince, "b", `${iki(sa)}:${iki(dk)}`);
    dugmeEkle(ince, "+1 dk", () => { dk = (dk + 1) % 60; ciz(); });
    const alt = ogeEkle(kutu, "div", undefined, "alt");
    dugmeEkle(alt, "Şimdi", () => { [sa, dk] = simdiSaat().split(":").map(Number); tamam(); });
    dugmeEkle(alt, "Tamam", tamam).classList.add("ana");
  };
  ciz(); pencereAc("Saat seçin");
}

const formTarihi = t => { tarihYaz("tarih", "tarihDugme", t); onizle(); };
const raporTarihi = t => { tarihYaz("raporTarih", "raporDugme", t); raporuCiz(); };

tarihYaz("tarih", "tarihDugme", gunYaz(0));
tarihYaz("raporTarih", "raporDugme", gunYaz(0));
saatYaz(simdiSaat());
plakaYaz("");

$("plakaDugme").onclick = plakaAc;
$("tarihDugme").onclick = () => takvimAc($("tarih").value, formTarihi);
$("raporDugme").onclick = () => takvimAc($("raporTarih").value, raporTarihi);
$("saatDugme").onclick = saatAc;
$("pKapat").onclick = () => $("pencere").close();
$("pencere").onclick = e => { if (e.target === $("pencere")) $("pencere").close(); };

$("form").addEventListener("input", () => { $("mesaj").textContent = ""; onizle(); });

$("form").addEventListener("submit", e => {
  e.preventDefault();
  const k = formuOku();
  if (!$("plaka").value) { $("mesaj").className = "hata"; $("mesaj").textContent = "Önce taksi plakasını seçin."; return; }
  if (!k) { $("mesaj").className = "hata"; $("mesaj").textContent = "Mesafe 0'dan büyük olmalı; bekleme, tarih ve saati kontrol edin."; return; }
  kayitlar.push(k); sakla();
  tarihYaz("raporTarih", "raporDugme", k.tarih);
  $("km").value = ""; $("bekleme").value = "";
  saatYaz(simdiSaat()); onizle(); raporuCiz();
  $("mesaj").className = "not";
  $("mesaj").textContent = "Kaydedildi: " + tl(ucretHesapla(k.km, k.bekleme, k.saat).toplam);
});

/* sayfa güncellenirse formda yazılanlar kaybolmasın */
const ALANLAR = ["plaka", "tarih", "saat", "km", "bekleme", "raporTarih"];
function basla(d) {
  ALANLAR.forEach(id => { if (d && d[id] != null) $(id).value = d[id]; });
  tarihYaz("tarih", "tarihDugme", $("tarih").value);
  tarihYaz("raporTarih", "raporDugme", $("raporTarih").value);
  saatYaz($("saat").value);
  plakaYaz($("plaka").value);
  onizle(); raporuCiz();
}
window.claude?.hot?.snapshot?.(() => Object.fromEntries(ALANLAR.map(id => [id, $(id).value])));
window.claude?.hot?.ready ? window.claude.hot.ready(basla) : basla(window.claude?.hot?.data);
