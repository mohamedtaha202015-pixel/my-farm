/* =========================================================
   MY FARM — VANILLA JS APPLICATION
   i18n · theme · router (SPA) · cart/wishlist · animations
   ========================================================= */
'use strict';

/* ---------------------------------------------------------
   0. UTILITIES
--------------------------------------------------------- */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const store = {
  get(key, fallback) { try { const v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; } catch { return fallback; } },
  set(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
};
const fmtPrice = (n, lang) => lang === 'ar' ? `${n.toFixed(2)} ج.م` : `$${n.toFixed(2)}`;

function placeholderImg(emoji, bg1 = '#4C9A5A', bg2 = '#1F4D3A') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="500"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs><rect width="500" height="500" fill="url(#g)"/><text x="50%" y="54%" font-size="180" text-anchor="middle" dominant-baseline="middle">${emoji}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
function safeImg(img, emoji) {
  img.loading = 'lazy';
  img.addEventListener('error', () => { img.onerror = null; img.src = placeholderImg(emoji); }, { once: true });
}
function uid(prefix = 'id') { return `${prefix}_${Math.random().toString(36).slice(2, 9)}`; }

/* ---------------------------------------------------------
   1. STATE
--------------------------------------------------------- */
const state = {
  lang: store.get('mf_lang', 'ar'),
  theme: store.get('mf_theme', 'light'),
  cart: store.get('mf_cart', []),        // [{id, qty}]
  wishlist: store.get('mf_wishlist', []),// [id,...]
  route: '/',
  shop: { search: '', cats: [], maxPrice: 100, rating: 0, inStock: false, sort: 'popular', view: 'grid', page: 1 }
};

/* ---------------------------------------------------------
   2. DATA — CATEGORIES / PRODUCTS / DEALS / REVIEWS / GALLERY / BLOG
--------------------------------------------------------- */
const CATEGORIES = [
  { id: 'vegetables', icon: '🥦', nameKey: 'cat.vegetables', descKey: 'cat.vegetablesDesc' },
  { id: 'fruits',     icon: '🍎', nameKey: 'cat.fruits',     descKey: 'cat.fruitsDesc' },
  { id: 'herbs',      icon: '🌿', nameKey: 'cat.herbs',      descKey: 'cat.herbsDesc' },
  { id: 'organic',    icon: '🥬', nameKey: 'cat.organic',    descKey: 'cat.organicDesc' },
  { id: 'daily',      icon: '🥑', nameKey: 'cat.daily',      descKey: 'cat.dailyDesc' },
  { id: 'seasonal',   icon: '🍊', nameKey: 'cat.seasonal',   descKey: 'cat.seasonalDesc' },
];

const PRODUCTS = [
  { id: 1,  key:'tomato',     emoji:'🍅', cat:'vegetables', img:'https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=600&q=80&auto=format&fit=crop', price:2.49, old:3.20, rating:4.6, reviews:128, organic:true, isNew:false, best:true },
  { id: 2,  key:'potato',     emoji:'🥔', cat:'vegetables', img:'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&q=80&auto=format&fit=crop', price:1.99, old:0,    rating:4.4, reviews:96,  organic:false,isNew:false, best:false },
  { id: 3,  key:'onion',      emoji:'🧅', cat:'vegetables', img:'https://images.unsplash.com/photo-1580201092675-a0a6a6cafbb1?w=600&q=80&auto=format&fit=crop', price:1.49, old:0,    rating:4.2, reviews:70,  organic:false,isNew:false, best:false },
  { id: 4,  key:'garlic',     emoji:'🧄', cat:'herbs',      img:'https://images.unsplash.com/photo-1615477550927-6ec8445fce8f?w=600&q=80&auto=format&fit=crop', price:2.99, old:3.50, rating:4.8, reviews:154, organic:true, isNew:false, best:true },
  { id: 5,  key:'cucumber',   emoji:'🥒', cat:'vegetables', img:'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=600&q=80&auto=format&fit=crop', price:1.79, old:0,    rating:4.3, reviews:61,  organic:true, isNew:true,  best:false },
  { id: 6,  key:'carrot',     emoji:'🥕', cat:'vegetables', img:'https://images.unsplash.com/photo-1447175008436-054170c2e979?w=600&q=80&auto=format&fit=crop', price:1.59, old:2.10, rating:4.7, reviews:203, organic:true, isNew:false, best:true },
  { id: 7,  key:'lettuce',    emoji:'🥬', cat:'organic',    img:'https://images.unsplash.com/photo-1622206151226-18ca2c9d680b?w=600&q=80&auto=format&fit=crop', price:1.99, old:0,    rating:4.1, reviews:44,  organic:true, isNew:false, best:false },
  { id: 8,  key:'pepper',     emoji:'🫑', cat:'vegetables', img:'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=600&q=80&auto=format&fit=crop', price:2.29, old:0,    rating:4.5, reviews:88,  organic:false,isNew:true,  best:false },
  { id: 9,  key:'eggplant',   emoji:'🍆', cat:'vegetables', img:'https://images.unsplash.com/photo-1659261200833-ec8761558af7?w=600&q=80&auto=format&fit=crop', price:2.10, old:0,    rating:4.0, reviews:39,  organic:false,isNew:false, best:false },
  { id: 10, key:'broccoli',   emoji:'🥦', cat:'organic',    img:'https://images.unsplash.com/photo-1584270354949-1338d1f8d3ba?w=600&q=80&auto=format&fit=crop', price:2.89, old:3.40, rating:4.6, reviews:112, organic:true, isNew:false, best:true },
  { id: 11, key:'apple',      emoji:'🍎', cat:'fruits',     img:'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&q=80&auto=format&fit=crop', price:2.99, old:0,    rating:4.7, reviews:180, organic:true, isNew:false, best:true },
  { id: 12, key:'banana',     emoji:'🍌', cat:'fruits',     img:'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&q=80&auto=format&fit=crop', price:1.39, old:0,    rating:4.5, reviews:140, organic:false,isNew:false, best:false },
  { id: 13, key:'orange',     emoji:'🍊', cat:'seasonal',   img:'https://images.unsplash.com/photo-1547514701-42782101795e?w=600&q=80&auto=format&fit=crop', price:2.19, old:2.80, rating:4.6, reviews:99,  organic:true, isNew:false, best:false },
  { id: 14, key:'mango',      emoji:'🥭', cat:'seasonal',   img:'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&q=80&auto=format&fit=crop', price:3.49, old:0,    rating:4.8, reviews:167, organic:true, isNew:true,  best:true },
  { id: 15, key:'strawberry', emoji:'🍓', cat:'fruits',     img:'https://images.unsplash.com/photo-1518635017498-87f514b751ba?w=600&q=80&auto=format&fit=crop', price:3.99, old:4.80, rating:4.9, reviews:221, organic:true, isNew:false, best:true },
  { id: 16, key:'watermelon', emoji:'🍉', cat:'seasonal',   img:'https://images.unsplash.com/photo-1587049633312-d628ae50a8ae?w=600&q=80&auto=format&fit=crop', price:4.49, old:0,    rating:4.4, reviews:76,  organic:false,isNew:false, best:false },
  { id: 17, key:'grapes',     emoji:'🍇', cat:'fruits',     img:'https://images.unsplash.com/photo-1596363505729-4190a9506133?w=600&q=80&auto=format&fit=crop', price:3.29, old:0,    rating:4.5, reviews:91,  organic:true, isNew:false, best:false },
  { id: 18, key:'pineapple',  emoji:'🍍', cat:'fruits',     img:'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=600&q=80&auto=format&fit=crop', price:2.79, old:3.30, rating:4.3, reviews:58,  organic:false,isNew:true,  best:false },
  { id: 19, key:'kiwi',       emoji:'🥝', cat:'fruits',     img:'https://images.unsplash.com/photo-1585059895524-72359e06133a?w=600&q=80&auto=format&fit=crop', price:2.59, old:0,    rating:4.6, reviews:65,  organic:true, isNew:false, best:false },
  { id: 20, key:'avocado',    emoji:'🥑', cat:'daily',      img:'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=600&q=80&auto=format&fit=crop', price:2.99, old:3.60, rating:4.8, reviews:198, organic:true, isNew:false, best:true },
];

const PRODUCT_NAMES = {
  ar: { tomato:'طماطم طازجة', potato:'بطاطس بلدي', onion:'بصل أبيض', garlic:'ثوم بلدي', cucumber:'خيار طازج', carrot:'جزر عضوي', lettuce:'خس أخضر', pepper:'فلفل ألوان', eggplant:'باذنجان', broccoli:'بروكلي عضوي', apple:'تفاح أحمر', banana:'موز طازج', orange:'برتقال بلدي', mango:'مانجو عويس', strawberry:'فراولة طازجة', watermelon:'بطيخ أحمر', grapes:'عنب أخضر', pineapple:'أناناس استوائي', kiwi:'كيوي', avocado:'أفوكادو هاس' },
  en: { tomato:'Fresh Tomatoes', potato:'Baladi Potatoes', onion:'White Onion', garlic:'Fresh Garlic', cucumber:'Fresh Cucumber', carrot:'Organic Carrot', lettuce:'Green Lettuce', pepper:'Bell Peppers', eggplant:'Eggplant', broccoli:'Organic Broccoli', apple:'Red Apple', banana:'Fresh Banana', orange:'Baladi Orange', mango:'Alphonso Mango', strawberry:'Fresh Strawberry', watermelon:'Red Watermelon', grapes:'Green Grapes', pineapple:'Tropical Pineapple', kiwi:'Kiwi Fruit', avocado:'Hass Avocado' }
};

const DEALS = [1, 6, 15, 20].map(id => ({ ...PRODUCTS.find(p => p.id === id), dealPercent: [40, 25, 30, 20][[1,6,15,20].indexOf(id)] }));

const REVIEWS = [
  { name:{ar:'سارة أحمد',en:'Sarah Ahmed'}, img:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80&auto=format&fit=crop', rating:5, text:{ar:'جودة المنتجات رائعة والتوصيل سريع جدًا، أصبحت أطلب أسبوعيًا!', en:'Amazing product quality and super-fast delivery. I order every week now!'} },
  { name:{ar:'محمد علي',en:'Mohamed Ali'}, img:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80&auto=format&fit=crop', rating:5, text:{ar:'أفضل موقع لشراء الخضار والفواكه الطازجة، الأسعار مناسبة جدًا.', en:'Best site for fresh produce, prices are very reasonable.'} },
  { name:{ar:'نور الهدى',en:'Noor Elhoda'}, img:'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&q=80&auto=format&fit=crop', rating:4, text:{ar:'تجربة ممتازة، أحببت باقات الخضار العضوية بشكل خاص.', en:'Excellent experience, especially loved the organic veggie bundles.'} },
  { name:{ar:'كريم حسن',en:'Karim Hassan'}, img:'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=200&q=80&auto=format&fit=crop', rating:5, text:{ar:'واجهة الموقع سهلة والدفع آمن، تجربة تسوق ممتعة فعلاً.', en:'The site is easy to use and checkout is secure. Truly enjoyable shopping.'} },
];

const GALLERY = [
  'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?w=600&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=600&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1506804926010-cb455679100e?w=600&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1467453678174-768ec283a940?w=600&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1573246123716-6b1782bfc499?w=600&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1594282418424-6e0a3b859e2c?w=600&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80&auto=format&fit=crop',
];

const BLOG_POSTS = [
  { id:1, img:'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600&q=80&auto=format&fit=crop', catKey:'blog.cat1', titleKey:'blog.post1', date:'2026-06-02' },
  { id:2, img:'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=600&q=80&auto=format&fit=crop', catKey:'blog.cat2', titleKey:'blog.post2', date:'2026-05-18' },
  { id:3, img:'https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?w=600&q=80&auto=format&fit=crop', catKey:'blog.cat3', titleKey:'blog.post3', date:'2026-05-02' },
  { id:4, img:'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80&auto=format&fit=crop', catKey:'blog.cat4', titleKey:'blog.post4', date:'2026-04-20' },
];

/* ---------------------------------------------------------
   3. I18N DICTIONARY
--------------------------------------------------------- */
const I18N = {
  ar: {
    'meta.title':'مزرعتي | خضراوات وفواكه طازجة','loading.text':'جاري تجهيز سلتك الطازجة...',
    'nav.home':'الرئيسية','nav.shop':'المتجر','nav.categories':'الأقسام','nav.about':'من نحن','nav.blog':'المدونة','nav.contact':'تواصل معنا',
    'brand.name':'مزرعتي','search.placeholder':'ابحث عن طماطم، تفاح، أعشاب...',
    'hero.eyebrow':'من مزرعتنا إلى مائدتك','hero.title':'خضراوات وفواكه طازجة تصل إلى باب منزلك',
    'hero.subtitle':'منتجات عضوية 100% يتم قطفها يوميًا وتوصيلها في نفس اليوم، مباشرة من المزارعين المحليين إلى منزلك.',
    'hero.shopNow':'تسوق الآن','hero.explore':'استكشف الأقسام',
    'stats.customers':'عميل سعيد','stats.products':'منتج طازج','stats.reviews':'تقييم إيجابي',
    'categories.eyebrow':'تسوق حسب القسم','categories.title':'أقسامنا المميزة',
    'cat.vegetables':'خضراوات','cat.vegetablesDesc':'طازجة يوميًا','cat.fruits':'فواكه','cat.fruitsDesc':'حلوة وطبيعية',
    'cat.herbs':'أعشاب','cat.herbsDesc':'نكهات عطرية','cat.organic':'عضوي','cat.organicDesc':'بدون كيماويات',
    'cat.daily':'طازج يوميًا','cat.dailyDesc':'يُقطف كل صباح','cat.seasonal':'موسمي','cat.seasonalDesc':'أفضل الفصل',
    'products.eyebrow':'الأكثر طلبًا','products.title':'منتجات مختارة لك','products.viewAll':'عرض كل المنتجات',
    'filter.all':'الكل',
    'deals.eyebrow':'عروض اليوم','deals.title':'صفقات البرق لا تفوّتها','deals.subtitle':'خصومات حتى 40% تنتهي قريبًا',
    'countdown.hours':'ساعة','countdown.minutes':'دقيقة','countdown.seconds':'ثانية',
    'why.eyebrow':'لماذا نحن','why.title':'تجربة تسوق لا مثيل لها',
    'why.f1t':'توصيل سريع','why.f1d':'خلال ساعتين لجميع المناطق',
    'why.f2t':'100% عضوي','why.f2d':'منتجات معتمدة وموثوقة',
    'why.f3t':'طازج يوميًا','why.f3d':'يُقطف صباح كل يوم',
    'why.f4t':'دفع آمن','why.f4d':'حماية كاملة لبياناتك',
    'why.f5t':'ضمان استرجاع الأموال','why.f5d':'رضاك هو أولويتنا',
    'why.f6t':'دعم على مدار الساعة','why.f6d':'فريقنا دائمًا بجانبك',
    'stat1.label':'عميل سعيد','stat2.label':'منتج متوفر','stat3.label':'طلب يومي','stat4.label':'تقييم إيجابي',
    'reviews.eyebrow':'آراء العملاء','reviews.title':'ماذا يقول عملاؤنا',
    'gallery.eyebrow':'من مزارعنا','gallery.title':'معرض الصور',
    'blog.eyebrow':'المدونة','blog.title':'مقالات ونصائح صحية',
    'blog.cat1':'أسلوب حياة صحي','blog.post1':'5 عادات غذائية صحية تبدأ اليوم',
    'blog.cat2':'فوائد الغذاء العضوي','blog.post2':'لماذا يستحق الطعام العضوي الفرق في السعر',
    'blog.cat3':'دليل الفواكه الموسمية','blog.post3':'أفضل فواكه الصيف وفوائدها',
    'blog.cat4':'وصفات صحية','blog.post4':'3 وصفات سريعة بالخضار الطازج',
    'blog.readMore':'اقرأ المزيد',
    'newsletter.title':'انضم لقائمتنا البريدية','newsletter.subtitle':'احصل على خصم 15% على أول طلب وأحدث العروض أسبوعيًا',
    'newsletter.placeholder':'بريدك الإلكتروني','newsletter.button':'اشترك الآن',
    'newsletter.errorInvalid':'يرجى إدخال بريد إلكتروني صحيح','newsletter.success':'تم الاشتراك بنجاح! تحقق من بريدك 🎉',
    'footer.about':'وجهتك الأولى للخضراوات والفواكه الطازجة والعضوية، نوصلها طازجة من المزرعة إلى بابك كل يوم.',
    'footer.quickLinks':'روابط سريعة','footer.categories':'الأقسام','footer.help':'مركز المساعدة',
    'footer.faq':'الأسئلة الشائعة','footer.contact':'تواصل معنا','footer.track':'تتبع الطلب',
    'footer.privacy':'سياسة الخصوصية','footer.terms':'الشروط والأحكام','footer.newsletter':'النشرة البريدية',
    'footer.newsletterText':'اشترك ليصلك كل جديد','footer.rights':'جميع الحقوق محفوظة',
    'toast.addedCart':'تمت الإضافة إلى السلة','toast.removedCart':'تمت الإزالة من السلة',
    'toast.addedWishlist':'تمت الإضافة إلى المفضلة','toast.removedWishlist':'تمت الإزالة من المفضلة',
    'toast.couponApplied':'تم تطبيق كود الخصم!','toast.couponInvalid':'كود الخصم غير صحيح',
    'toast.orderPlaced':'تم تأكيد طلبك بنجاح! 🎉','toast.loginSuccess':'تم تسجيل الدخول بنجاح',
    'toast.registerSuccess':'تم إنشاء الحساب بنجاح','toast.messageSent':'تم إرسال رسالتك بنجاح',
    'badge.new':'جديد','badge.best':'الأكثر مبيعًا','badge.organic':'عضوي',
    'unit.kg':'/ كجم',
    'page.shop':'المتجر','page.cart':'سلة التسوق','page.wishlist':'المفضلة','page.checkout':'إتمام الطلب',
    'page.about':'من نحن','page.blog':'المدونة','page.contact':'تواصل معنا','page.login':'تسجيل الدخول',
    'page.register':'إنشاء حساب','page.profile':'الملف الشخصي','page.track':'تتبع الطلب','page.faq':'الأسئلة الشائعة',
    'shop.searchLabel':'البحث','shop.searchPh':'ابحث عن منتج...','shop.categoriesLabel':'الأقسام','shop.priceLabel':'نطاق السعر',
    'shop.ratingLabel':'التقييم','shop.availLabel':'التوفر','shop.inStock':'متوفر فقط',
    'shop.sortLabel':'ترتيب حسب','shop.sortPopular':'الأكثر رواجًا','shop.sortLow':'السعر: من الأقل للأعلى',
    'shop.sortHigh':'السعر: من الأعلى للأقل','shop.sortRating':'الأعلى تقييمًا','shop.resultsFound':'منتج متوفر',
    'shop.noResults':'لا توجد منتجات مطابقة لبحثك',
    'pd.description':'الوصف','pd.specs':'المواصفات','pd.nutrition':'القيمة الغذائية','pd.reviews':'التقييمات',
    'pd.related':'منتجات ذات صلة','pd.addToCart':'أضف إلى السلة','pd.buyNow':'اشترِ الآن','pd.share':'شارك:',
    'pd.descText':'منتج طازج يُقطف يوميًا من مزارعنا المحلية، خالٍ من المواد الحافظة والكيماويات، ويتم تعبئته بعناية للحفاظ على جودته حتى وصوله إليك.',
    'cart.product':'المنتج','cart.price':'السعر','cart.qty':'الكمية','cart.total':'الإجمالي','cart.remove':'حذف',
    'cart.subtotal':'المجموع الفرعي','cart.shipping':'الشحن','cart.tax':'الضريبة','cart.grandTotal':'الإجمالي الكلي',
    'cart.couponPh':'أدخل كود الخصم','cart.apply':'تطبيق','cart.checkout':'إتمام الشراء','cart.continue':'متابعة التسوق',
    'cart.empty':'سلتك فارغة حاليًا','cart.emptyText':'أضف بعض المنتجات الطازجة لتبدأ التسوق',
    'wishlist.empty':'قائمة المفضلة فارغة','wishlist.emptyText':'أضف منتجاتك المفضلة لتجدها هنا لاحقًا',
    'checkout.billing':'بيانات الفوترة','checkout.shipping':'عنوان الشحن','checkout.payment':'طريقة الدفع',
    'checkout.summary':'ملخص الطلب','checkout.placeOrder':'تأكيد الطلب','checkout.fullName':'الاسم الكامل',
    'checkout.email':'البريد الإلكتروني','checkout.phone':'رقم الهاتف','checkout.address':'العنوان بالتفصيل',
    'checkout.city':'المدينة','checkout.cod':'الدفع عند الاستلام','checkout.card':'بطاقة ائتمان','checkout.wallet':'محفظة إلكترونية',
    'form.required':'هذا الحقل مطلوب','form.invalidEmail':'بريد إلكتروني غير صالح','form.invalidPhone':'رقم هاتف غير صالح',
    'about.title':'قصتنا','about.text':'بدأنا رحلتنا عام 2018 بحلم بسيط: توصيل أجود أنواع الخضراوات والفواكه الطازجة مباشرة من المزارع المحلية إلى منازل الأسر في كل مكان. اليوم نفخر بخدمة آلاف العملاء يوميًا مع الحفاظ على معاييرنا العالية في الجودة والاستدامة.',
    'contact.title':'تواصل معنا','contact.subtitle':'يسعدنا الرد على استفساراتك في أي وقت',
    'contact.address':'العنوان','contact.addressValue':'القاهرة، مصر','contact.phone':'الهاتف','contact.email':'البريد الإلكتروني',
    'contact.hours':'ساعات العمل','contact.hoursValue':'يوميًا من 8 صباحًا حتى 11 مساءً',
    'contact.name':'الاسم','contact.message':'رسالتك','contact.send':'إرسال الرسالة',
    'login.title':'تسجيل الدخول','login.subtitle':'مرحبًا بعودتك، سعداء برؤيتك مجددًا',
    'login.email':'البريد الإلكتروني','login.password':'كلمة المرور','login.button':'دخول',
    'login.noAccount':'ليس لديك حساب؟','login.createOne':'أنشئ حسابًا',
    'register.title':'إنشاء حساب جديد','register.subtitle':'انضم إلينا واستمتع بعروض حصرية',
    'register.button':'إنشاء الحساب','register.haveAccount':'لديك حساب بالفعل؟','register.login':'سجل الدخول',
    'profile.title':'الملف الشخصي','profile.orders':'طلباتي','profile.settings':'الإعدادات','profile.logout':'تسجيل الخروج',
    'track.title':'تتبع طلبك','track.subtitle':'أدخل رقم الطلب لمعرفة حالته','track.orderNum':'رقم الطلب','track.search':'تتبع',
    'track.s1':'تم الطلب','track.s2':'قيد التجهيز','track.s3':'في الطريق','track.s4':'تم التوصيل',
    'faq.title':'الأسئلة الشائعة',
    '404.title':'الصفحة غير موجودة','404.text':'يبدو أن هذه الصفحة قد قُطفت من الشجرة! جرّب العودة للرئيسية.',
    '404.back':'العودة للرئيسية',
    'breadcrumb.home':'الرئيسية',
  },
  en: {
    'meta.title':'MyFarm | Fresh Fruits & Vegetables','loading.text':'Preparing your fresh basket...',
    'nav.home':'Home','nav.shop':'Shop','nav.categories':'Categories','nav.about':'About','nav.blog':'Blog','nav.contact':'Contact',
    'brand.name':'MyFarm','search.placeholder':'Search tomato, apple, herbs...',
    'hero.eyebrow':'From Our Farm To Your Table','hero.title':'Fresh Fruits & Vegetables Delivered To Your Door',
    'hero.subtitle':'100% organic produce, picked daily and delivered the same day — straight from local farmers to your home.',
    'hero.shopNow':'Shop Now','hero.explore':'Explore Categories',
    'stats.customers':'Happy Customers','stats.products':'Fresh Products','stats.reviews':'Positive Reviews',
    'categories.eyebrow':'Shop By Category','categories.title':'Featured Categories',
    'cat.vegetables':'Vegetables','cat.vegetablesDesc':'Fresh daily','cat.fruits':'Fruits','cat.fruitsDesc':'Sweet & natural',
    'cat.herbs':'Herbs','cat.herbsDesc':'Aromatic flavors','cat.organic':'Organic','cat.organicDesc':'No chemicals',
    'cat.daily':'Fresh Daily','cat.dailyDesc':'Picked every morning','cat.seasonal':'Seasonal','cat.seasonalDesc':'Best of season',
    'products.eyebrow':'Best Sellers','products.title':'Handpicked For You','products.viewAll':'View All Products',
    'filter.all':'All',
    'deals.eyebrow':"Today's Deals",'deals.title':"Don't Miss Flash Sales",'deals.subtitle':'Up to 40% off, ending soon',
    'countdown.hours':'Hours','countdown.minutes':'Min','countdown.seconds':'Sec',
    'why.eyebrow':'Why Choose Us','why.title':'An Unmatched Shopping Experience',
    'why.f1t':'Fast Delivery','why.f1d':'Within 2 hours, all areas',
    'why.f2t':'100% Organic','why.f2d':'Certified & trusted produce',
    'why.f3t':'Fresh Every Day','why.f3d':'Picked every morning',
    'why.f4t':'Secure Payment','why.f4d':'Your data fully protected',
    'why.f5t':'Money Back Guarantee','why.f5d':'Your satisfaction, our priority',
    'why.f6t':'24/7 Support','why.f6d':'Our team is always with you',
    'stat1.label':'Happy Customers','stat2.label':'Products Available','stat3.label':'Daily Orders','stat4.label':'Positive Reviews',
    'reviews.eyebrow':'Customer Reviews','reviews.title':'What Our Customers Say',
    'gallery.eyebrow':'From Our Farms','gallery.title':'Photo Gallery',
    'blog.eyebrow':'Blog','blog.title':'Articles & Healthy Tips',
    'blog.cat1':'Healthy Lifestyle','blog.post1':'5 Healthy Eating Habits To Start Today',
    'blog.cat2':'Benefits of Organic Food','blog.post2':"Why Organic Food Is Worth The Price Difference",
    'blog.cat3':'Seasonal Fruits Guide','blog.post3':'Best Summer Fruits & Their Benefits',
    'blog.cat4':'Healthy Recipes','blog.post4':'3 Quick Recipes With Fresh Vegetables',
    'blog.readMore':'Read More',
    'newsletter.title':'Join Our Newsletter','newsletter.subtitle':'Get 15% off your first order plus weekly deals',
    'newsletter.placeholder':'Your email address','newsletter.button':'Subscribe',
    'newsletter.errorInvalid':'Please enter a valid email address','newsletter.success':'Subscribed successfully! Check your inbox 🎉',
    'footer.about':'Your first destination for fresh, organic fruits and vegetables — delivered from the farm to your door every day.',
    'footer.quickLinks':'Quick Links','footer.categories':'Categories','footer.help':'Help Center',
    'footer.faq':'FAQ','footer.contact':'Contact Us','footer.track':'Track Order',
    'footer.privacy':'Privacy Policy','footer.terms':'Terms & Conditions','footer.newsletter':'Newsletter',
    'footer.newsletterText':"Subscribe for the latest updates",'footer.rights':'All rights reserved',
    'toast.addedCart':'Added to cart','toast.removedCart':'Removed from cart',
    'toast.addedWishlist':'Added to wishlist','toast.removedWishlist':'Removed from wishlist',
    'toast.couponApplied':'Coupon applied successfully!','toast.couponInvalid':'Invalid coupon code',
    'toast.orderPlaced':'Your order has been placed! 🎉','toast.loginSuccess':'Logged in successfully',
    'toast.registerSuccess':'Account created successfully','toast.messageSent':'Your message has been sent',
    'badge.new':'New','badge.best':'Best Seller','badge.organic':'Organic',
    'unit.kg':'/ kg',
    'page.shop':'Shop','page.cart':'Shopping Cart','page.wishlist':'Wishlist','page.checkout':'Checkout',
    'page.about':'About Us','page.blog':'Blog','page.contact':'Contact Us','page.login':'Login',
    'page.register':'Register','page.profile':'My Profile','page.track':'Track Order','page.faq':'FAQ',
    'shop.searchLabel':'Search','shop.searchPh':'Search products...','shop.categoriesLabel':'Categories','shop.priceLabel':'Price Range',
    'shop.ratingLabel':'Rating','shop.availLabel':'Availability','shop.inStock':'In stock only',
    'shop.sortLabel':'Sort by','shop.sortPopular':'Most Popular','shop.sortLow':'Price: Low to High',
    'shop.sortHigh':'Price: High to Low','shop.sortRating':'Top Rated','shop.resultsFound':'products found',
    'shop.noResults':'No products match your search',
    'pd.description':'Description','pd.specs':'Specifications','pd.nutrition':'Nutrition Facts','pd.reviews':'Reviews',
    'pd.related':'Related Products','pd.addToCart':'Add to Cart','pd.buyNow':'Buy Now','pd.share':'Share:',
    'pd.descText':'Fresh produce picked daily from our local farms, free of preservatives and chemicals, carefully packed to preserve quality until it reaches you.',
    'cart.product':'Product','cart.price':'Price','cart.qty':'Qty','cart.total':'Total','cart.remove':'Remove',
    'cart.subtotal':'Subtotal','cart.shipping':'Shipping','cart.tax':'Tax','cart.grandTotal':'Grand Total',
    'cart.couponPh':'Enter coupon code','cart.apply':'Apply','cart.checkout':'Proceed to Checkout','cart.continue':'Continue Shopping',
    'cart.empty':'Your cart is empty','cart.emptyText':'Add some fresh products to get started',
    'wishlist.empty':'Your wishlist is empty','wishlist.emptyText':'Save your favorite products to find them here later',
    'checkout.billing':'Billing Information','checkout.shipping':'Shipping Address','checkout.payment':'Payment Method',
    'checkout.summary':'Order Summary','checkout.placeOrder':'Place Order','checkout.fullName':'Full Name',
    'checkout.email':'Email Address','checkout.phone':'Phone Number','checkout.address':'Full Address',
    'checkout.city':'City','checkout.cod':'Cash on Delivery','checkout.card':'Credit Card','checkout.wallet':'E-Wallet',
    'form.required':'This field is required','form.invalidEmail':'Invalid email address','form.invalidPhone':'Invalid phone number',
    'about.title':'Our Story','about.text':'We started our journey in 2018 with a simple dream: deliver the finest fresh fruits and vegetables straight from local farms to households everywhere. Today we proudly serve thousands of customers daily while keeping our high standards of quality and sustainability.',
    'contact.title':'Contact Us','contact.subtitle':"We'd love to hear from you anytime",
    'contact.address':'Address','contact.addressValue':'Cairo, Egypt','contact.phone':'Phone','contact.email':'Email',
    'contact.hours':'Working Hours','contact.hoursValue':'Daily from 8 AM to 11 PM',
    'contact.name':'Name','contact.message':'Your Message','contact.send':'Send Message',
    'login.title':'Login','login.subtitle':"Welcome back, we're happy to see you again",
    'login.email':'Email Address','login.password':'Password','login.button':'Login',
    'login.noAccount':"Don't have an account?",'login.createOne':'Create one',
    'register.title':'Create Account','register.subtitle':'Join us and enjoy exclusive offers',
    'register.button':'Create Account','register.haveAccount':'Already have an account?','register.login':'Login',
    'profile.title':'My Profile','profile.orders':'My Orders','profile.settings':'Settings','profile.logout':'Log Out',
    'track.title':'Track Your Order','track.subtitle':'Enter your order number to check status','track.orderNum':'Order Number','track.search':'Track',
    'track.s1':'Order Placed','track.s2':'Processing','track.s3':'On The Way','track.s4':'Delivered',
    'faq.title':'Frequently Asked Questions',
    '404.title':'Page Not Found','404.text':'Looks like this page got picked off the tree! Try heading back home.',
    '404.back':'Back To Home',
    'breadcrumb.home':'Home',
  }
};
function t(key) { return (I18N[state.lang] && I18N[state.lang][key]) || key; }
function pname(key) { return PRODUCT_NAMES[state.lang][key] || key; }

/* ---------------------------------------------------------
   4. TOASTS
--------------------------------------------------------- */
function showToast(msg, type = 'success') {
  const el = document.createElement('div');
  el.className = `toast${type === 'error' ? ' error' : ''}`;
  el.innerHTML = `<span>${type === 'error' ? '⚠️' : '✅'}</span><span>${msg}</span>`;
  $('#toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3800);
}

/* ---------------------------------------------------------
   5. THEME + LANGUAGE
--------------------------------------------------------- */
function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  store.set('mf_theme', state.theme);
}
function applyLang() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  $('#lang-label').textContent = state.lang === 'ar' ? 'EN' : 'AR';
  $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  store.set('mf_lang', state.lang);
  document.title = t('meta.title');
}
$('#theme-toggle').addEventListener('click', () => { state.theme = state.theme === 'light' ? 'dark' : 'light'; applyTheme(); });
$('#lang-toggle').addEventListener('click', () => { state.lang = state.lang === 'ar' ? 'en' : 'ar'; applyLang(); renderRoute(); refreshBadges(); });

/* ---------------------------------------------------------
   6. HEADER: sticky, hamburger, search
--------------------------------------------------------- */
window.addEventListener('scroll', () => {
  $('#site-header').classList.toggle('scrolled', window.scrollY > 40);
  $('#back-to-top').classList.toggle('show', window.scrollY > 500);
  const h = document.documentElement.scrollHeight - window.innerHeight;
  $('#scroll-progress-fill').style.width = h > 0 ? `${(window.scrollY / h) * 100}%` : '0%';
}, { passive: true });

$('#hamburger').addEventListener('click', () => {
  $('#hamburger').classList.toggle('open');
  $('#mobile-menu').classList.toggle('open');
});
$$('#mobile-menu a').forEach(a => a.addEventListener('click', () => {
  $('#hamburger').classList.remove('open'); $('#mobile-menu').classList.remove('open');
}));

$('#search-toggle').addEventListener('click', () => { $('#search-panel').classList.add('open'); $('#search-input').focus(); });
$('#search-close').addEventListener('click', () => $('#search-panel').classList.remove('open'));
$('#search-input').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  const results = $('#search-results');
  results.innerHTML = '';
  if (!q) return;
  const matches = PRODUCTS.filter(p => pname(p.key).toLowerCase().includes(q) || p.key.includes(q)).slice(0, 6);
  if (!matches.length) { results.innerHTML = `<p style="padding:10px;color:var(--text-soft)">${t('shop.noResults')}</p>`; return; }
  matches.forEach(p => {
    const row = document.createElement('a');
    row.href = `#/product/${p.id}`; row.className = 'search-result-item';
    const img = document.createElement('img'); img.src = p.img; safeImg(img, p.emoji);
    row.appendChild(img);
    row.innerHTML += `<div><strong>${pname(p.key)}</strong><div style="font-size:12px;color:var(--text-soft)">${fmtPrice(p.price, state.lang)}</div></div>`;
    row.addEventListener('click', () => $('#search-panel').classList.remove('open'));
    results.appendChild(row);
  });
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { $('#search-panel').classList.remove('open'); closeModal(); closeLightbox(); } });

$('#back-to-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ripple effect for .ripple buttons */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.ripple');
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const ripple = document.createElement('span');
  const size = Math.max(rect.width, rect.height);
  ripple.className = 'ripple-effect';
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
  ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 650);
});

/* ---------------------------------------------------------
   7. CART / WISHLIST LOGIC
--------------------------------------------------------- */
function persistCart() { store.set('mf_cart', state.cart); }
function persistWishlist() { store.set('mf_wishlist', state.wishlist); }

function addToCart(id, qty = 1) {
  const item = state.cart.find(c => c.id === id);
  if (item) item.qty += qty; else state.cart.push({ id, qty });
  persistCart(); refreshBadges(); showToast(t('toast.addedCart'));
  if (state.route.startsWith('/cart')) renderRoute();
}
function removeFromCart(id) {
  state.cart = state.cart.filter(c => c.id !== id);
  persistCart(); refreshBadges(); showToast(t('toast.removedCart'), 'error'); renderRoute();
}
function setCartQty(id, qty) {
  const item = state.cart.find(c => c.id === id);
  if (!item) return;
  item.qty = Math.max(1, qty);
  persistCart(); refreshBadges(); renderRoute();
}
function toggleWishlist(id) {
  const idx = state.wishlist.indexOf(id);
  if (idx > -1) { state.wishlist.splice(idx, 1); showToast(t('toast.removedWishlist'), 'error'); }
  else { state.wishlist.push(id); showToast(t('toast.addedWishlist')); }
  persistWishlist(); refreshBadges();
  $$(`.card-icon-btn.wish[data-id="${id}"]`).forEach(b => b.classList.toggle('active', idx === -1));
  if (state.route.startsWith('/wishlist')) renderRoute();
}
function refreshBadges() {
  $('#cart-count').textContent = state.cart.reduce((s, c) => s + c.qty, 0);
  $('#wishlist-count').textContent = state.wishlist.length;
}
function cartSubtotal() {
  return state.cart.reduce((sum, c) => { const p = PRODUCTS.find(pp => pp.id === c.id); return sum + (p ? p.price * c.qty : 0); }, 0);
}

/* ---------------------------------------------------------
   8. PRODUCT CARD RENDERING
--------------------------------------------------------- */
function ratingStars(rating) {
  const full = Math.round(rating);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}
function productCardHTML(p) {
  const inWishlist = state.wishlist.includes(p.id);
  const discount = p.old ? Math.round(((p.old - p.price) / p.old) * 100) : 0;
  return `
  <article class="product-card" data-id="${p.id}">
    <div class="product-media">
      <a data-route="/product/${p.id}" href="#/product/${p.id}">
        <img data-src="${p.img}" alt="${pname(p.key)}" class="lazy-img">
      </a>
      <div class="badges">
        ${discount ? `<span class="badge-pill badge-discount">-${discount}%</span>` : ''}
        ${p.organic ? `<span class="badge-pill badge-organic">${t('badge.organic')}</span>` : ''}
        ${p.isNew ? `<span class="badge-pill badge-new">${t('badge.new')}</span>` : ''}
        ${p.best ? `<span class="badge-pill badge-best">${t('badge.best')}</span>` : ''}
      </div>
      <div class="card-actions">
        <button class="card-icon-btn wish ${inWishlist ? 'active' : ''}" data-id="${p.id}" data-action="wishlist" aria-label="wishlist">${inWishlist ? '❤️' : '🤍'}</button>
        <button class="card-icon-btn" data-id="${p.id}" data-action="quickview" aria-label="quick view">👁️</button>
      </div>
    </div>
    <div class="product-info">
      <h3>${pname(p.key)}</h3>
      <div class="product-rating"><span class="stars">${ratingStars(p.rating)}</span><span>${p.rating} (${p.reviews})</span></div>
      <div class="price-row">
        <span class="price">${fmtPrice(p.price, state.lang)}</span>
        ${p.old ? `<span class="old-price">${fmtPrice(p.old, state.lang)}</span>` : ''}
      </div>
    </div>
    <div class="product-footer">
      <div class="qty-selector" data-id="${p.id}">
        <button data-action="dec">−</button><span>1</span><button data-action="inc">+</button>
      </div>
      <button class="add-cart-btn" data-id="${p.id}" data-action="addcart">🛒 <span>${t('pd.addToCart')}</span></button>
    </div>
  </article>`;
}
function lazyLoadImages(container) {
  const imgs = $$('.lazy-img', container);
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        safeImg(img, '🥗');
        obs.unobserve(img);
      }
    });
  }, { rootMargin: '200px' });
  imgs.forEach(img => io.observe(img));
}
function bindProductCardEvents(container) {
  container.addEventListener('click', (e) => {
    const qtyWrap = e.target.closest('.qty-selector');
    if (qtyWrap && e.target.dataset.action) {
      const span = $('span', qtyWrap);
      let val = parseInt(span.textContent, 10);
      if (e.target.dataset.action === 'inc') val++;
      if (e.target.dataset.action === 'dec') val = Math.max(1, val - 1);
      span.textContent = val;
      return;
    }
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = parseInt(btn.dataset.id, 10);
    if (btn.dataset.action === 'addcart') {
      const card = btn.closest('.product-card');
      const qty = card ? parseInt($('.qty-selector span', card).textContent, 10) : 1;
      addToCart(id, qty);
    } else if (btn.dataset.action === 'wishlist') {
      toggleWishlist(id);
    } else if (btn.dataset.action === 'quickview') {
      openQuickView(id);
    }
  });
}

/* ---------------------------------------------------------
   9. QUICK VIEW MODAL
--------------------------------------------------------- */
function openQuickView(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const modal = $('#quick-view-modal');
  modal.innerHTML = `
    <button class="modal-close" id="qv-close">✕</button>
    <div class="qv-grid">
      <img src="${p.img}" alt="${pname(p.key)}">
      <div class="qv-info">
        <div class="product-rating"><span class="stars">${ratingStars(p.rating)}</span><span>${p.rating} (${p.reviews})</span></div>
        <h2 style="font-family:var(--font-display);margin:0;">${pname(p.key)}</h2>
        <div class="price-row"><span class="price" style="font-size:24px;">${fmtPrice(p.price, state.lang)}</span>${p.old ? `<span class="old-price">${fmtPrice(p.old, state.lang)}</span>` : ''}</div>
        <p style="color:var(--text-soft);line-height:1.7;">${t('pd.descText')}</p>
        <div class="qty-selector" data-id="${p.id}" style="width:fit-content;"><button data-action="dec">−</button><span>1</span><button data-action="inc">+</button></div>
        <div style="display:flex;gap:10px;margin-top:10px;">
          <button class="btn btn-primary ripple" data-action="addcart" data-id="${p.id}">🛒 ${t('pd.addToCart')}</button>
          <a href="#/product/${p.id}" data-route="/product/${p.id}" class="btn btn-outline" id="qv-viewmore">${t('pd.related')}</a>
        </div>
      </div>
    </div>`;
  bindProductCardEvents(modal);
  $('#qv-close').addEventListener('click', closeModal);
  $('#qv-viewmore').addEventListener('click', closeModal);
  $('#modal-overlay').classList.add('open');
}
function closeModal() { $('#modal-overlay').classList.remove('open'); }
$('#modal-overlay').addEventListener('click', (e) => { if (e.target.id === 'modal-overlay') closeModal(); });

/* ---------------------------------------------------------
   10. LIGHTBOX (gallery)
--------------------------------------------------------- */
let lightboxIndex = 0;
function openLightbox(idx) {
  lightboxIndex = idx;
  $('#lightbox-img').src = GALLERY[idx];
  $('#lightbox').classList.add('open');
}
function closeLightbox() { $('#lightbox').classList.remove('open'); }
function shiftLightbox(dir) {
  lightboxIndex = (lightboxIndex + dir + GALLERY.length) % GALLERY.length;
  $('#lightbox-img').src = GALLERY[lightboxIndex];
}
$('#lightbox-close').addEventListener('click', closeLightbox);
$('#lightbox-prev').addEventListener('click', () => shiftLightbox(-1));
$('#lightbox-next').addEventListener('click', () => shiftLightbox(1));
$('#lightbox').addEventListener('click', (e) => { if (e.target.id === 'lightbox') closeLightbox(); });

/* ---------------------------------------------------------
   11. HOME PAGE DYNAMIC SECTIONS
--------------------------------------------------------- */
function renderCategories() {
  const grid = $('#category-grid');
  grid.innerHTML = CATEGORIES.map(c => `
    <div class="category-card reveal" data-cat="${c.id}">
      <span class="cat-icon">${c.icon}</span>
      <h3>${t(c.nameKey)}</h3>
      <p>${t(c.descKey)}</p>
    </div>`).join('');
  $$('.category-card', grid).forEach(card => card.addEventListener('click', () => {
    state.shop.cats = [card.dataset.cat]; navigate('/shop');
  }));
  observeReveals(grid);
}
function renderHomeFilterChips() {
  const wrap = $('#home-filter-chips');
  const cats = ['all', ...CATEGORIES.map(c => c.id)];
  wrap.innerHTML = cats.map((c, i) => `<button class="chip ${i === 0 ? 'active' : ''}" data-cat="${c}">${c === 'all' ? t('filter.all') : t('cat.' + c)}</button>`).join('');
  wrap.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip'); if (!chip) return;
    $$('.chip', wrap).forEach(c => c.classList.remove('active')); chip.classList.add('active');
    renderProductGrid(chip.dataset.cat);
  });
}
function renderProductGrid(cat = 'all') {
  const grid = $('#product-grid');
  const list = (cat === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.cat === cat)).slice(0, 8);
  grid.innerHTML = list.map(productCardHTML).join('');
  lazyLoadImages(grid);
}
function renderDeals() {
  const grid = $('#deal-grid');
  grid.innerHTML = DEALS.map(p => `
    <div class="deal-card reveal">
      <span class="badge-pill badge-discount">-${p.dealPercent}%</span>
      <img data-src="${p.img}" class="lazy-img" alt="${pname(p.key)}">
      <h4>${pname(p.key)}</h4>
      <div class="price-row" style="justify-content:center;"><span class="price">${fmtPrice(p.price, state.lang)}</span><span class="old-price">${fmtPrice(p.old || p.price * 1.3, state.lang)}</span></div>
      <div class="deal-progress"><span style="width:${40 + p.id * 7}%"></span></div>
      <button class="add-cart-btn" data-action="addcart" data-id="${p.id}">🛒 ${t('pd.addToCart')}</button>
    </div>`).join('');
  lazyLoadImages(grid); observeReveals(grid);
}
function renderFeatures() {
  const grid = $('#feature-grid');
  const items = [
    ['🚚','why.f1t','why.f1d'], ['🌱','why.f2t','why.f2d'], ['📅','why.f3t','why.f3d'],
    ['🔒','why.f4t','why.f4d'], ['💰','why.f5t','why.f5d'], ['🎧','why.f6t','why.f6d']
  ];
  grid.innerHTML = items.map(([icon, tk, dk]) => `
    <div class="feature-card reveal"><span class="f-icon">${icon}</span><h3>${t(tk)}</h3><p>${t(dk)}</p></div>`).join('');
  observeReveals(grid);
}
function renderStatsBand() {
  const grid = $('#stats-grid');
  const items = [[5000,'stat1.label'],[350,'stat2.label'],[120,'stat3.label'],[98,'stat4.label']];
  grid.innerHTML = items.map(([num, key]) => `
    <div class="stat-item reveal"><span class="counter" data-count="${num}">0</span><p>${t(key)}</p></div>`).join('');
  observeReveals(grid);
  observeCounters(grid);
}
let reviewIndex = 0;
function renderReviews() {
  const track = document.createElement('div'); track.className = 'review-track'; track.id = 'review-track';
  track.innerHTML = REVIEWS.map(r => `
    <div class="review-card">
      <img data-src="${r.img}" class="lazy-img" alt="${r.name[state.lang]}">
      <div class="stars">${ratingStars(r.rating)}</div>
      <p>"${r.text[state.lang]}"</p>
      <h4>${r.name[state.lang]}</h4>
    </div>`).join('');
  const slider = $('#review-slider'); slider.innerHTML = ''; slider.appendChild(track);
  lazyLoadImages(track);
  const dots = $('#review-dots');
  dots.innerHTML = REVIEWS.map((_, i) => `<span data-i="${i}" class="${i === 0 ? 'active' : ''}"></span>`).join('');
  reviewIndex = 0; updateReviewSlider();
  dots.onclick = (e) => { const d = e.target.closest('span'); if (!d) return; reviewIndex = parseInt(d.dataset.i, 10); updateReviewSlider(); };
}
function updateReviewSlider() {
  const track = $('#review-track'); if (!track) return;
  track.style.transform = `translateX(${state.lang === 'ar' ? '' : '-'}${reviewIndex * 100 * (state.lang === 'ar' ? 1 : 1)}%)`;
  track.style.transform = state.lang === 'ar' ? `translateX(${reviewIndex * 100}%)` : `translateX(-${reviewIndex * 100}%)`;
  $$('#review-dots span').forEach((d, i) => d.classList.toggle('active', i === reviewIndex));
}
$('#review-prev').addEventListener('click', () => { reviewIndex = (reviewIndex - 1 + REVIEWS.length) % REVIEWS.length; updateReviewSlider(); });
$('#review-next').addEventListener('click', () => { reviewIndex = (reviewIndex + 1) % REVIEWS.length; updateReviewSlider(); });
let reviewAutoplay = setInterval(() => { reviewIndex = (reviewIndex + 1) % REVIEWS.length; updateReviewSlider(); }, 6000);

function renderGallery() {
  const grid = $('#masonry-grid');
  grid.innerHTML = GALLERY.map((src, i) => `
    <div class="masonry-item reveal" data-i="${i}"><img data-src="${src}" class="lazy-img" alt="gallery ${i}"></div>`).join('');
  lazyLoadImages(grid); observeReveals(grid);
  $$('.masonry-item', grid).forEach(item => item.addEventListener('click', () => openLightbox(parseInt(item.dataset.i, 10))));
}
function renderBlog() {
  const grid = $('#blog-grid');
  grid.innerHTML = BLOG_POSTS.map(b => `
    <article class="blog-card reveal">
      <img data-src="${b.img}" class="lazy-img" alt="${t(b.titleKey)}">
      <div class="blog-body">
        <span class="blog-cat">${t(b.catKey)}</span>
        <h3>${t(b.titleKey)}</h3>
        <p>${t('pd.descText').slice(0, 90)}...</p>
        <div class="blog-meta">${b.date} · <a href="#/blog" data-route="/blog">${t('blog.readMore')} →</a></div>
      </div>
    </article>`).join('');
  lazyLoadImages(grid); observeReveals(grid);
}

/* ---------------------------------------------------------
   12. SCROLL REVEAL + COUNTERS (IntersectionObserver)
--------------------------------------------------------- */
function observeReveals(container = document) {
  const els = $$('.reveal', container);
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('in-view'); obs.unobserve(entry.target); } });
  }, { threshold: 0.15 });
  els.forEach(el => io.observe(el));
}
function animateCounter(el) {
  const target = parseInt(el.dataset.count, 10);
  const duration = 1600; let startTime = null;
  function step(ts) {
    if (!startTime) startTime = ts;
    const progress = Math.min((ts - startTime) / duration, 1);
    el.textContent = Math.floor(progress * target);
    if (progress < 1) requestAnimationFrame(step); else el.textContent = target;
  }
  requestAnimationFrame(step);
}
function observeCounters(container = document) {
  const els = $$('.counter', container);
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => { if (entry.isIntersecting) { animateCounter(entry.target); obs.unobserve(entry.target); } });
  }, { threshold: 0.4 });
  els.forEach(el => io.observe(el));
}

/* ---------------------------------------------------------
   13. COUNTDOWN TIMER (daily deals)
--------------------------------------------------------- */
function startCountdown() {
  let target = Date.now() + (5 * 3600 + 24 * 60 + 10) * 1000; // ~5h24m from load
  function tick() {
    let diff = Math.max(0, target - Date.now());
    if (diff <= 0) { target = Date.now() + 6 * 3600 * 1000; diff = 6 * 3600 * 1000; }
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    if ($('#cd-hours')) {
      $('#cd-hours').textContent = String(h).padStart(2, '0');
      $('#cd-minutes').textContent = String(m).padStart(2, '0');
      $('#cd-seconds').textContent = String(s).padStart(2, '0');
    }
  }
  tick(); setInterval(tick, 1000);
}

/* ---------------------------------------------------------
   14. NEWSLETTER VALIDATION
--------------------------------------------------------- */
function isValidEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
$('#newsletter-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('#newsletter-email'); const err = $('#newsletter-error');
  if (!isValidEmail(input.value.trim())) { err.textContent = t('newsletter.errorInvalid'); return; }
  err.textContent = ''; input.value = ''; showToast(t('newsletter.success'));
});
$('#footer-newsletter-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('input', e.target);
  if (!isValidEmail(input.value.trim())) { showToast(t('newsletter.errorInvalid'), 'error'); return; }
  input.value = ''; showToast(t('newsletter.success'));
});

/* ---------------------------------------------------------
   15. FLOATING PRODUCE PARALLAX (mouse move)
--------------------------------------------------------- */
const heroEl = $('#hero');
if (heroEl) {
  heroEl.addEventListener('mousemove', (e) => {
    const rect = heroEl.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    $$('.fp', heroEl).forEach((el, i) => {
      const depth = (i % 4 + 1) * 6;
      el.style.transform = `translate(${x * depth}px, ${y * depth}px)`;
    });
  });
}

/* ---------------------------------------------------------
   16. ROUTER (hash-based SPA for secondary pages)
--------------------------------------------------------- */
function navigate(path) { location.hash = `#${path}`; }
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-route]');
  if (!link) return;
  // let normal hash navigation happen; just close overlays
  $('#mobile-menu').classList.remove('open'); $('#hamburger').classList.remove('open');
  $('#search-panel').classList.remove('open');
});

function currentPath() { return (location.hash || '#/').slice(1) || '/'; }

function setActiveNav(path) {
  $$('.nav-link').forEach(a => a.classList.toggle('active', a.dataset.route === path || (path === '/' && a.dataset.route === '/')));
}

function renderRoute() {
  const path = currentPath();
  state.route = path;
  const homeEl = $('#page-home'); const outlet = $('#page-outlet');
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });

  if (path === '/' || path === '') {
    homeEl.hidden = false; outlet.hidden = true;
    setActiveNav('/');
    return;
  }
  homeEl.hidden = true; outlet.hidden = false;
  setActiveNav(path.startsWith('/shop') ? '/shop' : path.startsWith('/about') ? '/about' : path.startsWith('/blog') ? '/blog' : path.startsWith('/contact') ? '/contact' : '');

  const [_, section, param] = path.split('/');
  let html = '';
  switch (section) {
    case 'shop': html = renderShopPage(); break;
    case 'product': html = renderProductDetailsPage(parseInt(param, 10)); break;
    case 'cart': html = renderCartPage(); break;
    case 'wishlist': html = renderWishlistPage(); break;
    case 'checkout': html = renderCheckoutPage(); break;
    case 'about': html = renderAboutPage(); break;
    case 'blog': html = renderBlogPage(); break;
    case 'contact': html = renderContactPage(); break;
    case 'login': html = renderLoginPage(); break;
    case 'register': html = renderRegisterPage(); break;
    case 'profile': html = renderProfilePage(); break;
    case 'track': html = renderTrackPage(); break;
    case 'faq': html = renderFaqPage(); break;
    default: html = render404Page();
  }
  outlet.innerHTML = `<div class="route-fade-enter">${html}</div>`;
  outlet.classList.remove('route-fade-enter'); void outlet.offsetWidth; outlet.classList.add('route-fade-enter');
  postRouteRender(section, param);
}
window.addEventListener('hashchange', renderRoute);

function breadcrumb(pageKey) {
  return `<div class="page-hero"><div class="container"><h1>${t(pageKey)}</h1><p class="breadcrumb"><a href="#/" data-route="/">${t('breadcrumb.home')}</a> / ${t(pageKey)}</p></div></div>`;
}

/* ----- SHOP PAGE ----- */
function renderShopPage() {
  const catsHtml = CATEGORIES.map(c => `<label><input type="checkbox" value="${c.id}" class="shop-cat-cb"> ${t(c.nameKey)}</label>`).join('');
  return `
  ${breadcrumb('page.shop')}
  <div class="container">
    <div class="shop-layout">
      <aside class="shop-sidebar">
        <div class="filter-group">
          <h4>${t('shop.searchLabel')}</h4>
          <input type="search" id="shop-search" placeholder="${t('shop.searchPh')}" style="width:100%;padding:10px 14px;border-radius:10px;border:1.5px solid var(--border);background:var(--surface-alt);color:var(--text);">
        </div>
        <div class="filter-group">
          <h4>${t('shop.categoriesLabel')}</h4>
          ${catsHtml}
        </div>
        <div class="filter-group">
          <h4>${t('shop.priceLabel')}</h4>
          <input type="range" min="1" max="5" step="0.1" value="5" id="shop-price" class="price-range">
          <div id="shop-price-val" style="font-size:13px;color:var(--text-soft);"></div>
        </div>
        <div class="filter-group">
          <h4>${t('shop.ratingLabel')}</h4>
          <label><input type="radio" name="rating" value="0" checked> ${t('filter.all')}</label>
          <label><input type="radio" name="rating" value="4.5"> 4.5+ ⭐</label>
          <label><input type="radio" name="rating" value="4"> 4.0+ ⭐</label>
        </div>
        <div class="filter-group">
          <h4>${t('shop.availLabel')}</h4>
          <label><input type="checkbox" id="shop-instock"> ${t('shop.inStock')}</label>
        </div>
      </aside>
      <div class="shop-main">
        <div class="shop-toolbar">
          <span id="shop-results-count"></span>
          <div style="display:flex;gap:12px;align-items:center;">
            <select id="shop-sort">
              <option value="popular">${t('shop.sortPopular')}</option>
              <option value="low">${t('shop.sortLow')}</option>
              <option value="high">${t('shop.sortHigh')}</option>
              <option value="rating">${t('shop.sortRating')}</option>
            </select>
            <div class="view-toggle-group">
              <button id="view-grid" class="active" aria-label="grid">▦</button>
              <button id="view-list" aria-label="list">☰</button>
            </div>
          </div>
        </div>
        <div class="product-grid" id="shop-product-grid"></div>
        <div class="pagination" id="shop-pagination"></div>
      </div>
    </div>
  </div>`;
}
function getFilteredProducts() {
  const s = state.shop;
  let list = PRODUCTS.filter(p => {
    if (s.search && !pname(p.key).toLowerCase().includes(s.search.toLowerCase()) && !p.key.includes(s.search.toLowerCase())) return false;
    if (s.cats.length && !s.cats.includes(p.cat)) return false;
    if (p.price > s.maxPrice) return false;
    if (s.rating && p.rating < s.rating) return false;
    return true;
  });
  if (s.sort === 'low') list.sort((a, b) => a.price - b.price);
  else if (s.sort === 'high') list.sort((a, b) => b.price - a.price);
  else if (s.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
  else list.sort((a, b) => b.reviews - a.reviews);
  return list;
}
function renderShopGrid() {
  const list = getFilteredProducts();
  const perPage = 8;
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  state.shop.page = Math.min(state.shop.page, totalPages);
  const start = (state.shop.page - 1) * perPage;
  const pageItems = list.slice(start, start + perPage);
  const grid = $('#shop-product-grid');
  grid.classList.toggle('list-view', state.shop.view === 'list');
  grid.innerHTML = pageItems.length ? pageItems.map(productCardHTML).join('') : `<p style="grid-column:1/-1;text-align:center;color:var(--text-soft);padding:40px 0;">${t('shop.noResults')}</p>`;
  lazyLoadImages(grid);
  $('#shop-results-count').textContent = `${list.length} ${t('shop.resultsFound')}`;
  const pag = $('#shop-pagination');
  pag.innerHTML = Array.from({ length: totalPages }, (_, i) => `<button data-p="${i + 1}" class="${state.shop.page === i + 1 ? 'active' : ''}">${i + 1}</button>`).join('');
  pag.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; state.shop.page = parseInt(b.dataset.p, 10); renderShopGrid(); };
}
function bindShopPageEvents() {
  $('#shop-search').value = state.shop.search;
  $('#shop-search').addEventListener('input', (e) => { state.shop.search = e.target.value; state.shop.page = 1; renderShopGrid(); });
  $$('.shop-cat-cb').forEach(cb => {
    cb.checked = state.shop.cats.includes(cb.value);
    cb.addEventListener('change', () => {
      state.shop.cats = $$('.shop-cat-cb').filter(c => c.checked).map(c => c.value);
      state.shop.page = 1; renderShopGrid();
    });
  });
  const priceSlider = $('#shop-price');
  const updatePriceLabel = () => { $('#shop-price-val').textContent = `${t('unit.kg')} ≤ ${fmtPrice(parseFloat(priceSlider.value), state.lang)}`; };
  priceSlider.addEventListener('input', () => { state.shop.maxPrice = parseFloat(priceSlider.value); updatePriceLabel(); renderShopGrid(); });
  updatePriceLabel();
  $$('input[name="rating"]').forEach(r => r.addEventListener('change', () => { state.shop.rating = parseFloat(r.value); renderShopGrid(); }));
  $('#shop-instock').addEventListener('change', () => renderShopGrid());
  $('#shop-sort').addEventListener('change', (e) => { state.shop.sort = e.target.value; renderShopGrid(); });
  $('#view-grid').addEventListener('click', () => { state.shop.view = 'grid'; $('#view-grid').classList.add('active'); $('#view-list').classList.remove('active'); renderShopGrid(); });
  $('#view-list').addEventListener('click', () => { state.shop.view = 'list'; $('#view-list').classList.add('active'); $('#view-grid').classList.remove('active'); renderShopGrid(); });
  $('#shop-product-grid').closest('.shop-main').parentElement.querySelector('.shop-main');
  bindProductCardEvents($('.shop-main'));
  renderShopGrid();
}

/* ----- PRODUCT DETAILS PAGE ----- */
function renderProductDetailsPage(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return render404Page();
  const related = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);
  return `
  ${breadcrumb('page.shop')}
  <div class="container">
    <div class="pd-layout">
      <div>
        <div class="pd-gallery-main"><img id="pd-main-img" src="${p.img}" alt="${pname(p.key)}"></div>
        <div class="pd-thumbs">
          ${[p.img, p.img, p.img].map((src, i) => `<img src="${src}" class="${i === 0 ? 'active' : ''}" data-src="${src}">`).join('')}
        </div>
      </div>
      <div class="pd-info">
        <div class="product-rating"><span class="stars">${ratingStars(p.rating)}</span><span>${p.rating} (${p.reviews} ${t('pd.reviews')})</span></div>
        <h1>${pname(p.key)}</h1>
        <div class="pd-price-row"><span class="price">${fmtPrice(p.price, state.lang)}</span>${p.old ? `<span class="old-price">${fmtPrice(p.old, state.lang)}</span>` : ''}</div>
        <p class="pd-desc">${t('pd.descText')}</p>
        <div class="pd-qty-row">
          <div class="qty-selector" data-id="${p.id}"><button data-action="dec">−</button><span>1</span><button data-action="inc">+</button></div>
        </div>
        <div class="pd-actions">
          <button class="btn btn-primary ripple" data-action="addcart" data-id="${p.id}">🛒 ${t('pd.addToCart')}</button>
          <button class="btn btn-outline ripple" id="pd-buy-now" data-id="${p.id}">${t('pd.buyNow')}</button>
          <button class="card-icon-btn wish ${state.wishlist.includes(p.id) ? 'active' : ''}" data-id="${p.id}" data-action="wishlist" style="box-shadow:var(--shadow-sm);">${state.wishlist.includes(p.id) ? '❤️' : '🤍'}</button>
        </div>
        <div class="share-buttons">
          <span style="color:var(--text-soft);font-size:13px;">${t('pd.share')}</span>
          <button class="card-icon-btn" style="box-shadow:var(--shadow-sm);">📘</button>
          <button class="card-icon-btn" style="box-shadow:var(--shadow-sm);">🐦</button>
          <button class="card-icon-btn" style="box-shadow:var(--shadow-sm);">💬</button>
        </div>
      </div>
    </div>

    <div class="pd-tabs">
      <div class="pd-tab active" data-tab="desc">${t('pd.description')}</div>
      <div class="pd-tab" data-tab="specs">${t('pd.specs')}</div>
      <div class="pd-tab" data-tab="nutrition">${t('pd.nutrition')}</div>
      <div class="pd-tab" data-tab="reviews">${t('pd.reviews')}</div>
    </div>
    <div id="pd-tab-content" style="margin-bottom:70px;min-height:120px;">
      <p style="color:var(--text-soft);line-height:1.8;max-width:760px;">${t('pd.descText')}</p>
    </div>

    <div class="section-head" style="text-align:${state.lang === 'ar' ? 'right' : 'left'};margin-bottom:24px;">
      <h2 style="font-size:26px;">${t('pd.related')}</h2>
    </div>
    <div class="product-grid" id="pd-related-grid">${related.map(productCardHTML).join('')}</div>
  </div>`;
}
function bindProductDetailsEvents(p) {
  lazyLoadImages(document);
  $$('.pd-thumbs img').forEach(th => th.addEventListener('click', () => {
    $$('.pd-thumbs img').forEach(t2 => t2.classList.remove('active')); th.classList.add('active');
    $('#pd-main-img').src = th.dataset.src;
  }));
  const tabContent = {
    desc: `<p style="color:var(--text-soft);line-height:1.8;max-width:760px;">${t('pd.descText')}</p>`,
    specs: `<table class="nutrition-table"><tr><td>${t('shop.categoriesLabel')}</td><td>${t('cat.' + p.cat)}</td></tr><tr><td>Origin</td><td>Local Farm</td></tr><tr><td>${t('badge.organic')}</td><td>${p.organic ? '✅' : '—'}</td></tr></table>`,
    nutrition: `<table class="nutrition-table"><tr><td>Calories</td><td>52 kcal / 100g</td></tr><tr><td>Carbs</td><td>14g</td></tr><tr><td>Fiber</td><td>2.4g</td></tr><tr><td>Vitamin C</td><td>8.4mg</td></tr></table>`,
    reviews: REVIEWS.slice(0, 3).map(r => `<div style="padding:14px 0;border-bottom:1px solid var(--border);"><strong>${r.name[state.lang]}</strong> <span class="stars">${ratingStars(r.rating)}</span><p style="color:var(--text-soft);margin:6px 0 0;">${r.text[state.lang]}</p></div>`).join('')
  };
  $$('.pd-tab').forEach(tab => tab.addEventListener('click', () => {
    $$('.pd-tab').forEach(t2 => t2.classList.remove('active')); tab.classList.add('active');
    $('#pd-tab-content').innerHTML = tabContent[tab.dataset.tab];
  }));
  $('#pd-buy-now')?.addEventListener('click', () => { addToCart(p.id, 1); navigate('/checkout'); });
  bindProductCardEvents($('#page-outlet'));
}

/* ----- CART PAGE ----- */
let couponApplied = false;
function renderCartPage() {
  if (!state.cart.length) {
    return `${breadcrumb('page.cart')}<div class="container"><div class="empty-state"><span class="emoji">🛒</span><h2>${t('cart.empty')}</h2><p>${t('cart.emptyText')}</p><a href="#/shop" data-route="/shop" class="btn btn-primary ripple" style="margin-top:20px;">${t('cart.continue')}</a></div></div>`;
  }
  const rows = state.cart.map(c => {
    const p = PRODUCTS.find(x => x.id === c.id); if (!p) return '';
    return `<tr data-id="${p.id}">
      <td><div class="cart-product"><img src="${p.img}" alt="${pname(p.key)}"><span>${pname(p.key)}</span></div></td>
      <td>${fmtPrice(p.price, state.lang)}</td>
      <td><div class="qty-selector" data-id="${p.id}"><button data-action="dec">−</button><span>${c.qty}</span><button data-action="inc">+</button></div></td>
      <td>${fmtPrice(p.price * c.qty, state.lang)}</td>
      <td><button class="cart-remove" data-id="${p.id}">🗑️</button></td>
    </tr>`;
  }).join('');
  const subtotal = cartSubtotal();
  const shipping = subtotal > 30 ? 0 : 3.5;
  const discount = couponApplied ? subtotal * 0.1 : 0;
  const tax = (subtotal - discount) * 0.08;
  const total = subtotal - discount + shipping + tax;
  return `
  ${breadcrumb('page.cart')}
  <div class="container">
    <div class="cart-layout">
      <div>
        <table class="cart-table">
          <thead><tr><th>${t('cart.product')}</th><th>${t('cart.price')}</th><th>${t('cart.qty')}</th><th>${t('cart.total')}</th><th></th></tr></thead>
          <tbody id="cart-tbody">${rows}</tbody>
        </table>
      </div>
      <aside class="summary-card">
        <h3>${t('checkout.summary')}</h3>
        <div class="coupon-row"><input type="text" id="coupon-input" placeholder="${t('cart.couponPh')}"><button class="btn btn-primary btn-sm" id="coupon-apply">${t('cart.apply')}</button></div>
        <div class="summary-row"><span>${t('cart.subtotal')}</span><span>${fmtPrice(subtotal, state.lang)}</span></div>
        ${couponApplied ? `<div class="summary-row"><span>Discount</span><span>-${fmtPrice(discount, state.lang)}</span></div>` : ''}
        <div class="summary-row"><span>${t('cart.shipping')}</span><span>${shipping === 0 ? 'Free' : fmtPrice(shipping, state.lang)}</span></div>
        <div class="summary-row"><span>${t('cart.tax')}</span><span>${fmtPrice(tax, state.lang)}</span></div>
        <div class="summary-row total"><span>${t('cart.grandTotal')}</span><span>${fmtPrice(total, state.lang)}</span></div>
        <a href="#/checkout" data-route="/checkout" class="btn btn-primary btn-block ripple" style="margin-top:16px;">${t('cart.checkout')}</a>
        <a href="#/shop" data-route="/shop" class="btn btn-outline btn-block ripple" style="margin-top:10px;">${t('cart.continue')}</a>
      </aside>
    </div>
  </div>`;
}
function bindCartPageEvents() {
  const tbody = $('#cart-tbody'); if (!tbody) return;
  tbody.addEventListener('click', (e) => {
    const qtyBtn = e.target.closest('.qty-selector button');
    if (qtyBtn) {
      const wrap = qtyBtn.closest('.qty-selector'); const id = parseInt(wrap.dataset.id, 10);
      const item = state.cart.find(c => c.id === id);
      setCartQty(id, qtyBtn.dataset.action === 'inc' ? item.qty + 1 : item.qty - 1);
      return;
    }
    const rmBtn = e.target.closest('.cart-remove');
    if (rmBtn) removeFromCart(parseInt(rmBtn.dataset.id, 10));
  });
  $('#coupon-apply')?.addEventListener('click', () => {
    const val = $('#coupon-input').value.trim().toUpperCase();
    if (val === 'FRESH10') { couponApplied = true; showToast(t('toast.couponApplied')); renderRoute(); }
    else showToast(t('toast.couponInvalid'), 'error');
  });
}

/* ----- WISHLIST PAGE ----- */
function renderWishlistPage() {
  if (!state.wishlist.length) {
    return `${breadcrumb('page.wishlist')}<div class="container"><div class="empty-state"><span class="emoji">🤍</span><h2>${t('wishlist.empty')}</h2><p>${t('wishlist.emptyText')}</p><a href="#/shop" data-route="/shop" class="btn btn-primary ripple" style="margin-top:20px;">${t('cart.continue')}</a></div></div>`;
  }
  const items = PRODUCTS.filter(p => state.wishlist.includes(p.id));
  return `${breadcrumb('page.wishlist')}<div class="container"><div class="product-grid">${items.map(productCardHTML).join('')}</div></div>`;
}

/* ----- CHECKOUT PAGE ----- */
function renderCheckoutPage() {
  const subtotal = cartSubtotal();
  const shipping = subtotal > 30 ? 0 : 3.5;
  const total = subtotal + shipping + subtotal * 0.08;
  return `
  ${breadcrumb('page.checkout')}
  <div class="container">
    <div class="cart-layout">
      <form class="form-card" id="checkout-form" novalidate>
        <h3>${t('checkout.billing')}</h3>
        <div class="form-grid">
          <div class="form-group"><label>${t('checkout.fullName')}</label><input name="fullName" required><span class="form-error"></span></div>
          <div class="form-group"><label>${t('checkout.email')}</label><input type="email" name="email" required><span class="form-error"></span></div>
        </div>
        <div class="form-grid">
          <div class="form-group"><label>${t('checkout.phone')}</label><input type="tel" name="phone" required><span class="form-error"></span></div>
          <div class="form-group"><label>${t('checkout.city')}</label><input name="city" required><span class="form-error"></span></div>
        </div>
        <div class="form-group"><label>${t('checkout.address')}</label><textarea name="address" rows="2" required></textarea><span class="form-error"></span></div>
        <h3>${t('checkout.payment')}</h3>
        <div class="payment-methods">
          <label><input type="radio" name="payment" value="cod" checked> 💵 ${t('checkout.cod')}</label>
          <label><input type="radio" name="payment" value="card"> 💳 ${t('checkout.card')}</label>
          <label><input type="radio" name="payment" value="wallet"> 📱 ${t('checkout.wallet')}</label>
        </div>
        <button type="submit" class="btn btn-primary btn-block ripple">${t('checkout.placeOrder')}</button>
      </form>
      <aside class="summary-card">
        <h3>${t('checkout.summary')}</h3>
        <div class="summary-row"><span>${t('cart.subtotal')}</span><span>${fmtPrice(subtotal, state.lang)}</span></div>
        <div class="summary-row"><span>${t('cart.shipping')}</span><span>${shipping === 0 ? 'Free' : fmtPrice(shipping, state.lang)}</span></div>
        <div class="summary-row total"><span>${t('cart.grandTotal')}</span><span>${fmtPrice(total, state.lang)}</span></div>
      </aside>
    </div>
  </div>`;
}
function bindCheckoutEvents() {
  const form = $('#checkout-form'); if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    ['fullName', 'email', 'phone', 'city', 'address'].forEach(name => {
      const input = form.elements[name];
      const errEl = input.closest('.form-group').querySelector('.form-error');
      if (!input.value.trim()) { errEl.textContent = t('form.required'); valid = false; }
      else if (name === 'email' && !isValidEmail(input.value)) { errEl.textContent = t('form.invalidEmail'); valid = false; }
      else errEl.textContent = '';
    });
    if (!valid) return;
    showToast(t('toast.orderPlaced'));
    state.cart = []; persistCart(); refreshBadges();
    setTimeout(() => navigate('/track'), 900);
  });
}

/* ----- ABOUT PAGE ----- */
function renderAboutPage() {
  return `
  ${breadcrumb('page.about')}
  <div class="container">
    <div class="about-grid">
      <img data-src="https://images.unsplash.com/photo-1595855759920-86582396756a?w=700&q=80&auto=format&fit=crop" class="lazy-img" alt="farm">
      <div>
        <span class="eyebrow">${t('page.about')}</span>
        <h2 style="font-family:var(--font-display);font-size:32px;">${t('about.title')}</h2>
        <p style="color:var(--text-soft);line-height:1.9;">${t('about.text')}</p>
      </div>
    </div>
    <div class="feature-grid" id="about-feature-grid"></div>
  </div>`;
}

/* ----- BLOG PAGE ----- */
function renderBlogPage() {
  return `${breadcrumb('page.blog')}<div class="container"><div class="blog-grid" id="blog-full-grid"></div></div>`;
}

/* ----- CONTACT PAGE ----- */
function renderContactPage() {
  return `
  ${breadcrumb('page.contact')}
  <div class="container">
    <div class="contact-grid">
      <div>
        <div class="contact-info-card"><span style="font-size:26px;">📍</span><div><strong>${t('contact.address')}</strong><p style="color:var(--text-soft);margin:4px 0 0;">${t('contact.addressValue')}</p></div></div>
        <div class="contact-info-card"><span style="font-size:26px;">📞</span><div><strong>${t('contact.phone')}</strong><p style="color:var(--text-soft);margin:4px 0 0;" dir="ltr">+20 100 123 4567</p></div></div>
        <div class="contact-info-card"><span style="font-size:26px;">✉️</span><div><strong>${t('contact.email')}</strong><p style="color:var(--text-soft);margin:4px 0 0;">hello@myfarm.com</p></div></div>
        <div class="contact-info-card"><span style="font-size:26px;">🕐</span><div><strong>${t('contact.hours')}</strong><p style="color:var(--text-soft);margin:4px 0 0;">${t('contact.hoursValue')}</p></div></div>
        <div class="map-placeholder">🗺️ Google Maps</div>
      </div>
      <form class="form-card" id="contact-form" novalidate>
        <div class="form-group"><label>${t('contact.name')}</label><input name="name" required><span class="form-error"></span></div>
        <div class="form-group"><label>${t('contact.email')}</label><input type="email" name="email" required><span class="form-error"></span></div>
        <div class="form-group"><label>${t('contact.message')}</label><textarea name="message" rows="5" required></textarea><span class="form-error"></span></div>
        <button type="submit" class="btn btn-primary btn-block ripple">${t('contact.send')}</button>
      </form>
    </div>
  </div>`;
}
function bindContactEvents() {
  const form = $('#contact-form'); if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault(); let valid = true;
    ['name', 'email', 'message'].forEach(name => {
      const input = form.elements[name]; const errEl = input.closest('.form-group').querySelector('.form-error');
      if (!input.value.trim()) { errEl.textContent = t('form.required'); valid = false; }
      else if (name === 'email' && !isValidEmail(input.value)) { errEl.textContent = t('form.invalidEmail'); valid = false; }
      else errEl.textContent = '';
    });
    if (!valid) return;
    showToast(t('toast.messageSent')); form.reset();
  });
}

/* ----- LOGIN / REGISTER ----- */
function renderLoginPage() {
  return `${breadcrumb('page.login')}<div class="container">
  <form class="form-card" id="login-form" novalidate>
    <h2 style="font-family:var(--font-display);margin-top:0;">${t('login.title')}</h2>
    <p style="color:var(--text-soft);margin-top:-8px;">${t('login.subtitle')}</p>
    <div class="form-group"><label>${t('login.email')}</label><input type="email" name="email" required><span class="form-error"></span></div>
    <div class="form-group"><label>${t('login.password')}</label><input type="password" name="password" required><span class="form-error"></span></div>
    <button type="submit" class="btn btn-primary btn-block ripple">${t('login.button')}</button>
    <p style="text-align:center;margin-top:16px;font-size:14px;color:var(--text-soft);">${t('login.noAccount')} <a href="#/register" data-route="/register" style="color:var(--green-deep);font-weight:700;">${t('login.createOne')}</a></p>
  </form></div>`;
}
function renderRegisterPage() {
  return `${breadcrumb('page.register')}<div class="container">
  <form class="form-card" id="register-form" novalidate>
    <h2 style="font-family:var(--font-display);margin-top:0;">${t('register.title')}</h2>
    <p style="color:var(--text-soft);margin-top:-8px;">${t('register.subtitle')}</p>
    <div class="form-group"><label>${t('checkout.fullName')}</label><input name="fullName" required><span class="form-error"></span></div>
    <div class="form-group"><label>${t('login.email')}</label><input type="email" name="email" required><span class="form-error"></span></div>
    <div class="form-group"><label>${t('login.password')}</label><input type="password" name="password" required><span class="form-error"></span></div>
    <button type="submit" class="btn btn-primary btn-block ripple">${t('register.button')}</button>
    <p style="text-align:center;margin-top:16px;font-size:14px;color:var(--text-soft);">${t('register.haveAccount')} <a href="#/login" data-route="/login" style="color:var(--green-deep);font-weight:700;">${t('register.login')}</a></p>
  </form></div>`;
}
function bindAuthForms() {
  $('#login-form')?.addEventListener('submit', (e) => {
    e.preventDefault(); const form = e.target; let valid = true;
    ['email', 'password'].forEach(name => { const input = form.elements[name]; const errEl = input.closest('.form-group').querySelector('.form-error');
      if (!input.value.trim()) { errEl.textContent = t('form.required'); valid = false; } else errEl.textContent = ''; });
    if (!valid) return;
    showToast(t('toast.loginSuccess')); setTimeout(() => navigate('/profile'), 700);
  });
  $('#register-form')?.addEventListener('submit', (e) => {
    e.preventDefault(); const form = e.target; let valid = true;
    ['fullName', 'email', 'password'].forEach(name => { const input = form.elements[name]; const errEl = input.closest('.form-group').querySelector('.form-error');
      if (!input.value.trim()) { errEl.textContent = t('form.required'); valid = false; } else errEl.textContent = ''; });
    if (!valid) return;
    showToast(t('toast.registerSuccess')); setTimeout(() => navigate('/profile'), 700);
  });
}

/* ----- PROFILE PAGE ----- */
function renderProfilePage() {
  return `${breadcrumb('page.profile')}<div class="container">
  <div class="form-card" style="max-width:760px;">
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:24px;">
      <div style="width:64px;height:64px;border-radius:50%;background:var(--green-soft);display:flex;align-items:center;justify-content:center;font-size:28px;">👤</div>
      <div><h3 style="margin:0;">${state.lang === 'ar' ? 'زائر' : 'Guest User'}</h3><p style="margin:0;color:var(--text-soft);font-size:13px;">guest@myfarm.com</p></div>
    </div>
    <div class="filter-chips" style="justify-content:flex-start;">
      <button class="chip active">${t('profile.orders')}</button>
      <button class="chip">${t('profile.settings')}</button>
      <button class="chip" id="logout-btn">${t('profile.logout')}</button>
    </div>
    <p style="color:var(--text-soft);margin-top:20px;">${state.lang === 'ar' ? 'لا توجد طلبات سابقة بعد.' : 'No previous orders yet.'}</p>
  </div></div>`;
}

/* ----- TRACK ORDER ----- */
function renderTrackPage() {
  return `${breadcrumb('page.track')}<div class="container">
  <div class="form-card">
    <h2 style="font-family:var(--font-display);margin-top:0;">${t('track.title')}</h2>
    <p style="color:var(--text-soft);margin-top:-8px;">${t('track.subtitle')}</p>
    <div style="display:flex;gap:10px;">
      <input type="text" id="track-input" placeholder="#MF-10293" style="flex:1;padding:13px 16px;border-radius:12px;border:1.5px solid var(--border);background:var(--surface-alt);color:var(--text);">
      <button class="btn btn-primary ripple" id="track-btn">${t('track.search')}</button>
    </div>
  </div>
  <div class="track-steps">
    <div class="track-step done"><div class="dot">✔</div><span>${t('track.s1')}</span></div>
    <div class="track-step done"><div class="dot">✔</div><span>${t('track.s2')}</span></div>
    <div class="track-step"><div class="dot">🚚</div><span>${t('track.s3')}</span></div>
    <div class="track-step"><div class="dot">📦</div><span>${t('track.s4')}</span></div>
  </div>
  </div>`;
}
function bindTrackEvents() {
  $('#track-btn')?.addEventListener('click', () => showToast(state.lang === 'ar' ? 'طلبك في الطريق إليك!' : 'Your order is on the way!'));
}

/* ----- FAQ PAGE ----- */
function renderFaqPage() {
  const faqs = state.lang === 'ar' ? [
    ['كم يستغرق التوصيل؟', 'يتم التوصيل عادة خلال ساعتين إلى 24 ساعة حسب المنطقة.'],
    ['هل المنتجات عضوية بالكامل؟', 'نوفر تشكيلة من المنتجات العضوية المعتمدة ومنتجات تقليدية طازجة، ويُشار لكل منتج عضوي بشارة خاصة.'],
    ['ما هي طرق الدفع المتاحة؟', 'الدفع عند الاستلام، البطاقات الائتمانية، والمحافظ الإلكترونية.'],
    ['هل يمكنني إرجاع المنتج؟', 'نعم، خلال 24 ساعة من الاستلام إذا لم تكن راضيًا عن الجودة.']
  ] : [
    ['How long does delivery take?', 'Delivery usually takes 2 to 24 hours depending on your area.'],
    ['Are all products organic?', 'We offer a range of certified organic and fresh conventional produce, each organic item is clearly badged.'],
    ['What payment methods are available?', 'Cash on delivery, credit cards, and e-wallets.'],
    ['Can I return a product?', 'Yes, within 24 hours of receipt if you are not satisfied with the quality.']
  ];
  return `${breadcrumb('page.faq')}<div class="container" style="max-width:760px;">
    ${faqs.map(([q, a], i) => `
    <div class="accordion-item ${i === 0 ? 'open' : ''}">
      <div class="accordion-head">${q}<span>+</span></div>
      <div class="accordion-body"><p>${a}</p></div>
    </div>`).join('')}
  </div>`;
}
function bindFaqEvents() {
  $$('.accordion-item').forEach(item => {
    $('.accordion-head', item).addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      $$('.accordion-item').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });
}

/* ----- 404 PAGE ----- */
function render404Page() {
  return `<div class="container"><div class="error-404">
    <span class="leaf-fall">🍃</span>
    <div class="code">404</div>
    <h2 style="font-family:var(--font-display);">${t('404.title')}</h2>
    <p style="color:var(--text-soft);max-width:420px;margin:10px auto 26px;">${t('404.text')}</p>
    <a href="#/" data-route="/" class="btn btn-primary ripple">${t('404.back')}</a>
  </div></div>`;
}

/* ---------------------------------------------------------
   17. POST-ROUTE RENDER HOOK (bind events per page + reveal/lazy)
--------------------------------------------------------- */
function postRouteRender(section, param) {
  const outlet = $('#page-outlet');
  lazyLoadImages(outlet);
  observeReveals(outlet);
  bindProductCardEvents(outlet);
  if (section === 'shop') bindShopPageEvents();
  if (section === 'product') { const p = PRODUCTS.find(x => x.id === parseInt(param, 10)); if (p) bindProductDetailsEvents(p); }
  if (section === 'cart') bindCartPageEvents();
  if (section === 'checkout') bindCheckoutEvents();
  if (section === 'contact') bindContactEvents();
  if (section === 'login' || section === 'register') bindAuthForms();
  if (section === 'profile') $('#logout-btn')?.addEventListener('click', () => { showToast(state.lang === 'ar' ? 'تم تسجيل الخروج' : 'Logged out'); navigate('/'); });
  if (section === 'track') bindTrackEvents();
  if (section === 'faq') bindFaqEvents();
  if (section === 'about') {
    const grid = $('#about-feature-grid');
    if (grid) {
      const items = [['🚚','why.f1t','why.f1d'], ['🌱','why.f2t','why.f2d'], ['📅','why.f3t','why.f3d']];
      grid.innerHTML = items.map(([icon, tk, dk]) => `<div class="feature-card reveal"><span class="f-icon">${icon}</span><h3>${t(tk)}</h3><p>${t(dk)}</p></div>`).join('');
      observeReveals(grid);
    }
  }
  if (section === 'blog') {
    const grid = $('#blog-full-grid');
    if (grid) {
      grid.innerHTML = BLOG_POSTS.concat(BLOG_POSTS.map(b => ({ ...b, id: b.id + 10 }))).map(b => `
        <article class="blog-card reveal">
          <img data-src="${b.img}" class="lazy-img" alt="${t(b.titleKey)}">
          <div class="blog-body"><span class="blog-cat">${t(b.catKey)}</span><h3>${t(b.titleKey)}</h3><p>${t('pd.descText').slice(0, 90)}...</p><div class="blog-meta">${b.date}</div></div>
        </article>`).join('');
      lazyLoadImages(grid); observeReveals(grid);
    }
  }
}

/* ---------------------------------------------------------
   18. INIT
--------------------------------------------------------- */
function init() {
  applyTheme(); applyLang();
  renderCategories(); renderHomeFilterChips(); renderProductGrid('all');
  renderDeals(); renderFeatures(); renderStatsBand(); renderReviews(); renderGallery(); renderBlog();
  startCountdown(); refreshBadges();
  bindProductCardEvents($('#page-home'));
  observeReveals(document);
  renderRoute();
  $('#footer-year').textContent = new Date().getFullYear();

  setTimeout(() => $('#loading-screen').classList.add('hide'), 900);
}
document.addEventListener('DOMContentLoaded', init);
