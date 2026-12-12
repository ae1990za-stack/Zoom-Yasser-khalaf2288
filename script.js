/* إعدادات الموقع: عدّل رقم واتساب وروابط التواصل والأسعار قبل النشر */
const ZOOM_CONFIG = {
  whatsappNumber: "201005154570", // استبدل الرقم برقم واتساب ياسر بصيغة دولية بدون +
  facebookUrl: "https://www.facebook.com/share/1Ffvh7Qfvf/", // ضع رابط صفحة فيسبوك
  prices: {
    "تصميم سوشيال ميديا": 150,
    "شعار وهوية بصرية": 700,
    "إعلانات ومطبوعات": 200,
    "دفاتر ويافطات": 250,
    "تصميمات تجارية": 250,
    "تصميم حسب الطلب": 0
  },
  currency: "جنيه"
};

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
$("#year").textContent = new Date().getFullYear();

const themeToggle = $("#themeToggle");
if (localStorage.getItem("zoom-theme") === "dark") document.body.classList.add("dark");
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("zoom-theme", document.body.classList.contains("dark") ? "dark" : "light");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☾" : "☼";
});
themeToggle.textContent = document.body.classList.contains("dark") ? "☾" : "☼";

$("#menuToggle").addEventListener("click", () => $("#nav").classList.toggle("open"));
$$(".nav a").forEach(a => a.addEventListener("click", () => $("#nav").classList.remove("open")));

$$(".filter").forEach(btn => btn.addEventListener("click", () => {
  $$(".filter").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  const filter = btn.dataset.filter;
  $$(".work-card").forEach(card => card.classList.toggle("hidden", filter !== "all" && card.dataset.category !== filter));
}));

const serviceSelect = $("#serviceSelect");
function updatePrice() {
  const service = serviceSelect.value;
  const price = ZOOM_CONFIG.prices[service];
  const qty = Math.max(1, Number($('[name="quantity"]').value) || 1);
  $("#priceValue").textContent = !service || price === undefined || price === 0 ? "يُحدد حسب التفاصيل" : `${(price * qty).toLocaleString("ar-EG")} ${ZOOM_CONFIG.currency} تقريبًا`;
}
serviceSelect.addEventListener("change", updatePrice);
$('[name="quantity"]').addEventListener("input", updatePrice);
$$("[data-service]").forEach(link => link.addEventListener("click", () => {
  serviceSelect.value = link.dataset.service;
  updatePrice();
}));

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}

$("#orderForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const service = data.get("service");
  const unitPrice = ZOOM_CONFIG.prices[service] || 0;
  const quantity = Math.max(1, Number(data.get("quantity")) || 1);
  const estimate = unitPrice ? `${(unitPrice * quantity).toLocaleString("ar-EG")} ${ZOOM_CONFIG.currency} (تقديري)` : "يُحدد بعد مراجعة التفاصيل";
  const message = [
    "مرحبًا ZOOM - طلب تصميم جديد ✨",
    "------------------------------",
    `الاسم: ${data.get("name")}`,
    `رقم الهاتف: ${data.get("phone")}`,
    `نوع التصميم: ${service}`,
    `الكمية: ${quantity}`,
    `موعد التسليم: ${data.get("deadline")}`,
    `التكلفة التقديرية: ${estimate}`,
    `تفاصيل الطلب: ${data.get("details")}`,
    `رابط مرجعي: ${data.get("reference") || "لا يوجد"}`,
    "------------------------------",
    "برجاء مراجعة الطلب وتأكيد السعر النهائي وموعد التسليم. شكرًا لكم."
  ].join("\n");
  if (!ZOOM_CONFIG.whatsappNumber || ZOOM_CONFIG.whatsappNumber === "201000000000") {
    showToast("قبل الإرسال: ضع رقم واتساب ياسر الحقيقي داخل ملف script.js.");
    return;
  }
  const url = `https://wa.me/${ZOOM_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener");
});

$("#whatsappLink").href = `https://wa.me/${ZOOM_CONFIG.whatsappNumber}`;
$("#facebookLink").href = ZOOM_CONFIG.facebookUrl;

const chatBox = $("#chatBox");
$("#chatLauncher").addEventListener("click", () => chatBox.classList.toggle("open"));
$("#chatClose").addEventListener("click", () => chatBox.classList.remove("open"));
$$("[data-chat]").forEach(button => button.addEventListener("click", () => {
  const action = button.dataset.chat;
  const answers = {
    work: "يسعدني إنك تشوف نماذج الأعمال! انزل لقسم الأعمال واستخدم التصنيفات علشان تتصفح الأنواع المختلفة. ✨",
    order: "ممتاز! اضغط على «اطلب تصميمك» واملأ البيانات، وطلبك هيتجهز في رسالة واتساب منظمة.",
    services: "بنقدم تصميم سوشيال ميديا، شعارات وهويات بصرية، إعلانات ومطبوعات، دفاتر ويافطات، وتصميمات حسب الطلب."
  };
  const msg = document.createElement("div");
  msg.className = "bot-message";
  msg.style.marginTop = "10px";
  msg.textContent = answers[action];
  $("#chatBody").appendChild(msg);
  if (action === "order") setTimeout(() => document.querySelector("#order").scrollIntoView({behavior:"smooth"}), 250);
  if (action === "work") setTimeout(() => document.querySelector("#work").scrollIntoView({behavior:"smooth"}), 250);
}));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, {threshold: .12});
$$(".reveal").forEach(el => observer.observe(el));

window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  $("#scrollProgress").style.width = `${max > 0 ? window.scrollY / max * 100 : 0}%`;
});
