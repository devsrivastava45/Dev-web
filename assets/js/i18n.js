// Language switcher. Static text marked with data-i18n is translated; anything
// missing from a language falls back to English. The choice is saved per browser.
// Changing language reloads the page so every script-rendered block is rebuilt in the new language.

const KEY = 'dsx-lang';
const RTL = new Set(['ar', 'ur']);
const HTML_LANG = { en: 'en', hi: 'hi', bho: 'bho', bn: 'bn', ur: 'ur', ar: 'ar', es: 'es', fr: 'fr', pt: 'pt', zh: 'zh-CN' };

const en = {
  'nav.home': 'Home', 'nav.about': 'About', 'nav.services': 'Services', 'nav.projects': 'Projects',
  'nav.pricing': 'Pricing', 'nav.collaborate': 'Collaborate', 'nav.contact': 'Contact',
  'nav.askAi': 'Ask DSX AI', 'nav.chatAi': 'Chat with DSX AI',
  'btn.startProject': 'Start a Project', 'btn.explore': 'Explore Services', 'btn.chatAi': 'Chat with DSX AI',
  'btn.talk': 'Talk with DSX AI', 'btn.allServices': 'See all services', 'btn.allProjects': 'View all projects',
  'btn.work': 'Work with DSX',
  'home.servicesEyebrow': 'Services', 'home.servicesTitle': 'What we build',
  'home.projectsEyebrow': 'Projects', 'home.projectsTitle': 'Selected work',
  'home.collabTitle': 'Have skills, creativity or ideas?', 'support.title': 'SUPPORT THE CREATOR',
  'talk.eyebrow': 'DSX AI', 'talk.title': 'Not sure what you need? Talk with DSX AI.',
  'talk.body': 'Ask about services, prices or projects. It guides you to a clear enquiry in a few taps.',
  'why.eyebrow': 'Why DSX', 'why.title': 'Why choose DSX',
  'why.bug.t': 'Lifetime bug-fix promise', 'why.bug.d': 'We fix bugs in the work we deliver, for the lifetime of the project.',
  'why.update.t': 'Updates and new features', 'why.update.d': 'Need a new page, feature or change later? We keep your site updated as your business grows.',
  'why.mobile.t': 'Mobile-first design', 'why.mobile.d': 'Every site is built to look and work well on phones, tablets and desktops.',
  'why.local.t': 'Local team, direct support', 'why.local.d': 'Based in Siwan, Bihar. Talk to Dev directly on WhatsApp or email.',
  'footer.explore': 'Explore', 'footer.contact': 'Contact', 'lang.label': 'Language',
};

const hi = {
  'nav.home': 'होम', 'nav.about': 'परिचय', 'nav.services': 'सेवाएँ', 'nav.projects': 'प्रोजेक्ट',
  'nav.pricing': 'मूल्य', 'nav.collaborate': 'सहयोग', 'nav.contact': 'संपर्क',
  'nav.askAi': 'DSX AI से पूछें', 'nav.chatAi': 'DSX AI से बात करें',
  'btn.startProject': 'प्रोजेक्ट शुरू करें', 'btn.explore': 'सेवाएँ देखें', 'btn.chatAi': 'DSX AI से बात करें',
  'btn.talk': 'DSX AI से बात करें', 'btn.allServices': 'सभी सेवाएँ देखें', 'btn.allProjects': 'सभी प्रोजेक्ट देखें',
  'btn.work': 'DSX के साथ काम करें',
  'home.servicesEyebrow': 'सेवाएँ', 'home.servicesTitle': 'हम क्या बनाते हैं',
  'home.projectsEyebrow': 'प्रोजेक्ट', 'home.projectsTitle': 'चुने हुए काम',
  'home.collabTitle': 'कौशल, रचनात्मकता या विचार है?', 'support.title': 'क्रिएटर को सपोर्ट करें',
  'talk.eyebrow': 'DSX AI', 'talk.title': 'क्या चाहिए, पक्का नहीं? DSX AI से बात करें।',
  'talk.body': 'सेवाओं, कीमतों या प्रोजेक्ट के बारे में पूछें। कुछ टैप में यह आपको साफ़ अनुरोध तक ले जाता है।',
  'why.eyebrow': 'DSX क्यों', 'why.title': 'DSX क्यों चुनें',
  'why.bug.t': 'लाइफटाइम बग-फ़िक्स वादा', 'why.bug.d': 'हम जो काम देते हैं उसके बग प्रोजेक्ट के पूरे जीवनकाल तक ठीक करते हैं।',
  'why.update.t': 'अपडेट और नए फ़ीचर', 'why.update.d': 'बाद में नया पेज, फ़ीचर या बदलाव चाहिए? जैसे-जैसे आपका बिज़नेस बढ़े, हम आपकी साइट अपडेट रखते हैं।',
  'why.mobile.t': 'मोबाइल-फ़र्स्ट डिज़ाइन', 'why.mobile.d': 'हर साइट फ़ोन, टैबलेट और डेस्कटॉप पर अच्छी दिखे और चले, इसके लिए बनाई जाती है।',
  'why.local.t': 'स्थानीय टीम, सीधा सपोर्ट', 'why.local.d': 'सिवान, बिहार से। WhatsApp या ईमेल पर सीधे Dev से बात करें।',
  'footer.explore': 'एक्सप्लोर करें', 'footer.contact': 'संपर्क', 'lang.label': 'भाषा',
};

const bho = {
  'nav.home': 'होम', 'nav.about': 'परिचय', 'nav.services': 'सेवा', 'nav.projects': 'प्रोजेक्ट',
  'nav.pricing': 'दाम', 'nav.collaborate': 'साथ काम', 'nav.contact': 'संपर्क',
  'nav.askAi': 'DSX AI से पूछीं', 'nav.chatAi': 'DSX AI से बतिआईं',
  'btn.startProject': 'प्रोजेक्ट शुरू करीं', 'btn.explore': 'सेवा देखीं', 'btn.chatAi': 'DSX AI से बतिआईं',
  'btn.talk': 'DSX AI से बतिआईं', 'btn.allServices': 'सब सेवा देखीं', 'btn.allProjects': 'सब प्रोजेक्ट देखीं',
  'btn.work': 'DSX संगे काम करीं',
  'home.servicesEyebrow': 'सेवा', 'home.servicesTitle': 'हम का बनावतानी',
  'home.projectsEyebrow': 'प्रोजेक्ट', 'home.projectsTitle': 'चुनल काम',
  'home.collabTitle': 'हुनर, रचनात्मकता चाहीं का आइडिया बा?', 'support.title': 'क्रिएटर के सहयोग करीं',
  'talk.eyebrow': 'DSX AI', 'talk.title': 'कुछ पता नइखे का चाहीं? DSX AI से बतिआईं।',
  'talk.body': 'सेवा, दाम या प्रोजेक्ट के बारे में पूछीं। कुछ टैप में साफ़ अनुरोध बन जाई।',
  'why.eyebrow': 'DSX काहे', 'why.title': 'DSX काहे चुनीं',
  'why.bug.t': 'जिनगी भर बग-फिक्स के वादा', 'why.bug.d': 'हमरा दिहल काम में आइल बग प्रोजेक्ट रहला तक ठीक कइल जाई।',
  'why.update.t': 'अपडेट आ नया फीचर', 'why.update.d': 'बाद में नया पेज, फीचर चाहीं? बिजनेस बढ़ला पर साइट अपडेट होत रही।',
  'why.mobile.t': 'मोबाइल-फर्स्ट डिजाइन', 'why.mobile.d': 'हर साइट फोन, टैबलेट आ डेस्कटॉप पर बढ़िया चले, अइसन बनल बा।',
  'why.local.t': 'स्थानीय टीम, सीधा सहयोग', 'why.local.d': 'सिवान, बिहार से। WhatsApp या ईमेल पर सीधे Dev से बात करीं।',
  'footer.explore': 'खोजीं', 'footer.contact': 'संपर्क', 'lang.label': 'भाषा',
};

const bn = {
  'nav.home': 'হোম', 'nav.about': 'পরিচিতি', 'nav.services': 'সেবা', 'nav.projects': 'প্রজেক্ট',
  'nav.pricing': 'মূল্য', 'nav.collaborate': 'সহযোগিতা', 'nav.contact': 'যোগাযোগ',
  'nav.askAi': 'DSX AI-কে জিজ্ঞাসা করুন', 'nav.chatAi': 'DSX AI-এর সাথে কথা বলুন',
  'btn.startProject': 'প্রজেক্ট শুরু করুন', 'btn.explore': 'সেবা দেখুন', 'btn.chatAi': 'DSX AI-এর সাথে কথা বলুন',
  'btn.talk': 'DSX AI-এর সাথে কথা বলুন', 'btn.allServices': 'সব সেবা দেখুন', 'btn.allProjects': 'সব প্রজেক্ট দেখুন',
  'btn.work': 'DSX-এর সাথে কাজ করুন',
  'home.servicesEyebrow': 'সেবা', 'home.servicesTitle': 'আমরা যা তৈরি করি',
  'home.projectsEyebrow': 'প্রজেক্ট', 'home.projectsTitle': 'নির্বাচিত কাজ',
  'home.collabTitle': 'দক্ষতা, সৃজনশীলতা বা ধারণা আছে?', 'support.title': 'নির্মাতাকে সমর্থন করুন',
  'talk.eyebrow': 'DSX AI', 'talk.title': 'কী দরকার বুঝছেন না? DSX AI-এর সাথে কথা বলুন।',
  'talk.body': 'সেবা, দাম বা প্রজেক্ট নিয়ে জিজ্ঞাসা করুন। কয়েক ট্যাপে স্পষ্ট অনুরোধে পৌঁছে দেবে।',
  'why.eyebrow': 'কেন DSX', 'why.title': 'কেন DSX বেছে নেবেন',
  'why.bug.t': 'আজীবন বাগ-ফিক্সের প্রতিশ্রুতি', 'why.bug.d': 'আমাদের দেওয়া কাজের বাগ প্রজেক্টের আজীবন ঠিক করি।',
  'why.update.t': 'আপডেট ও নতুন ফিচার', 'why.update.d': 'পরে নতুন পেজ, ফিচার বা পরিবর্তন লাগলে? ব্যবসা বাড়ার সাথে সাইট আপডেট রাখি।',
  'why.mobile.t': 'মোবাইল-ফার্স্ট ডিজাইন', 'why.mobile.d': 'প্রতিটি সাইট ফোন, ট্যাবলেট ও ডেস্কটপে ভালো দেখায় ও চলে।',
  'why.local.t': 'স্থানীয় দল, সরাসরি সহায়তা', 'why.local.d': 'সিওয়ান, বিহার থেকে। WhatsApp বা ইমেলে সরাসরি Dev-এর সাথে কথা বলুন।',
  'footer.explore': 'অন্বেষণ করুন', 'footer.contact': 'যোগাযোগ', 'lang.label': 'ভাষা',
};

const ur = {
  'nav.home': 'ہوم', 'nav.about': 'ہمارے بارے میں', 'nav.services': 'خدمات', 'nav.projects': 'پروجیکٹس',
  'nav.pricing': 'قیمتیں', 'nav.collaborate': 'تعاون', 'nav.contact': 'رابطہ',
  'nav.askAi': 'DSX AI سے پوچھیں', 'nav.chatAi': 'DSX AI سے بات کریں',
  'btn.startProject': 'پروجیکٹ شروع کریں', 'btn.explore': 'خدمات دیکھیں', 'btn.chatAi': 'DSX AI سے بات کریں',
  'btn.talk': 'DSX AI سے بات کریں', 'btn.allServices': 'تمام خدمات دیکھیں', 'btn.allProjects': 'تمام پروجیکٹس دیکھیں',
  'btn.work': 'DSX کے ساتھ کام کریں',
  'home.servicesEyebrow': 'خدمات', 'home.servicesTitle': 'ہم کیا بناتے ہیں',
  'home.projectsEyebrow': 'پروجیکٹس', 'home.projectsTitle': 'منتخب کام',
  'home.collabTitle': 'مہارت، تخلیقی صلاحیت یا خیال ہے؟', 'support.title': 'تخلیق کار کی مدد کریں',
  'talk.eyebrow': 'DSX AI', 'talk.title': 'کچھ واضح نہیں؟ DSX AI سے بات کریں۔',
  'talk.body': 'خدمات، قیمتوں یا پروجیکٹس کے بارے میں پوچھیں۔ چند ٹیپس میں واضح درخواست تک پہنچائے گا۔',
  'why.eyebrow': 'DSX کیوں', 'why.title': 'DSX کیوں چُنیں؟',
  'why.bug.t': 'تاحیات بگ فکس کا وعدہ', 'why.bug.d': 'ہم اپنے فراہم کردہ کام کے بگز پروجیکٹ کی زندگی بھر ٹھیک کرتے ہیں۔',
  'why.update.t': 'اپڈیٹس اور نئے فیچرز', 'why.update.d': 'بعد میں نیا پیج، فیچر یا تبدیلی چاہیے؟ کاروبار بڑھنے کے ساتھ ہم آپ کی سائٹ اپ ڈیٹ رکھتے ہیں۔',
  'why.mobile.t': 'موبائل فرسٹ ڈیزائن', 'why.mobile.d': 'ہر سائٹ فون، ٹیبلٹ اور ڈیسک ٹاپ پر اچھی لگے اور چلے، اسی لیے بنائی جاتی ہے۔',
  'why.local.t': 'مقامی ٹیم، براہ راست مدد', 'why.local.d': 'سیوان، بہار سے۔ WhatsApp یا ای میل پر براہ راست Dev سے بات کریں۔',
  'footer.explore': 'مزید دیکھیں', 'footer.contact': 'رابطہ', 'lang.label': 'زبان',
};

const ar = {
  'nav.home': 'الرئيسية', 'nav.about': 'من نحن', 'nav.services': 'الخدمات', 'nav.projects': 'المشاريع',
  'nav.pricing': 'الأسعار', 'nav.collaborate': 'التعاون', 'nav.contact': 'تواصل',
  'nav.askAi': 'اسأل DSX AI', 'nav.chatAi': 'تحدث مع DSX AI',
  'btn.startProject': 'ابدأ مشروعًا', 'btn.explore': 'استكشف الخدمات', 'btn.chatAi': 'تحدث مع DSX AI',
  'btn.talk': 'تحدث مع DSX AI', 'btn.allServices': 'كل الخدمات', 'btn.allProjects': 'كل المشاريع',
  'btn.work': 'اعمل مع DSX',
  'home.servicesEyebrow': 'الخدمات', 'home.servicesTitle': 'ماذا نبني',
  'home.projectsEyebrow': 'المشاريع', 'home.projectsTitle': 'أعمال مختارة',
  'home.collabTitle': 'لديك مهارة أو إبداع أو فكرة؟', 'support.title': 'ادعم المبدع',
  'talk.eyebrow': 'DSX AI', 'talk.title': 'غير متأكد مما تحتاجه؟ تحدث مع DSX AI.',
  'talk.body': 'اسأل عن الخدمات أو الأسعار أو المشاريع. سيرشدك إلى طلب واضح بضع نقرات.',
  'why.eyebrow': 'لماذا DSX', 'why.title': 'لماذا تختار DSX؟',
  'why.bug.t': 'وعد بإصلاح الأخطاء مدى الحياة', 'why.bug.d': 'نصلح الأخطاء في العمل الذي نسلّمه طوال عمر المشروع.',
  'why.update.t': 'التحديثات والميزات الجديدة', 'why.update.d': 'تحتاج صفحة أو ميزة أو تغييرًا لاحقًا؟ نحدّث موقعك مع نمو عملك.',
  'why.mobile.t': 'تصميم يبدأ بالهاتف', 'why.mobile.d': 'كل موقع مصمم ليبدو ويعمل جيدًا على الهواتف والأجهزة اللوحية وأجهزة الكمبيوتر.',
  'why.local.t': 'فريق محلي ودعم مباشر', 'why.local.d': 'من سيوان، بيهار. تحدث مع Dev مباشرة عبر واتساب أو البريد.',
  'footer.explore': 'استكشف', 'footer.contact': 'تواصل', 'lang.label': 'اللغة',
};

const es = {
  'nav.home': 'Inicio', 'nav.about': 'Sobre nosotros', 'nav.services': 'Servicios', 'nav.projects': 'Proyectos',
  'nav.pricing': 'Precios', 'nav.collaborate': 'Colaborar', 'nav.contact': 'Contacto',
  'nav.askAi': 'Pregunta a DSX AI', 'nav.chatAi': 'Chatea con DSX AI',
  'btn.startProject': 'Iniciar un proyecto', 'btn.explore': 'Ver servicios', 'btn.chatAi': 'Chatea con DSX AI',
  'btn.talk': 'Habla con DSX AI', 'btn.allServices': 'Ver todos los servicios', 'btn.allProjects': 'Ver todos los proyectos',
  'btn.work': 'Trabaja con DSX',
  'home.servicesEyebrow': 'Servicios', 'home.servicesTitle': 'Lo que creamos',
  'home.projectsEyebrow': 'Proyectos', 'home.projectsTitle': 'Trabajos seleccionados',
  'home.collabTitle': '¿Tienes habilidades, creatividad o ideas?', 'support.title': 'APOYA AL CREADOR',
  'talk.eyebrow': 'DSX AI', 'talk.title': '¿No sabes qué necesitas? Habla con DSX AI.',
  'talk.body': 'Pregunta por servicios, precios o proyectos. Te guía a una consulta clara en pocos toques.',
  'why.eyebrow': 'Por qué DSX', 'why.title': 'Por qué elegir DSX',
  'why.bug.t': 'Promesa de corrección de errores de por vida', 'why.bug.d': 'Corregimos los errores del trabajo que entregamos durante toda la vida del proyecto.',
  'why.update.t': 'Actualizaciones y funciones nuevas', 'why.update.d': '¿Necesitas una página, función o cambio después? Mantenemos tu sitio actualizado a medida que crece tu negocio.',
  'why.mobile.t': 'Diseño primero para móvil', 'why.mobile.d': 'Cada sitio está hecho para verse y funcionar bien en teléfonos, tablets y computadoras.',
  'why.local.t': 'Equipo local, soporte directo', 'why.local.d': 'Desde Siwan, Bihar. Habla directamente con Dev por WhatsApp o correo.',
  'footer.explore': 'Explorar', 'footer.contact': 'Contacto', 'lang.label': 'Idioma',
};

const fr = {
  'nav.home': 'Accueil', 'nav.about': 'À propos', 'nav.services': 'Services', 'nav.projects': 'Projets',
  'nav.pricing': 'Tarifs', 'nav.collaborate': 'Collaborer', 'nav.contact': 'Contact',
  'nav.askAi': 'Demander à DSX AI', 'nav.chatAi': 'Discuter avec DSX AI',
  'btn.startProject': 'Démarrer un projet', 'btn.explore': 'Voir les services', 'btn.chatAi': 'Discuter avec DSX AI',
  'btn.talk': 'Parler à DSX AI', 'btn.allServices': 'Tous les services', 'btn.allProjects': 'Tous les projets',
  'btn.work': 'Travailler avec DSX',
  'home.servicesEyebrow': 'Services', 'home.servicesTitle': 'Ce que nous créons',
  'home.projectsEyebrow': 'Projets', 'home.projectsTitle': 'Travaux sélectionnés',
  'home.collabTitle': 'Vous avez des compétences, de la créativité ou des idées ?', 'support.title': 'SOUTENIR LE CRÉATEUR',
  'talk.eyebrow': 'DSX AI', 'talk.title': 'Vous ne savez pas ce qu’il vous faut ? Parlez à DSX AI.',
  'talk.body': 'Posez vos questions sur les services, les prix ou les projets. Il vous guide vers une demande claire en quelques clics.',
  'why.eyebrow': 'Pourquoi DSX', 'why.title': 'Pourquoi choisir DSX',
  'why.bug.t': 'Correction de bugs à vie', 'why.bug.d': 'Nous corrigeons les bugs du travail livré, pendant toute la durée du projet.',
  'why.update.t': 'Mises à jour et nouvelles fonctions', 'why.update.d': 'Besoin d’une page, d’une fonction ou d’un changement plus tard ? Nous mettons votre site à jour au fil de votre activité.',
  'why.mobile.t': 'Conception mobile d’abord', 'why.mobile.d': 'Chaque site est conçu pour bien s’afficher et fonctionner sur téléphone, tablette et ordinateur.',
  'why.local.t': 'Équipe locale, support direct', 'why.local.d': 'Basés à Siwan, Bihar. Parlez directement à Dev sur WhatsApp ou par e-mail.',
  'footer.explore': 'Explorer', 'footer.contact': 'Contact', 'lang.label': 'Langue',
};

const pt = {
  'nav.home': 'Início', 'nav.about': 'Sobre', 'nav.services': 'Serviços', 'nav.projects': 'Projetos',
  'nav.pricing': 'Preços', 'nav.collaborate': 'Colaborar', 'nav.contact': 'Contato',
  'nav.askAi': 'Pergunte ao DSX AI', 'nav.chatAi': 'Converse com o DSX AI',
  'btn.startProject': 'Iniciar um projeto', 'btn.explore': 'Ver serviços', 'btn.chatAi': 'Converse com o DSX AI',
  'btn.talk': 'Fale com o DSX AI', 'btn.allServices': 'Ver todos os serviços', 'btn.allProjects': 'Ver todos os projetos',
  'btn.work': 'Trabalhe com a DSX',
  'home.servicesEyebrow': 'Serviços', 'home.servicesTitle': 'O que criamos',
  'home.projectsEyebrow': 'Projetos', 'home.projectsTitle': 'Trabalhos selecionados',
  'home.collabTitle': 'Tem habilidades, criatividade ou ideias?', 'support.title': 'APOIE O CRIADOR',
  'talk.eyebrow': 'DSX AI', 'talk.title': 'Não sabe o que precisa? Fale com o DSX AI.',
  'talk.body': 'Pergunte sobre serviços, preços ou projetos. Ele guia você até um pedido claro em poucos toques.',
  'why.eyebrow': 'Por que DSX', 'why.title': 'Por que escolher a DSX',
  'why.bug.t': 'Promessa de correção de bugs vitalícia', 'why.bug.d': 'Corrigimos bugs do trabalho que entregamos durante toda a vida do projeto.',
  'why.update.t': 'Atualizações e novos recursos', 'why.update.d': 'Precisa de uma página, recurso ou mudança depois? Mantemos seu site atualizado conforme o negócio cresce.',
  'why.mobile.t': 'Design mobile-first', 'why.mobile.d': 'Cada site é feito para ficar bem e funcionar em celulares, tablets e computadores.',
  'why.local.t': 'Equipe local, suporte direto', 'why.local.d': 'Sediados em Siwan, Bihar. Fale direto com o Dev pelo WhatsApp ou e-mail.',
  'footer.explore': 'Explorar', 'footer.contact': 'Contato', 'lang.label': 'Idioma',
};

const zh = {
  'nav.home': '首页', 'nav.about': '关于', 'nav.services': '服务', 'nav.projects': '项目',
  'nav.pricing': '价格', 'nav.collaborate': '合作', 'nav.contact': '联系',
  'nav.askAi': '询问 DSX AI', 'nav.chatAi': '与 DSX AI 聊天',
  'btn.startProject': '开始项目', 'btn.explore': '查看服务', 'btn.chatAi': '与 DSX AI 聊天',
  'btn.talk': '与 DSX AI 聊天', 'btn.allServices': '查看全部服务', 'btn.allProjects': '查看全部项目',
  'btn.work': '与 DSX 合作',
  'home.servicesEyebrow': '服务', 'home.servicesTitle': '我们的作品',
  'home.projectsEyebrow': '项目', 'home.projectsTitle': '精选作品',
  'home.collabTitle': '您有技能、创意或想法吗？', 'support.title': '支持创作者',
  'talk.eyebrow': 'DSX AI', 'talk.title': '还不确定需要什么？与 DSX AI 聊聊。',
  'talk.body': '询问服务、价格或项目。几步点击即可整理成清晰的咨询。',
  'why.eyebrow': '为什么选 DSX', 'why.title': '为什么选择 DSX',
  'why.bug.t': '终身漏洞修复承诺', 'why.bug.d': '我们交付的作品，在项目整个生命周期内修复漏洞。',
  'why.update.t': '更新与新功能', 'why.update.d': '之后需要新页面、功能或修改？随着业务发展，我们持续更新您的网站。',
  'why.mobile.t': '移动优先设计', 'why.mobile.d': '每个网站都力求在手机、平板和电脑上美观且运行流畅。',
  'why.local.t': '本地团队，直接支持', 'why.local.d': '位于比哈尔邦锡旺。可通过 WhatsApp 或邮件直接联系 Dev。',
  'footer.explore': '探索', 'footer.contact': '联系', 'lang.label': '语言',
};

const DICT = { en, hi, bho, bn, ur, ar, es, fr, pt, zh };

function readLang() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && DICT[saved]) return saved;
  } catch { /* storage blocked: use English */ }
  return 'en';
}

export function applyLanguage(code) {
  const dict = DICT[code] || en;
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.dataset.i18n;
    const value = dict[key] ?? en[key];
    if (typeof value === 'string') node.textContent = value;
  });
  const root = document.documentElement;
  root.lang = HTML_LANG[code] || 'en';
  root.dir = RTL.has(code) ? 'rtl' : 'ltr';
  const select = document.getElementById('lang-select');
  if (select) select.value = code;
}

export function initI18n() {
  const current = readLang();
  applyLanguage(current);
  const select = document.getElementById('lang-select');
  if (!select) return;
  select.addEventListener('change', () => {
    try { localStorage.setItem(KEY, select.value); } catch { /* not saved: still switches */ }
    // Reload so script-built sections (services, projects, FAQ) are rebuilt in the new language.
    window.location.reload();
  });
}
