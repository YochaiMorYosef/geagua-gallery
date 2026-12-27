import type { Locale } from "./dict";

/**
 * Copy for the "after" version. The Hebrew is Avishai's text file ("טקסט לאתר 2"), word for word.
 * Only change: the first design is now called 'געגוע' (was 'רחמים').
 */
const he = {
  nav: [
    { href: "/#collection", label: "דגמי הקולקציה" },
    { href: "/#story", label: "סיפור הגעגוע שלי" },
    { href: "/#b2b", label: "רכישה מוסדית" },
    { href: "/#faq", label: "שאלות ותשובות" },
    { href: "/#contact", label: "צור קשר" },
  ],
  brand: "גלריית געגוע",
  hero: {
    title: "פיסת געגוע לארץ ישראל אצלכם על הקיר",
    paras: [
      "קולקציית יצירות אמנות המשלבת בין פסוקי נחמה, אמונה וגעגוע לבין מבחנת חול אמיתי שנאסף מהר הבית וירושלים, מגוש קטיף ומכפר עזה.",
      "מזכרת חיה המעוררת זיכרון ותקווה בכל מבט – לבית, למשרד, וכמתנת הוקרה בעלת משמעות עמוקה.",
    ],
  },
  collection: {
    eyebrow: "קולקציית ההשקה",
    title: "ארבעה דגמים של זיכרון, געגוע ותקווה",
    sub: "כל יצירה מורכבת ממגזרת נייר עדינה, המשמשת כרקע למבחנת זכוכית שקופה החתומה בפקק שעם – ובתוכה חול אמיתי מאדמת הארץ.",
  },
  product: {
    model: "דגם",
    spec: "מפרט וגימור:",
    size: "מידות (כולל מסגרת):",
    depth: "עומק:",
    price: "מחיר:",
    vat: "(כולל מע״מ)",
    enlarge: (n: string) => `הגדלת התמונה של דגם ${n}`,
  },
  story: {
    title: "סיפור הגעגוע שלי",
    paras: [
      "הכל התחיל כמתנה לאדם יקר ואהוב, בכיר במערכת הביטחון. רציתי להעניק לו יצירה בעלת משמעות עמוקה – כזו שתהווה עבורו זיכרון חי והוקרה על גודל השליחות שהוא נושא על כתפיו.",
      "כתושב העוטף ממושב שובה, לאחר חודשים ארוכים של פינוי בעקבות אסון טבח-שמחת תורה התשפ״ד, היה לי ברור שהיצירה חייבת לחבר בין שני קצוות: הכאב על החורבן שעברנו מצד אחד, והחיבור השורשי והבלתי ניתן לניתוק שלנו לארץ ישראל מצד שני.",
      "כך נולדה היצירה הראשונה – דגם 'געגוע'. מבחינתי, החול מכפר עזה, מגוש קטיף ומירושלים מספר סיפור שלם: השבר של ה-7 באוקטובר הוא חוליה נוספת בשרשרת שמתחילה בחורבן גוש קטיף ובחורבן בית המקדש. לצד המבחנות שילבתי את פסוק הנחמה מישעיהו: ״בְּרֶגַע קָטֹן עֲזַבְתִּיךְ וּבְרַחֲמִים גְּדֹלִים אֲקַבְּצֵךְ״, מתוך אמונה שלמה ותקווה שכל הטוב עוד לפנינו.",
    ],
  },
  b2b: {
    title: "רכישה מוסדית ומתנות הוקרה",
    sub: "מחפשים תשורת הוקרה שמדברת בשפה של ערכים, שליחות ותקווה? היצירות של ״גלריית געגוע״ מותאמות במיוחד עבור יחידות צבאיות, מפקדים, רשויות מקומיות, משרדי ממשלה, ארגונים ומשלחות מחו״ל המחפשים מתנה מכובדת ומרגשת.",
    perks: [
      ["התאמה אישית:", "אפשרות להטבעת סמל יחידה, לוגו ארגון או הקדשה אישית על גבי המסגרת."],
      ["הטבות לכמויות:", "מחירים מיוחדים בהזמנה מרוכזת של 10 יחידות ומעלה."],
      ["לוגיסטיקה נוחה:", "אספקה מרוכזת וישירה לבסיס, ליחידה או למשרדי הארגון בכל רחבי הארץ."],
    ] as [string, string][],
    form: {
      formTitle: "לקבלת הצעת מחיר מוסדית השאירו פרטים ונחזור אליכם בהקדם:",
      contactName: "שם איש קשר",
      org: "שם היחידה / הגוף / הרשות",
      phone: "טלפון נייד",
      qty: "כמות מבוקשת",
      model: "בחירת דגם",
      notes: "הערות והקדשות",
      send: "שליחה לקבלת הצעת מחיר",
    },
  },
  faq: {
    title: "שאלות ותשובות",
    items: (lead: number, free: number) => [
      { q: "מי עומד מאחורי ״גלריית געגוע״?", a: "אני אבישי כהן, אמן-יוצר ויזם, בן 40, חסיד ברסלב, נשוי ואבא לארבעה ילדים מתוקים, תושב מושב שובה שבעוטף עזה. מאז אירועי ה-7 באוקטובר אני חש חיבור עמוק וגעגוע עז לארץ, לאדמה ולירושלים עיר הקודש. התחושות הללו מלוות אותי בתפילותיי ובסטודיו, והיצירות שלפניכם מבטאות את האהבה לארץ ואת האמונה בטוב שעוד יבוא עלינו בע״ה." },
      { q: "תוך כמה זמן אקבל את ההזמנה שלי?", a: `אנו נמצאים כעת בהשקת הסדרה הראשונה במתכונת הזמנה מוקדמת. כל תמונה מורכבת וממוסגרת בעבודת יד קפדנית במיוחד עבורכם, ולכן זמן האספקה עומד על עד ${lead} ימי עסקים. בהזמנת ${free} יחידות ומעלה – המשלוח עם שליח עד הבית ללא עלות.` },
      { q: "איך אפשר לדעת שהחול במבחנה אכן נאסף מהמקומות שצוינו?", a: "שאלה מצוינת וחשובה. לצערנו אין בדיקת מעבדה שיכולה להפיק ״תעודת זהות״ גיאוגרפית לחול, ולכן כאן נכנס האמון שבינינו. כאדם מאמין שהיושר והאמת הם נר לרגליו, אני מתחייב שכל החול שתקבלו נאסף על ידי באופן אישי באתרים הללו – וה׳ עדי." },
      { q: "התמונה כוללת מבחנות זכוכית – איך היא מוגנת במשלוח?", a: "כל יצירה נארזת בקפידה במיגון ייעודי המותאם למסגרת עומק ולמבחנות זכוכית, ונשלחת באחריות מלאה להגעה שלמה ובטוחה עד פתח ביתכם." },
      { q: "איך מתבצע התשלום?", a: "הסליקה באתר מאובטחת לחלוטין ומתבצעת באמצעות מערכת Grow (Morning) תחת העסק ״עשב בר״, כולל הפקת חשבונית מס/קבלה אוטומטית ישירות למייל." },
    ],
    portraitAlt: "אבישי כהן",
  },
  contact: { title: "יש לכם שאלות נוספות? דברו איתנו:", whatsapp: "וואטסאפ", form: "צור קשר" },
  rights: "© כל הזכויות שמורות לאבישי כהן – גלריית געגוע, ישראל 2026.",
};

export type AfterDict = typeof he;

const en: AfterDict = {
  nav: [
    { href: "/#collection", label: "The collection" },
    { href: "/#story", label: "My story of longing" },
    { href: "/#b2b", label: "Corporate orders" },
    { href: "/#faq", label: "Q&A" },
    { href: "/#contact", label: "Contact" },
  ],
  brand: "Gaagua Gallery",
  hero: {
    title: "A piece of longing for the Land of Israel on your wall",
    paras: [
      "A collection of artworks pairing verses of comfort, faith and longing with a vial of real sand gathered from the Temple Mount and Jerusalem, Gush Katif and Kfar Aza.",
      "A living keepsake that stirs memory and hope at every glance – for the home, the office, and as a gift of appreciation with deep meaning.",
    ],
  },
  collection: {
    eyebrow: "The launch collection",
    title: "Four designs of memory, longing and hope",
    sub: "Each piece is made of a delicate paper cut that serves as the backdrop for a clear glass vial sealed with cork – holding real sand from the soil of the Land.",
  },
  product: {
    model: "Design",
    spec: "Specification and finish:",
    size: "Size (incl. frame):",
    depth: "Depth:",
    price: "Price:",
    vat: "(VAT included)",
    enlarge: (n) => `Enlarge photo of ${n}`,
  },
  story: {
    title: "My story of longing",
    paras: [
      "It all began as a gift for someone dear to me, a senior figure in Israel's security establishment. I wanted to give him a piece with deep meaning – a living memory and a tribute to the weight of the mission he carries on his shoulders.",
      "As a resident of the Gaza border region, from Moshav Shuva, after long months of evacuation following the Simchat Torah massacre of 5784, it was clear to me that the piece had to bridge two ends: the pain of the destruction we lived through on one side, and our deep, unbreakable bond with the Land of Israel on the other.",
      "That is how the first piece was born – the 'Ga'agua' design. To me, the sand from Kfar Aza, Gush Katif and Jerusalem tells a whole story: the heartbreak of October 7th is another link in a chain that begins with the destruction of Gush Katif and the destruction of the Temple. Beside the vials I placed the verse of comfort from Isaiah: “For a small moment have I forsaken thee; but with great mercies will I gather thee,” with complete faith and hope that the best is still ahead of us.",
    ],
  },
  b2b: {
    title: "Corporate orders and gifts of appreciation",
    sub: "Looking for a gift of appreciation that speaks the language of values, mission and hope? Gaagua Gallery pieces are tailored for military units, commanders, local authorities, government offices, organizations and delegations from abroad looking for a dignified, moving gift.",
    perks: [
      ["Personalization:", "A unit emblem, company logo or personal dedication can be added to the frame."],
      ["Volume benefits:", "Special prices for bulk orders of 10 pieces or more."],
      ["Easy logistics:", "Bulk delivery straight to your base, unit or offices anywhere in Israel."],
    ],
    form: {
      formTitle: "For a corporate quote, leave your details and we'll get back to you shortly:",
      contactName: "Contact name",
      org: "Unit / organization / authority",
      phone: "Mobile phone",
      qty: "Quantity",
      model: "Choose a design",
      notes: "Notes and dedications",
      send: "Request a quote",
    },
  },
  faq: {
    title: "Questions & answers",
    items: (lead, free) => [
      { q: "Who is behind Gaagua Gallery?", a: "I'm Avishai Cohen, an artist and entrepreneur, 40, a Breslov Hasid, married and a father of four sweet children, living in Moshav Shuva on the Gaza border. Since October 7th I have felt a deep connection and a strong longing for the Land, its soil and the holy city of Jerusalem. These feelings accompany me in my prayers and in the studio, and the pieces before you express a love for the Land and faith in the good that is yet to come, with God's help." },
      { q: "How long until I receive my order?", a: `We are now launching the first series as a pre-order. Every piece is carefully assembled and framed by hand especially for you, so delivery takes up to ${lead} business days. On orders of ${free} pieces or more – courier delivery to your door is free.` },
      { q: "How can I know the sand really comes from the places mentioned?", a: "An excellent and important question. Unfortunately no lab test can produce a geographic “ID” for sand, so this is where our trust comes in. As someone for whom honesty and truth light the way, I promise that all the sand you receive was gathered by me personally at these sites – as God is my witness." },
      { q: "The piece includes glass vials – how is it protected in shipping?", a: "Each piece is carefully packed in dedicated protection made for deep frames and glass vials, and is shipped fully insured to arrive whole and safe at your door." },
      { q: "How do I pay?", a: "Payment on the site is fully secured through Grow (Morning) under the business “Esev Bar”, including an automatic tax invoice/receipt sent straight to your email." },
    ],
    portraitAlt: "Avishai Cohen",
  },
  contact: { title: "More questions? Talk to us:", whatsapp: "WhatsApp", form: "Contact us" },
  rights: "© All rights reserved to Avishai Cohen – Gaagua Gallery, Israel 2026.",
};

export const afterDicts: Record<Locale, AfterDict> = { he, en };
