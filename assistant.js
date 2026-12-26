// DSX AI: multi-language guided chat.
// The visitor picks a language first. Options open as a list and send on tap.
// A message box at the bottom accepts typed answers too.
// Enquiries are sent automatically to dsxproduction45@gmail.com through Formspree,
// with a pre-filled Gmail draft or WhatsApp as the fallback.
(function () {
  'use strict';

  // ---- Edit these ----
  const FORM_ENDPOINT = 'https://formspree.io/f/xrppyddj';
  const RECIPIENT = 'dsxproduction45@gmail.com';
  const WHATSAPP = '918368283753';
  const OFFICIAL_SITE = 'https://dsxproduction.netlify.app';
  const COOLDOWN_MS = 30000;
  const TIMEOUT_MS = 15000;

  const $ = (s) => document.querySelector(s);
  const panel = $('#ai-panel');
  const log = $('#ai-log');
  const fab = $('#ai-fab');
  const form = $('#ai-form');
  const input = $('#ai-input');
  const sendBtn = $('#ai-send');
  if (!panel || !log || !fab || !form || !input) return;

  const LANGS = [
    ['en', 'English'], ['hi', 'हिन्दी'], ['bho', 'भोजपुरी'], ['bn', 'বাংলা'], ['ur', 'اردو'],
    ['ar', 'العربية'], ['es', 'Español'], ['fr', 'Français'], ['pt', 'Português'], ['zh', '中文'],
  ];
  const RTL = { ur: true, ar: true };
  const HTML_LANG = { bho: 'hi', zh: 'zh-CN' };

  const SERVICES = [
    'Business website', 'Portfolio website', 'School website', 'E-commerce website',
    'Landing page', 'Website redesign', 'UI/UX design', 'Custom web tool',
  ];
  const projectNames = (window.PORTFOLIO_PROJECTS || []).map((p) => p.name);

  // ---- Translations. Keys missing in a language fall back to English. ----
  const T = {
    en: {
      sub: 'Guided enquiry · Dev Srivastava', lang_prompt: 'Please choose your language.',
      greet: "Hello! I'm DSX AI. I can answer questions about Dev Srivastava's work and help you send a clear enquiry.",
      menu_prompt: 'How can I help you today? Pick an option below or type your question.',
      m_enquiry: 'Start an enquiry', m_services: 'Services', m_pricing: 'Pricing', m_projects: 'Our projects',
      m_support: 'Support (₹19)', m_hire: 'Part-time jobs', m_site: 'Visit DSX Production website', m_lang: 'Change language',
      services_info: 'We build: {list}. Eligible basic websites start at ₹49.',
      pricing_info: 'Eligible basic websites start at ₹49. Other projects are quoted after we understand your needs, and the price is confirmed in writing before work begins.',
      projects_info: 'Our projects: {list}.',
      support_info: 'You can support the creator with ₹19 from the Support section. It opens your UPI app with the amount filled in. Support never changes service prices.',
      hire_info: 'We are hiring part-time Frontend, Backend/Python and UI/UX people. Use the Hiring section to apply, or start an enquiry here.',
      q_service: 'Which service do you need?', q_project: 'Is this about one of our projects?', q_name: 'What is your name?',
      q_details: 'Briefly, what should the website or tool do?', q_budget: 'What is your budget range?',
      q_timeline: 'When do you need it?', q_phone: 'WhatsApp or phone number (optional).', q_email: 'Your email address, so we can reply.',
      o_other: 'Other / not sure', o_newidea: 'No, it is a new idea', o_skip: 'Skip',
      bud1: 'Starter (basic website, from ₹49)', bud2: 'Business website', bud3: 'Custom project', bud4: 'Not sure, please advise',
      tl1: 'As soon as possible', tl2: 'Within 2 weeks', tl3: 'Within a month', tl4: 'Flexible',
      summary_intro: 'Here is your enquiry. Check it, then choose how to send it.',
      b_send: 'Send automatically', b_gmail: 'Open in Gmail', b_wa: 'WhatsApp', b_site: 'Visit DSX Production website', b_restart: 'Start over',
      opening_site: 'Opening the DSX Production website in a new tab.', sending: 'Sending your enquiry...',
      sent: 'Thank you! Your enquiry was sent. We will reply to {email}.',
      fail: 'Automatic sending is not available right now. You can send the same enquiry from Gmail or WhatsApp.',
      retry: 'Try again', wait: 'Please wait {s} seconds before sending again.',
      type_answer: 'Please type your answer.', bad_email: 'Please enter a valid email address.',
      pick: 'Please pick one of the options, or type your answer.',
      unknown: 'I did not get that. Pick an option below, or type: services, pricing, projects, support, hire or enquiry.',
      L_service: 'Service', L_project: 'Project', L_name: 'Name', L_details: 'Details', L_budget: 'Budget', L_timeline: 'Timeline', L_phone: 'Phone', L_email: 'Email',
      new_enquiry: 'New enquiry', input_ph: 'Type a message...', send: 'Send', skipped: 'Skipped',
      no_projects: 'Our projects are in the Work section.',
    },
    hi: {
      sub: 'निर्देशित अनुरोध · Dev Srivastava', lang_prompt: 'कृपया अपनी भाषा चुनें।',
      greet: 'नमस्ते! मैं DSX AI हूँ। मैं Dev Srivastava के काम के बारे में सवालों के जवाब दे सकता हूँ और आपको साफ़ अनुरोध भेजने में मदद कर सकता हूँ।',
      menu_prompt: 'आज मैं आपकी कैसे मदद कर सकता हूँ? नीचे से चुनें या अपना सवाल लिखें।',
      m_enquiry: 'अनुरोध भेजें', m_services: 'सेवाएँ', m_pricing: 'मूल्य', m_projects: 'हमारे प्रोजेक्ट', m_support: 'सपोर्ट (₹19)', m_hire: 'पार्ट-टाइम नौकरी', m_site: 'DSX Production वेबसाइट देखें', m_lang: 'भाषा बदलें',
      services_info: 'हम बनाते हैं: {list}। पात्र बेसिक वेबसाइट ₹49 से शुरू।',
      pricing_info: 'पात्र बेसिक वेबसाइट ₹49 से शुरू होती हैं। बाकी प्रोजेक्ट की कीमत आपकी ज़रूरत समझने के बाद बताई जाती है और काम शुरू होने से पहले लिखित में तय होती है।',
      projects_info: 'हमारे प्रोजेक्ट: {list}।',
      support_info: 'आप Support सेक्शन से ₹19 से क्रिएटर को सपोर्ट कर सकते हैं। इससे आपका UPI ऐप राशि भरे हुए खुलता है। सपोर्ट से सेवाओं की कीमत नहीं बदलती।',
      hire_info: 'हम पार्ट-टाइम Frontend, Backend/Python और UI/UX लोगों की भर्ती कर रहे हैं। आवेदन के लिए Hiring सेक्शन देखें, या यहीं अनुरोध भेजें।',
      q_service: 'आपको कौन सी सेवा चाहिए?', q_project: 'क्या यह हमारे किसी प्रोजेक्ट के बारे में है?', q_name: 'आपका नाम क्या है?',
      q_details: 'संक्षेप में बताएं, वेबसाइट या टूल को क्या करना चाहिए?', q_budget: 'आपका बजट कितना है?',
      q_timeline: 'आपको कब तक चाहिए?', q_phone: 'WhatsApp या फ़ोन नंबर (वैकल्पिक)।', q_email: 'आपका ईमेल, ताकि हम जवाब दे सकें।',
      o_other: 'अन्य / पक्का नहीं', o_newidea: 'नहीं, यह नया विचार है', o_skip: 'छोड़ें',
      bud1: 'स्टार्टर (बेसिक वेबसाइट, ₹49 से)', bud2: 'बिज़नेस वेबसाइट', bud3: 'कस्टम प्रोजेक्ट', bud4: 'पक्का नहीं, सलाह दें',
      tl1: 'जल्द से जल्द', tl2: '2 हफ़्ते के भीतर', tl3: 'एक महीने के भीतर', tl4: 'लचीला',
      summary_intro: 'यह आपका अनुरोध है। जांच लें, फिर भेजने का तरीका चुनें।',
      b_send: 'अपने-आप भेजें', b_gmail: 'Gmail में खोलें', b_wa: 'WhatsApp', b_site: 'DSX Production वेबसाइट', b_restart: 'फिर से शुरू करें',
      opening_site: 'DSX Production वेबसाइट नए टैब में खोल रहा हूँ।', sending: 'आपका अनुरोध भेजा जा रहा है...',
      sent: 'धन्यवाद! आपका अनुरोध भेज दिया गया है। हम {email} पर जवाब देंगे।',
      fail: 'अभी अपने-आप भेजना उपलब्ध नहीं है। आप यही अनुरोध Gmail या WhatsApp से भेज सकते हैं।',
      retry: 'फिर से कोशिश करें', wait: 'कृपया {s} सेकंड रुककर फिर भेजें।',
      type_answer: 'कृपया अपना जवाब लिखें।', bad_email: 'कृपया सही ईमेल पता लिखें।',
      pick: 'कृपया नीचे दिए विकल्पों में से चुनें, या अपना जवाब लिखें।',
      unknown: 'मैं समझ नहीं पाया। नीचे से चुनें, या लिखें: services, pricing, projects, support, hire या enquiry।',
      L_service: 'सेवा', L_project: 'प्रोजेक्ट', L_name: 'नाम', L_details: 'विवरण', L_budget: 'बजट', L_timeline: 'समय-सीमा', L_phone: 'फ़ोन', L_email: 'ईमेल',
      new_enquiry: 'नया अनुरोध', input_ph: 'अपना संदेश लिखें...', send: 'भेजें', skipped: 'छोड़ा गया',
      no_projects: 'हमारे प्रोजेक्ट Work सेक्शन में हैं।',
    },
    bho: {
      sub: 'निर्देशित अनुरोध · Dev Srivastava', lang_prompt: 'कृपया आपन भाषा चुनीं।',
      greet: 'नमस्ते! हम DSX AI बानी। Dev Srivastava के काम के बारे में पूछ सकीले आ साफ़ अनुरोध भेजे में मदद कर सकीलें।',
      menu_prompt: 'आज हम रउआ के कइसे मदद करीं? नीचे से चुनीं या आपन सवाल लिखीं।',
      m_enquiry: 'अनुरोध भेजीं', m_services: 'सेवा', m_pricing: 'दाम', m_projects: 'हमनी के प्रोजेक्ट', m_support: 'सपोर्ट (₹19)', m_hire: 'पार्ट-टाइम नोकरी', m_site: 'DSX Production वेबसाइट देखीं', m_lang: 'भाषा बदलीं',
      services_info: 'हम बनावेनी: {list}। पात्र बेसिक वेबसाइट ₹49 से शुरू होखे ला।',
      pricing_info: 'पात्र बेसिक वेबसाइट ₹49 से शुरू होखे ला। बाकी प्रोजेक्ट के दाम रउआ जरूरत समझला के बाद बतावल जाई, आ काम शुरू होखे से पहिले लिखित में तय होई।',
      projects_info: 'हमनी के प्रोजेक्ट: {list}।',
      support_info: 'रउआ Support सेक्शन से ₹19 से क्रिएटर के सहयोग कर सकीलें। इहाँ से रउआ UPI ऐप राशि भरल खुली। सहयोग से सेवा के दाम ना बदलेला।',
      hire_info: 'हम पार्ट-टाइम Frontend, Backend/Python आ UI/UX लोग के नोकरी देत बानी। आवेदन खातिर Hiring सेक्शन देखीं।',
      q_service: 'रउआ कवन सेवा चाहीं?', q_project: 'का ई हमनी के कवनो प्रोजेक्ट के बारे में बा?', q_name: 'रउआ के नाम का बा?',
      q_details: 'संक्षेप में बताईं, वेबसाइट या टूल का करे के बा?', q_budget: 'रउआ के बजट केतना बा?',
      q_timeline: 'रउआ के कब तक चाहीं?', q_phone: 'WhatsApp या फोन नंबर (ऐच्छिक)।', q_email: 'रउआ के ईमेल, जवाब देबे खातिर।',
      o_other: 'दोसर / पक्का नइखे', o_newidea: 'ना, ई नया आइडिया बा', o_skip: 'छोड़ीं',
      bud1: 'स्टार्टर (बेसिक वेबसाइट, ₹49 से)', bud2: 'बिजनेस वेबसाइट', bud3: 'कस्टम प्रोजेक्ट', bud4: 'पक्का नइखे, सलाह दीं',
      tl1: 'जल्दी से जल्दी', tl2: '2 हफ्ता के भीतर', tl3: 'एक महीना के भीतर', tl4: 'लचीला',
      summary_intro: 'ई रउआ के अनुरोध बा। जांच लीं, फेरु भेजे के तरीका चुनीं।',
      b_send: 'अपने-आप भेजीं', b_gmail: 'Gmail में खोलीं', b_wa: 'WhatsApp', b_site: 'DSX Production वेबसाइट', b_restart: 'फेरु से शुरू करीं',
      opening_site: 'DSX Production वेबसाइट नया टैब में खोलत बानी।', sending: 'रउआ अनुरोध भेजल जा रहल बा...',
      sent: 'धन्यवाद! रउआ अनुरोध भेज दिहल गइल। हम {email} पर जवाब देब।',
      fail: 'अभी अपने-आप भेजल नइखे हो पावत। रउआ यही अनुरोध Gmail या WhatsApp से भेज सकीलें।',
      retry: 'फेरु कोशिश करीं', wait: 'कृपया {s} सेकंड रुक के फेरु भेजीं।',
      type_answer: 'कृपया आपन जवाब लिखीं।', bad_email: 'कृपया सही ईमेल पता लिखीं।',
      pick: 'कृपया नीचे के विकल्प में से चुनीं, या आपन जवाब लिखीं।',
      unknown: 'हम समझ ना पवनी। नीचे से चुनीं, या लिखीं: services, pricing, projects, support, hire या enquiry।',
      L_service: 'सेवा', L_project: 'प्रोजेक्ट', L_name: 'नाम', L_details: 'विवरण', L_budget: 'बजट', L_timeline: 'समय-सीमा', L_phone: 'फोन', L_email: 'ईमेल',
      new_enquiry: 'नया अनुरोध', input_ph: 'आपन संदेश लिखीं...', send: 'भेजीं', skipped: 'छोड़ल गइल',
      no_projects: 'हमनी के प्रोजेक्ट Work सेक्शन में बा।',
    },
    bn: {
      sub: 'নির্দেশিত অনুরোধ · Dev Srivastava', lang_prompt: 'অনুগ্রহ করে আপনার ভাষা বেছে নিন।',
      greet: 'নমস্কার! আমি DSX AI। Dev Srivastava-র কাজ নিয়ে প্রশ্নের উত্তর দিতে এবং স্পষ্ট অনুরোধ পাঠাতে সাহায্য করতে পারি।',
      menu_prompt: 'আজ আমি কীভাবে সাহায্য করতে পারি? নিচ থেকে বেছে নিন বা প্রশ্ন লিখুন।',
      m_enquiry: 'অনুরোধ শুরু করুন', m_services: 'সেবা', m_pricing: 'মূল্য', m_projects: 'আমাদের প্রজেক্ট', m_support: 'সমর্থন (₹19)', m_hire: 'পার্ট-টাইম চাকরি', m_site: 'DSX Production ওয়েবসাইট দেখুন', m_lang: 'ভাষা পরিবর্তন',
      services_info: 'আমরা তৈরি করি: {list}। যোগ্য বেসিক ওয়েবসাইট ₹49 থেকে শুরু।',
      pricing_info: 'যোগ্য বেসিক ওয়েবসাইট ₹49 থেকে শুরু। অন্যান্য প্রজেক্টের দাম আপনার প্রয়োজন বোঝার পর জানানো হয় এবং কাজ শুরুর আগে লিখিতভাবে নিশ্চিত করা হয়।',
      projects_info: 'আমাদের প্রজেক্ট: {list}।',
      support_info: 'Support বিভাগ থেকে ₹19 দিয়ে নির্মাতাকে সমর্থন করতে পারেন। এতে আপনার UPI অ্যাপ পরিমাণসহ খুলবে। সমর্থনে সেবার দাম বদলায় না।',
      hire_info: 'আমরা পার্ট-টাইম Frontend, Backend/Python ও UI/UX কর্মী নিচ্ছি। আবেদনের জন্য Hiring বিভাগ দেখুন, বা এখানেই অনুরোধ পাঠান।',
      q_service: 'আপনার কোন সেবা দরকার?', q_project: 'এটি কি আমাদের কোনো প্রজেক্ট সম্পর্কিত?', q_name: 'আপনার নাম কী?',
      q_details: 'সংক্ষেপে বলুন, ওয়েবসাইট বা টুলটি কী করবে?', q_budget: 'আপনার বাজেট কত?',
      q_timeline: 'কবে প্রয়োজন?', q_phone: 'WhatsApp বা ফোন নম্বর (ঐচ্ছিক)।', q_email: 'আপনার ইমেল, যাতে আমরা উত্তর দিতে পারি।',
      o_other: 'অন্যান্য / নিশ্চিত নই', o_newidea: 'না, এটি একটি নতুন ধারণা', o_skip: 'বাদ দিন',
      bud1: 'স্টার্টার (বেসিক ওয়েবসাইট, ₹49 থেকে)', bud2: 'বিজনেস ওয়েবসাইট', bud3: 'কাস্টম প্রজেক্ট', bud4: 'নিশ্চিত নই, পরামর্শ দিন',
      tl1: 'যত তাড়াতাড়ি সম্ভব', tl2: '২ সপ্তাহের মধ্যে', tl3: 'এক মাসের মধ্যে', tl4: 'নমনীয়',
      summary_intro: 'এটি আপনার অনুরোধ। দেখে নিন, তারপর পাঠানোর উপায় বেছে নিন।',
      b_send: 'স্বয়ংক্রিয়ভাবে পাঠান', b_gmail: 'Gmail-এ খুলুন', b_wa: 'WhatsApp', b_site: 'DSX Production ওয়েবসাইট', b_restart: 'আবার শুরু করুন',
      opening_site: 'DSX Production ওয়েবসাইট নতুন ট্যাবে খুলছি।', sending: 'আপনার অনুরোধ পাঠানো হচ্ছে...',
      sent: 'ধন্যবাদ! আপনার অনুরোধ পাঠানো হয়েছে। আমরা {email}-এ উত্তর দেব।',
      fail: 'এখন স্বয়ংক্রিয়ভাবে পাঠানো যাচ্ছে না। একই অনুরোধ Gmail বা WhatsApp-এ পাঠাতে পারেন।',
      retry: 'আবার চেষ্টা করুন', wait: 'অনুগ্রহ করে {s} সেকেন্ড অপেক্ষা করে আবার পাঠান।',
      type_answer: 'অনুগ্রহ করে আপনার উত্তর লিখুন।', bad_email: 'অনুগ্রহ করে সঠিক ইমেল লিখুন।',
      pick: 'অনুগ্রহ করে নিচের বিকল্প থেকে বেছে নিন, বা উত্তর লিখুন।',
      unknown: 'বুঝতে পারিনি। নিচ থেকে বেছে নিন, বা লিখুন: services, pricing, projects, support, hire বা enquiry।',
      L_service: 'সেবা', L_project: 'প্রজেক্ট', L_name: 'নাম', L_details: 'বিবরণ', L_budget: 'বাজেট', L_timeline: 'সময়সীমা', L_phone: 'ফোন', L_email: 'ইমেল',
      new_enquiry: 'নতুন অনুরোধ', input_ph: 'বার্তা লিখুন...', send: 'পাঠান', skipped: 'বাদ দেওয়া হয়েছে',
      no_projects: 'আমাদের প্রজেক্ট Work বিভাগে আছে।',
    },
    ur: {
      sub: 'رہنمائی شدہ درخواست · Dev Srivastava', lang_prompt: 'براہ کرم اپنی زبان منتخب کریں۔',
      greet: 'خوش آمدید! میں DSX AI ہوں۔ میں Dev Srivastava کے کام کے بارے میں سوالات کے جواب دے سکتا ہوں اور واضح درخواست بھیجنے میں مدد کر سکتا ہوں۔',
      menu_prompt: 'آج میں آپ کی کیسے مدد کر سکتا ہوں؟ نیچے سے انتخاب کریں یا اپنا سوال لکھیں۔',
      m_enquiry: 'درخواست شروع کریں', m_services: 'خدمات', m_pricing: 'قیمتیں', m_projects: 'ہمارے پروجیکٹس', m_support: 'سپورٹ (₹19)', m_hire: 'پارٹ ٹائم ملازمت', m_site: 'DSX Production ویب سائٹ دیکھیں', m_lang: 'زبان تبدیل کریں',
      services_info: 'ہم بناتے ہیں: {list}۔ اہل بنیادی ویب سائٹس ₹49 سے شروع ہوتی ہیں۔',
      pricing_info: 'اہل بنیادی ویب سائٹس ₹49 سے شروع ہوتی ہیں۔ دیگر پروجیکٹس کی قیمت آپ کی ضرورت سمجھنے کے بعد بتائی جاتی ہے اور کام شروع ہونے سے پہلے تحریری طور پر طے ہوتی ہے۔',
      projects_info: 'ہمارے پروجیکٹس: {list}۔',
      support_info: 'آپ Support سیکشن سے ₹19 میں تخلیق کار کی مدد کر سکتے ہیں۔ اس سے آپ کی UPI ایپ رقم بھری ہوئی کھلے گی۔ سپورٹ سے خدمات کی قیمت نہیں بدلتی۔',
      hire_info: 'ہم پارٹ ٹائم Frontend، Backend/Python اور UI/UX ٹیم کے لوگ بھرتی کر رہے ہیں۔ درخواست کے لیے Hiring سیکشن دیکھیں، یا یہیں درخواست بھیجیں۔',
      q_service: 'آپ کو کون سی خدمت چاہیے؟', q_project: 'کیا یہ ہمارے کسی پروجیکٹ کے بارے میں ہے؟', q_name: 'آپ کا نام کیا ہے؟',
      q_details: 'مختصراً بتائیں، ویب سائٹ یا ٹول کو کیا کرنا چاہیے؟', q_budget: 'آپ کا بجٹ کتنا ہے؟',
      q_timeline: 'آپ کو کب تک چاہیے؟', q_phone: 'WhatsApp یا فون نمبر (اختیاری)۔', q_email: 'آپ کا ای میل، تاکہ ہم جواب دے سکیں۔',
      o_other: 'دیگر / یقین نہیں', o_newidea: 'نہیں، یہ ایک نیا خیال ہے', o_skip: 'چھوڑیں',
      bud1: 'اسٹارٹر (بنیادی ویب سائٹ، ₹49 سے)', bud2: 'بزنس ویب سائٹ', bud3: 'کسٹم پروجیکٹ', bud4: 'یقین نہیں، مشورہ دیں',
      tl1: 'جلد از جلد', tl2: '2 ہفتوں کے اندر', tl3: 'ایک مہینے کے اندر', tl4: 'لچکدار',
      summary_intro: 'یہ آپ کی درخواست ہے۔ دیکھ لیں، پھر بھیجنے کا طریقہ منتخب کریں۔',
      b_send: 'خودکار طور پر بھیجیں', b_gmail: 'Gmail میں کھولیں', b_wa: 'WhatsApp', b_site: 'DSX Production ویب سائٹ', b_restart: 'دوبارہ شروع کریں',
      opening_site: 'DSX Production ویب سائٹ نئے ٹیب میں کھول رہا ہوں۔', sending: 'آپ کی درخواست بھیجی جا رہی ہے...',
      sent: 'شکریہ! آپ کی درخواست بھیج دی گئی ہے۔ ہم {email} پر جواب دیں گے۔',
      fail: 'ابھی خودکار طور پر بھیجنا دستیاب نہیں۔ آپ یہی درخواست Gmail یا WhatsApp سے بھیج سکتے ہیں۔',
      retry: 'دوبارہ کوشش کریں', wait: 'براہ کرم {s} سیکنڈ انتظار کر کے دوبارہ بھیجیں۔',
      type_answer: 'براہ کرم اپنا جواب لکھیں۔', bad_email: 'براہ کرم درست ای میل پتہ لکھیں۔',
      pick: 'براہ کرم نیچے دیے گئے اختیارات میں سے منتخب کریں، یا اپنا جواب لکھیں۔',
      unknown: 'میں سمجھ نہیں سکا۔ نیچے سے منتخب کریں، یا لکھیں: services، pricing، projects، support، hire یا enquiry۔',
      L_service: 'خدمت', L_project: 'پروجیکٹ', L_name: 'نام', L_details: 'تفصیل', L_budget: 'بجٹ', L_timeline: 'مدت', L_phone: 'فون', L_email: 'ای میل',
      new_enquiry: 'نئی درخواست', input_ph: 'اپنا پیغام لکھیں...', send: 'بھیجیں', skipped: 'چھوڑ دیا گیا',
      no_projects: 'ہمارے پروجیکٹس Work سیکشن میں ہیں۔',
    },
    ar: {
      sub: 'طلب موجّه · Dev Srivastava', lang_prompt: 'يرجى اختيار لغتك.',
      greet: 'مرحبًا! أنا DSX AI. أستطيع الإجابة عن أسئلة حول أعمال Dev Srivastava ومساعدتك في إرسال طلب واضح.',
      menu_prompt: 'كيف يمكنني مساعدتك اليوم؟ اختر من الخيارات أدناه أو اكتب سؤالك.',
      m_enquiry: 'بدء طلب', m_services: 'الخدمات', m_pricing: 'الأسعار', m_projects: 'مشاريعنا', m_support: 'الدعم (₹19)', m_hire: 'وظائف بدوام جزئي', m_site: 'زيارة موقع DSX Production', m_lang: 'تغيير اللغة',
      services_info: 'نحن نبني: {list}. تبدأ المواقع الأساسية المؤهلة من ₹49.',
      pricing_info: 'تبدأ المواقع الأساسية المؤهلة من ₹49. تُحدَّد أسعار المشاريع الأخرى بعد فهم احتياجاتك، ويتم تأكيد السعر كتابيًا قبل بدء العمل.',
      projects_info: 'مشاريعنا: {list}.',
      support_info: 'يمكنك دعم المنشئ بمبلغ ₹19 من قسم الدعم. سيفتح تطبيق UPI الخاص بك والمبلغ معبّأ. الدعم لا يغيّر أسعار الخدمات.',
      hire_info: 'نحن نوظف مطورين ومصممين بدوام جزئي (Frontend وBackend/Python وUI/UX). استخدم قسم التوظيف للتقديم، أو ابدأ طلبًا هنا.',
      q_service: 'ما الخدمة التي تحتاجها؟', q_project: 'هل يتعلق هذا بأحد مشاريعنا؟', q_name: 'ما اسمك؟',
      q_details: 'باختصار، ماذا يجب أن يفعل الموقع أو الأداة؟', q_budget: 'ما هو نطاق ميزانيتك؟',
      q_timeline: 'متى تحتاجه؟', q_phone: 'رقم واتساب أو الهاتف (اختياري).', q_email: 'بريدك الإلكتروني حتى نتمكن من الرد.',
      o_other: 'أخرى / غير متأكد', o_newidea: 'لا، إنها فكرة جديدة', o_skip: 'تخطّي',
      bud1: 'مبتدئ (موقع أساسي، من ₹49)', bud2: 'موقع أعمال', bud3: 'مشروع مخصص', bud4: 'غير متأكد، أحتاج نصيحة',
      tl1: 'في أقرب وقت', tl2: 'خلال أسبوعين', tl3: 'خلال شهر', tl4: 'مرن',
      summary_intro: 'هذا هو طلبك. راجعه، ثم اختر طريقة الإرسال.',
      b_send: 'إرسال تلقائي', b_gmail: 'فتح في Gmail', b_wa: 'واتساب', b_site: 'موقع DSX Production', b_restart: 'البدء من جديد',
      opening_site: 'جارٍ فتح موقع DSX Production في تبويب جديد.', sending: 'جارٍ إرسال طلبك...',
      sent: 'شكرًا! تم إرسال طلبك. سنرد على {email}.',
      fail: 'الإرسال التلقائي غير متاح الآن. يمكنك إرسال الطلب نفسه عبر Gmail أو واتساب.',
      retry: 'حاول مرة أخرى', wait: 'يرجى الانتظار {s} ثانية قبل الإرسال مرة أخرى.',
      type_answer: 'يرجى كتابة إجابتك.', bad_email: 'يرجى إدخال بريد إلكتروني صحيح.',
      pick: 'يرجى الاختيار من الخيارات، أو كتابة إجابتك.',
      unknown: 'لم أفهم. اختر من الخيارات أدناه، أو اكتب: services أو pricing أو projects أو support أو hire أو enquiry.',
      L_service: 'الخدمة', L_project: 'المشروع', L_name: 'الاسم', L_details: 'التفاصيل', L_budget: 'الميزانية', L_timeline: 'المدة', L_phone: 'الهاتف', L_email: 'البريد',
      new_enquiry: 'طلب جديد', input_ph: 'اكتب رسالتك...', send: 'إرسال', skipped: 'تم التخطي',
      no_projects: 'مشاريعنا موجودة في قسم الأعمال.',
    },
    es: {
      sub: 'Consulta guiada · Dev Srivastava', lang_prompt: 'Elige tu idioma.',
      greet: 'Hola, soy DSX AI. Puedo responder preguntas sobre el trabajo de Dev Srivastava y ayudarte a enviar una consulta clara.',
      menu_prompt: '¿En qué puedo ayudarte hoy? Elige una opción abajo o escribe tu pregunta.',
      m_enquiry: 'Iniciar una consulta', m_services: 'Servicios', m_pricing: 'Precios', m_projects: 'Nuestros proyectos', m_support: 'Apoyo (₹19)', m_hire: 'Trabajos a tiempo parcial', m_site: 'Visitar el sitio de DSX Production', m_lang: 'Cambiar idioma',
      services_info: 'Creamos: {list}. Los sitios básicos elegibles empiezan en ₹49.',
      pricing_info: 'Los sitios básicos elegibles empiezan en ₹49. Otros proyectos se cotizan después de entender tus necesidades, y el precio se confirma por escrito antes de empezar.',
      projects_info: 'Nuestros proyectos: {list}.',
      support_info: 'Puedes apoyar al creador con ₹19 desde la sección de Apoyo. Se abrirá tu app UPI con el monto ya escrito. El apoyo nunca cambia los precios de los servicios.',
      hire_info: 'Estamos contratando desarrolladores Frontend, Backend/Python y diseñadores UI/UX a tiempo parcial. Usa la sección de Contratación para postular, o inicia una consulta aquí.',
      q_service: '¿Qué servicio necesitas?', q_project: '¿Esto es sobre uno de nuestros proyectos?', q_name: '¿Cuál es tu nombre?',
      q_details: 'Brevemente, ¿qué debe hacer el sitio o la herramienta?', q_budget: '¿Cuál es tu presupuesto?',
      q_timeline: '¿Cuándo lo necesitas?', q_phone: 'Número de WhatsApp o teléfono (opcional).', q_email: 'Tu correo, para poder responderte.',
      o_other: 'Otro / no estoy seguro', o_newidea: 'No, es una idea nueva', o_skip: 'Omitir',
      bud1: 'Inicial (sitio básico, desde ₹49)', bud2: 'Sitio para negocio', bud3: 'Proyecto a medida', bud4: 'No estoy seguro, asesórame',
      tl1: 'Lo antes posible', tl2: 'En 2 semanas', tl3: 'En un mes', tl4: 'Flexible',
      summary_intro: 'Este es tu resumen. Revísalo y elige cómo enviarlo.',
      b_send: 'Enviar automáticamente', b_gmail: 'Abrir en Gmail', b_wa: 'WhatsApp', b_site: 'Sitio de DSX Production', b_restart: 'Empezar de nuevo',
      opening_site: 'Abriendo el sitio de DSX Production en una pestaña nueva.', sending: 'Enviando tu consulta...',
      sent: '¡Gracias! Tu consulta fue enviada. Responderemos a {email}.',
      fail: 'El envío automático no está disponible ahora. Puedes enviar la misma consulta desde Gmail o WhatsApp.',
      retry: 'Intentar de nuevo', wait: 'Espera {s} segundos antes de enviar de nuevo.',
      type_answer: 'Escribe tu respuesta.', bad_email: 'Introduce un correo válido.',
      pick: 'Elige una de las opciones, o escribe tu respuesta.',
      unknown: 'No entendí. Elige una opción abajo, o escribe: services, pricing, projects, support, hire o enquiry.',
      L_service: 'Servicio', L_project: 'Proyecto', L_name: 'Nombre', L_details: 'Detalles', L_budget: 'Presupuesto', L_timeline: 'Plazo', L_phone: 'Teléfono', L_email: 'Correo',
      new_enquiry: 'Nueva consulta', input_ph: 'Escribe un mensaje...', send: 'Enviar', skipped: 'Omitido',
      no_projects: 'Nuestros proyectos están en la sección Trabajos.',
    },
    fr: {
      sub: 'Demande guidée · Dev Srivastava', lang_prompt: 'Veuillez choisir votre langue.',
      greet: 'Bonjour ! Je suis DSX AI. Je peux répondre aux questions sur le travail de Dev Srivastava et vous aider à envoyer une demande claire.',
      menu_prompt: 'Comment puis-je vous aider aujourd’hui ? Choisissez une option ci-dessous ou écrivez votre question.',
      m_enquiry: 'Faire une demande', m_services: 'Services', m_pricing: 'Tarifs', m_projects: 'Nos projets', m_support: 'Soutien (₹19)', m_hire: 'Emplois à temps partiel', m_site: 'Voir le site DSX Production', m_lang: 'Changer de langue',
      services_info: 'Nous réalisons : {list}. Les sites de base éligibles commencent à ₹49.',
      pricing_info: 'Les sites de base éligibles commencent à ₹49. Les autres projets sont chiffrés après avoir compris vos besoins, et le prix est confirmé par écrit avant le début du travail.',
      projects_info: 'Nos projets : {list}.',
      support_info: 'Vous pouvez soutenir le créateur avec ₹19 depuis la section Soutien. Votre application UPI s’ouvre avec le montant déjà saisi. Le soutien ne change jamais les prix des services.',
      hire_info: 'Nous recrutons des développeurs Frontend, Backend/Python et des designers UI/UX à temps partiel. Utilisez la section Recrutement pour postuler, ou faites une demande ici.',
      q_service: 'De quel service avez-vous besoin ?', q_project: 'Est-ce à propos d’un de nos projets ?', q_name: 'Quel est votre nom ?',
      q_details: 'En bref, que doit faire le site ou l’outil ?', q_budget: 'Quelle est votre fourchette de budget ?',
      q_timeline: 'Pour quand en avez-vous besoin ?', q_phone: 'Numéro WhatsApp ou téléphone (facultatif).', q_email: 'Votre e-mail, pour que nous puissions répondre.',
      o_other: 'Autre / pas sûr', o_newidea: 'Non, c’est une nouvelle idée', o_skip: 'Passer',
      bud1: 'Starter (site de base, dès ₹49)', bud2: 'Site professionnel', bud3: 'Projet sur mesure', bud4: 'Pas sûr, conseillez-moi',
      tl1: 'Dès que possible', tl2: 'Sous 2 semaines', tl3: 'Sous un mois', tl4: 'Souple',
      summary_intro: 'Voici votre demande. Vérifiez-la, puis choisissez comment l’envoyer.',
      b_send: 'Envoyer automatiquement', b_gmail: 'Ouvrir dans Gmail', b_wa: 'WhatsApp', b_site: 'Site DSX Production', b_restart: 'Recommencer',
      opening_site: 'Ouverture du site DSX Production dans un nouvel onglet.', sending: 'Envoi de votre demande...',
      sent: 'Merci ! Votre demande a été envoyée. Nous répondrons à {email}.',
      fail: 'L’envoi automatique n’est pas disponible pour le moment. Vous pouvez envoyer la même demande depuis Gmail ou WhatsApp.',
      retry: 'Réessayer', wait: 'Veuillez attendre {s} secondes avant de renvoyer.',
      type_answer: 'Veuillez écrire votre réponse.', bad_email: 'Veuillez saisir une adresse e-mail valide.',
      pick: 'Choisissez une option, ou écrivez votre réponse.',
      unknown: 'Je n’ai pas compris. Choisissez une option ci-dessous, ou écrivez : services, pricing, projects, support, hire ou enquiry.',
      L_service: 'Service', L_project: 'Projet', L_name: 'Nom', L_details: 'Détails', L_budget: 'Budget', L_timeline: 'Délai', L_phone: 'Téléphone', L_email: 'E-mail',
      new_enquiry: 'Nouvelle demande', input_ph: 'Écrivez un message...', send: 'Envoyer', skipped: 'Passé',
      no_projects: 'Nos projets sont dans la section Travaux.',
    },
    pt: {
      sub: 'Contato guiado · Dev Srivastava', lang_prompt: 'Escolha o seu idioma.',
      greet: 'Olá! Eu sou o DSX AI. Posso responder perguntas sobre o trabalho do Dev Srivastava e ajudar você a enviar um pedido claro.',
      menu_prompt: 'Como posso ajudar hoje? Escolha uma opção abaixo ou digite sua pergunta.',
      m_enquiry: 'Fazer um pedido', m_services: 'Serviços', m_pricing: 'Preços', m_projects: 'Nossos projetos', m_support: 'Apoio (₹19)', m_hire: 'Vagas de meio período', m_site: 'Visitar o site da DSX Production', m_lang: 'Mudar idioma',
      services_info: 'Criamos: {list}. Sites básicos elegíveis começam em ₹49.',
      pricing_info: 'Sites básicos elegíveis começam em ₹49. Outros projetos são orçados depois de entendermos suas necessidades, e o preço é confirmado por escrito antes do início do trabalho.',
      projects_info: 'Nossos projetos: {list}.',
      support_info: 'Você pode apoiar o criador com ₹19 pela seção de Apoio. Seu app UPI abre com o valor já preenchido. O apoio nunca muda os preços dos serviços.',
      hire_info: 'Estamos contratando desenvolvedores Frontend, Backend/Python e designers UI/UX de meio período. Use a seção de Vagas para se candidatar, ou faça um pedido aqui.',
      q_service: 'Qual serviço você precisa?', q_project: 'Isso é sobre um dos nossos projetos?', q_name: 'Qual é o seu nome?',
      q_details: 'Resumidamente, o que o site ou a ferramenta deve fazer?', q_budget: 'Qual é a sua faixa de orçamento?',
      q_timeline: 'Para quando você precisa?', q_phone: 'WhatsApp ou telefone (opcional).', q_email: 'Seu e-mail, para podermos responder.',
      o_other: 'Outro / não tenho certeza', o_newidea: 'Não, é uma ideia nova', o_skip: 'Pular',
      bud1: 'Inicial (site básico, a partir de ₹49)', bud2: 'Site para empresa', bud3: 'Projeto personalizado', bud4: 'Não tenho certeza, me oriente',
      tl1: 'O quanto antes', tl2: 'Em 2 semanas', tl3: 'Em um mês', tl4: 'Flexível',
      summary_intro: 'Este é o seu pedido. Confira e escolha como enviar.',
      b_send: 'Enviar automaticamente', b_gmail: 'Abrir no Gmail', b_wa: 'WhatsApp', b_site: 'Site da DSX Production', b_restart: 'Começar de novo',
      opening_site: 'Abrindo o site da DSX Production em uma nova aba.', sending: 'Enviando seu pedido...',
      sent: 'Obrigado! Seu pedido foi enviado. Responderemos para {email}.',
      fail: 'O envio automático não está disponível agora. Você pode enviar o mesmo pedido pelo Gmail ou WhatsApp.',
      retry: 'Tentar novamente', wait: 'Aguarde {s} segundos antes de enviar de novo.',
      type_answer: 'Digite sua resposta.', bad_email: 'Digite um e-mail válido.',
      pick: 'Escolha uma das opções, ou digite sua resposta.',
      unknown: 'Não entendi. Escolha uma opção abaixo, ou digite: services, pricing, projects, support, hire ou enquiry.',
      L_service: 'Serviço', L_project: 'Projeto', L_name: 'Nome', L_details: 'Detalhes', L_budget: 'Orçamento', L_timeline: 'Prazo', L_phone: 'Telefone', L_email: 'E-mail',
      new_enquiry: 'Novo pedido', input_ph: 'Digite uma mensagem...', send: 'Enviar', skipped: 'Pulado',
      no_projects: 'Nossos projetos estão na seção Trabalhos.',
    },
    zh: {
      sub: '引导式咨询 · Dev Srivastava', lang_prompt: '请选择您的语言。',
      greet: '您好！我是 DSX AI。我可以回答关于 Dev Srivastava 作品的问题，并帮您发送清晰的咨询。',
      menu_prompt: '今天我能帮您做什么？请在下方选择，或输入您的问题。',
      m_enquiry: '开始咨询', m_services: '服务', m_pricing: '价格', m_projects: '我们的项目', m_support: '支持 (₹19)', m_hire: '兼职工作', m_site: '访问 DSX Production 网站', m_lang: '更改语言',
      services_info: '我们提供：{list}。符合条件的基础网站从 ₹49 起。',
      pricing_info: '符合条件的基础网站从 ₹49 起。其他项目在了解您的需求后报价，开工前会以书面形式确认价格。',
      projects_info: '我们的项目：{list}。',
      support_info: '您可以在“支持”部分用 ₹19 支持创作者。它会打开您的 UPI 应用并已填好金额。支持不会改变任何服务的价格。',
      hire_info: '我们正在招聘兼职的前端、后端/Python 和 UI/UX 人员。请到“招聘”部分申请，或在这里发起咨询。',
      q_service: '您需要哪项服务？', q_project: '这是关于我们的某个项目吗？', q_name: '您的姓名是？',
      q_details: '请简单说明，网站或工具需要实现什么？', q_budget: '您的预算范围是？',
      q_timeline: '您希望什么时候完成？', q_phone: 'WhatsApp 或电话号码（可选）。', q_email: '您的邮箱，方便我们回复。',
      o_other: '其他 / 不确定', o_newidea: '不，这是一个新想法', o_skip: '跳过',
      bud1: '入门（基础网站，₹49 起）', bud2: '企业网站', bud3: '定制项目', bud4: '不确定，请给建议',
      tl1: '越快越好', tl2: '两周内', tl3: '一个月内', tl4: '灵活',
      summary_intro: '这是您的咨询内容。请核对，然后选择发送方式。',
      b_send: '自动发送', b_gmail: '在 Gmail 中打开', b_wa: 'WhatsApp', b_site: 'DSX Production 网站', b_restart: '重新开始',
      opening_site: '正在新标签页中打开 DSX Production 网站。', sending: '正在发送您的咨询...',
      sent: '谢谢！您的咨询已发送。我们将回复至 {email}。',
      fail: '目前无法自动发送。您可以通过 Gmail 或 WhatsApp 发送相同的内容。',
      retry: '重试', wait: '请等待 {s} 秒后再次发送。',
      type_answer: '请输入您的回答。', bad_email: '请输入有效的邮箱地址。',
      pick: '请从选项中选择，或输入您的回答。',
      unknown: '我没有理解。请在下方选择，或输入：services、pricing、projects、support、hire 或 enquiry。',
      L_service: '服务', L_project: '项目', L_name: '姓名', L_details: '详情', L_budget: '预算', L_timeline: '时间', L_phone: '电话', L_email: '邮箱',
      new_enquiry: '新咨询', input_ph: '输入消息...', send: '发送', skipped: '已跳过',
      no_projects: '我们的项目在“作品”部分。',
    },
  };

  // Fixed flow. Each question is shown in the visitor's language.
  const FLOW = [
    { key: 'service', q: 'q_service', options: () => SERVICES.concat([t('o_other')]) },
    { key: 'project', q: 'q_project', options: () => projectNames.concat([t('o_newidea')]) },
    { key: 'name', q: 'q_name', text: true },
    { key: 'details', q: 'q_details', text: true },
    { key: 'budget', q: 'q_budget', options: () => [t('bud1'), t('bud2'), t('bud3'), t('bud4')] },
    { key: 'timeline', q: 'q_timeline', options: () => [t('tl1'), t('tl2'), t('tl3'), t('tl4')] },
    { key: 'phone', q: 'q_phone', text: true, optional: true },
    { key: 'email', q: 'q_email', text: true, email: true },
  ];

  const MENU = ['m_enquiry', 'm_services', 'm_pricing', 'm_projects', 'm_support', 'm_hire', 'm_site', 'm_lang'];
  const KEYWORDS = {
    m_enquiry: ['enquiry', 'inquiry', 'start', 'order', 'quote', 'contact'],
    m_services: ['service', 'services'],
    m_pricing: ['price', 'pricing', 'cost', 'rate'],
    m_projects: ['project', 'projects', 'work', 'portfolio'],
    m_support: ['support', 'coffee', 'donate', 'upi', 'pay'],
    m_hire: ['hire', 'job', 'jobs', 'part-time', 'part time', 'developer'],
    m_site: ['website', 'site', 'official'],
    m_lang: ['language', 'lang'],
  };

  const state = { lang: 'en', idx: 0, answers: {}, lastSent: 0, sending: false, started: false, pending: null };

  // ---- Language helpers ----
  function t(key, vars) {
    const dict = T[state.lang] || T.en;
    let s = dict[key] != null ? dict[key] : T.en[key];
    if (s == null) s = key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
    return s;
  }
  function applyLangUI() {
    const code = state.lang;
    panel.dir = RTL[code] ? 'rtl' : 'ltr';
    panel.lang = HTML_LANG[code] || code;
    const sub = panel.querySelector('.ai-head span');
    if (sub) sub.textContent = t('sub');
    input.placeholder = t('input_ph');
    input.setAttribute('aria-label', t('input_ph'));
    if (sendBtn) sendBtn.textContent = t('send');
  }

  // ---- Conversation queue: bot replies arrive one after another, with a typing pause ----
  let chain = Promise.resolve();
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function queue(task) {
    chain = chain.then(task).catch(() => {});
    return chain;
  }
  function scroll() { log.scrollTop = log.scrollHeight; }
  function bubble(text, who) {
    const b = document.createElement('div');
    b.className = 'ai-msg ' + (who === 'user' ? 'b-user' : 'b-bot');
    b.textContent = text;
    log.append(b);
    scroll();
  }
  function bot(text) {
    return queue(async () => {
      const typing = document.createElement('div');
      typing.className = 'ai-msg b-bot ai-typing';
      typing.setAttribute('aria-label', 'DSX AI is typing');
      typing.innerHTML = '<span></span><span></span><span></span>';
      log.append(typing); scroll();
      await wait(Math.min(1400, 650 + text.length * 14));
      typing.remove();
      bubble(text, 'bot');
    });
  }
  function user(text) { bubble(text, 'user'); }

  // Options open as a list inside the chat. Tapping one sends it at once.
  function clearOptions() {
    const old = document.getElementById('ai-options-live');
    if (old) old.remove();
    state.pending = null;
  }
  function options(list, onPick, isMenu) {
    return queue(async () => {
      clearOptions();
      const box = document.createElement('div');
      box.className = 'ai-options';
      box.id = 'ai-options-live';
      box.setAttribute('role', 'listbox');
      list.forEach((label) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ai-opt';
        b.setAttribute('role', 'option');
        b.textContent = label;
        b.addEventListener('click', () => {
          clearOptions();
          user(label);
          onPick(label);
        });
        box.append(b);
      });
      log.append(box); scroll();
      state.pending = { type: 'options', list, onPick, isMenu: !!isMenu };
    });
  }
  function summaryBlock(text) {
    return queue(async () => {
      const pre = document.createElement('pre');
      pre.className = 'ai-summary';
      pre.textContent = text;
      log.append(pre); scroll();
    });
  }

  // ---- Menu and flow ----
  function showMenu() {
    bot(t('menu_prompt'));
    options(MENU.map((k) => t(k)), (label) => {
      const key = MENU.find((k) => t(k) === label);
      handleMenu(key);
    }, true);
  }

  function handleMenu(key) {
    switch (key) {
      case 'm_enquiry':
        state.idx = 0; state.answers = {};
        askCurrent();
        break;
      case 'm_services':
        bot(t('services_info', { list: SERVICES.join(', ') })); showMenu(); break;
      case 'm_pricing':
        bot(t('pricing_info')); showMenu(); break;
      case 'm_projects':
        bot(projectNames.length ? t('projects_info', { list: projectNames.join(', ') }) : t('no_projects')); showMenu(); break;
      case 'm_support':
        bot(t('support_info')); showMenu(); break;
      case 'm_hire':
        bot(t('hire_info')); showMenu(); break;
      case 'm_site':
        bot(t('opening_site'));
        queue(() => { window.open(OFFICIAL_SITE, '_blank', 'noopener,noreferrer'); });
        showMenu();
        break;
      case 'm_lang':
        bot(T.en.lang_prompt);
        options(LANGS.map((l) => l[1]), (label) => {
          const found = LANGS.find((l) => l[1] === label);
          setLang(found[0]);
        });
        break;
      default: showMenu();
    }
  }

  function setLang(code) {
    state.lang = code;
    applyLangUI();
    user(LANGS.find((l) => l[0] === code)[1]);
    bot(t('greet'));
    showMenu();
  }

  function askCurrent() {
    if (state.idx >= FLOW.length) { showSummary(); return; }
    const q = FLOW[state.idx];
    bot(t(q.q));
    if (q.options) {
      options(q.options(), (label) => answer(q, label));
    } else {
      if (q.optional) {
        // Skip is offered as a list item; typing also works.
        options([t('o_skip')], () => answer(q, t('skipped')));
      }
      state.pending = { type: 'text', q };
    }
  }

  function answer(q, value) {
    clearOptions();
    state.answers[q.key] = value;
    state.idx += 1;
    askCurrent();
  }

  // ---- Summary ----
  function summaryText() {
    return FLOW.map((q) => {
      const label = t('L_' + q.key);
      return label + ': ' + (state.answers[q.key] || '-');
    }).join('\n');
  }

  function showSummary() {
    bot(t('summary_intro'));
    summaryBlock(summaryText());
    options([t('b_send'), t('b_gmail'), t('b_wa'), t('b_site'), t('b_restart')], (label) => {
      if (label === t('b_send')) sendAutomatic();
      else if (label === t('b_gmail')) openGmail();
      else if (label === t('b_wa')) openWhatsApp();
      else if (label === t('b_site')) { queue(() => window.open(OFFICIAL_SITE, '_blank', 'noopener,noreferrer')); showMenu(); }
      else { state.idx = 0; state.answers = {}; showMenu(); }
    });
  }

  function subject() {
    return 'DSX AI enquiry from portfolio: ' + (state.answers.service || 'general');
  }
  function gmailUrl() {
    return 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(RECIPIENT) +
      '&su=' + encodeURIComponent(subject()) + '&body=' + encodeURIComponent(summaryText());
  }
  function openGmail() { window.open(gmailUrl(), '_blank', 'noopener,noreferrer'); }
  function openWhatsApp() {
    const text = 'Hello Dev, I am sending an enquiry from your portfolio:\n\n' + summaryText();
    window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
  }

  function fallbackOptions() {
    options([t('retry'), t('b_gmail'), t('b_wa'), t('b_restart')], (label) => {
      if (label === t('retry')) sendAutomatic();
      else if (label === t('b_gmail')) openGmail();
      else if (label === t('b_wa')) openWhatsApp();
      else { state.idx = 0; state.answers = {}; showMenu(); }
    });
  }

  async function sendAutomatic() {
    if (state.sending) return;
    const left = COOLDOWN_MS - (Date.now() - state.lastSent);
    if (state.lastSent && left > 0) { bot(t('wait', { s: Math.ceil(left / 1000) })); return; }
    state.sending = true;
    bot(t('sending'));
    const a = state.answers;
    const payload = {
      _subject: subject(),
      _replyto: a.email,
      source: 'Dev Srivastava portfolio (DSX AI)',
      language: (LANGS.find((l) => l[0] === state.lang) || LANGS[0])[1],
      service: a.service, project: a.project, name: a.name, details: a.details,
      budget: a.budget, timeline: a.timeline, phone: a.phone, email: a.email,
    };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error('status ' + res.status);
      state.lastSent = Date.now();
      bot(t('sent', { email: a.email }));
      options([t('new_enquiry')], () => { state.idx = 0; state.answers = {}; showMenu(); });
    } catch (e) {
      bot(t('fail'));
      fallbackOptions();
    } finally {
      clearTimeout(timer);
      state.sending = false;
    }
  }

  // ---- Typed messages ----
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  // Matches a typed message to a menu item: the visitor's own language or English keywords.
  function matchMenuKey(lower) {
    return MENU.find((k) => t(k).toLowerCase() === lower || (KEYWORDS[k] || []).some((w) => lower.includes(w))) || null;
  }

  function handleTyped(text) {
    const pending = state.pending;
    if (pending && pending.type === 'options') {
      const lower = text.toLowerCase();
      const hit = pending.list.find((l) => l.toLowerCase() === lower) ||
        pending.list.find((l) => l.toLowerCase().includes(lower) || lower.includes(l.toLowerCase()));
      if (hit) {
        clearOptions(); user(text); pending.onPick(hit);
        return;
      }
      user(text);
      const key = pending.isMenu ? matchMenuKey(lower) : null;
      if (key) { clearOptions(); handleMenu(key); return; }
      bot(t('pick'));
      return;
    }
    if (pending && pending.type === 'text') {
      const q = pending.q;
      if (q.email && !validEmail(text)) { user(text); bot(t('bad_email')); return; }
      if (!q.optional && !text) { bot(t('type_answer')); return; }
      user(text);
      clearOptions();
      answer(q, text);
      return;
    }
    // Not in a question: match the message against the main menu.
    user(text);
    const key = matchMenuKey(text.toLowerCase());
    if (key) handleMenu(key);
    else { bot(t('unknown')); }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim().slice(0, 500);
    if (!text) return;
    input.value = '';
    handleTyped(text);
  });

  // ---- Start, open and close ----
  function openPanel() {
    panel.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    if (!state.started) {
      state.started = true;
      applyLangUI();
      bot('Hello! I am DSX AI. Please choose your language. / कृपया अपनी भाषा चुनें।');
      options(LANGS.map((l) => l[1]), (label) => {
        const found = LANGS.find((l) => l[1] === label);
        setLang(found[0]);
      });
    }
    const close = panel.querySelector('.ai-close');
    if (close) close.focus();
  }
  function closePanel() {
    panel.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
    fab.focus();
  }

  fab.addEventListener('click', () => (panel.hidden ? openPanel() : closePanel()));
  panel.querySelector('.ai-close').addEventListener('click', closePanel);
  document.querySelectorAll('[data-open-ai]').forEach((b) => b.addEventListener('click', openPanel));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) closePanel(); });
})();
