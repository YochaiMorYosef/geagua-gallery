export type Locale = "he" | "en";
export const LOCALES: Locale[] = ["he", "en"];
export const LOCALE_COOKIE = "gg_lang";
export const dirOf = (l: Locale) => (l === "he" ? "rtl" : "ltr");

const he = {
  nav: { collection: "הקולקציה", story: "הסיפור", b2b: "לארגונים", faq: "שאלות", cart: "הסל שלי", cartAria: (n: number) => `סל הקניות, ${n} פריטים`, lang: "שפה" },
  hero: {
    eyebrow: "מהדורה ראשונה ממוספרת • בעבודת יד",
    lines: ["פיסת אדמת", "ארץ ישראל", "אצלכם על הקיר"],
    sub: "פסוקי נחמה, אמונה וגעגוע, ולצדם מבחנת חול אמיתי שנאסף ביד מהר הבית וירושלים, מגוש קטיף ומכפר עזה.",
    cta: "לבחירת יצירה",
    cta2: "מתנות הוקרה לארגונים",
  },
  soils: {
    eyebrow: "שלוש אדמות, סיפור אחד",
    keepScrolling: "המשיכו לגלול",
    aria: "שלוש האדמות",
    progress: "התקדמות",
    items: [
      { place: "ירושלים", sub: "הר הבית", line: "המקום שאליו מתפללים מכל קצוות תבל." },
      { place: "גוש קטיף", sub: "חולות הים", line: "זיכרון החורבן שלא נשכח, והחיבור שלא ניתק." },
      { place: "כפר עזה", sub: "אדמת השדה", line: "השבר של שמחת תורה, וההבטחה לצמוח מחדש." },
    ],
  },
  verse: { source: "ישעיהו נ״ד, ז׳", note: "הפסוק שליווה את היצירה הראשונה. מתוך אמונה שלמה שכל הטוב עוד לפנינו.", translation: "" },
  video: { eyebrow: "מקרוב", title: "לראות את היצירות באור", sub: "החול, הזכוכית, הזהב ועבודת היד. כך היצירות נראות במציאות." },
  collection: {
    eyebrow: "קולקציית ההשקה",
    title: "ארבעה דגמים של זיכרון, געגוע ותקווה",
    sub: "כל יצירה בנויה ממגזרת נייר עדינה בעבודת יד, שמשמשת רקע למבחנת זכוכית שקופה החתומה בפקק שעם, ובתוכה חול אמיתי מאדמת הארץ.",
  },
  product: {
    model: "דגם", size: "מידות", depth: "עומק", sandFrom: "חול מ", vat: "כולל מע״מ",
    add: "הוספה לסל", added: "נוסף לסל ✓", soldOut: "אזל מהמהדורה", allInCart: "כל המלאי כבר בסל",
    stockOut: "אזל מהמהדורה הנוכחית", stockOne: "נותרה יחידה אחרונה", stockFew: (n: number) => `נותרו ${n} יחידות בלבד`, stockOk: "זמין להזמנה מוקדמת",
    inc: "הוספת יחידה", dec: "הפחתת יחידה", artAria: (name: string) => `איור של דגם ${name}`,
  },
  craft: {
    title: "איך נולדת יצירה",
    steps: [
      { t: "החול נאסף ביד", d: "בהר הבית ובירושלים, בגוש קטיף ובכפר עזה. כל מבחנה ממולאת אחת-אחת." },
      { t: "הנייר נגזר ביד", d: "שתי שכבות בריסטול, לבן על גבי זהב או תכלת, בעיטור שער המקדש או דגל ישראל." },
      { t: "היצירה ממוסגרת עבורכם", d: "מסגרת עומק של 3 ס״מ, אריזת מיגון ייעודית ומשלוח באחריות מלאה." },
    ],
  },
  story: {
    byline: "אבישי כהן, אמן ויוצר, מושב שובה",
    title: "סיפור הגעגוע שלי",
    paras: [
      "הכל התחיל כמתנה לאדם יקר ואהוב, בכיר במערכת הביטחון. רציתי להעניק לו יצירה בעלת משמעות עמוקה, כזו שתהיה עבורו זיכרון חי והוקרה על גודל השליחות שהוא נושא על כתפיו.",
      "כתושב העוטף ממושב שובה, אחרי חודשים ארוכים של פינוי, היה לי ברור שהיצירה חייבת לחבר בין שני קצוות: הכאב על החורבן שעברנו, והחיבור השורשי והבלתי ניתן לניתוק שלנו לארץ ישראל.",
      "כך נולד דגם ׳געגוע׳. החול מכפר עזה, מגוש קטיף ומירושלים מספר סיפור שלם, של שרשרת אחת.",
    ],
    chain: [
      { k: "חורבן בית המקדש", d: "הגעגוע הראשון, שמלווה את העם אלפי שנים." },
      { k: "חורבן גוש קטיף", d: "אדמה שנעזבה, וזיכרון שנשאר חי." },
      { k: "שמחת תורה התשפ״ד", d: "השבר של ה-7 באוקטובר בעוטף, בכפר עזה ובמושב שובה." },
      { k: "״וּבְרַחֲמִים גְּדֹלִים אֲקַבְּצֵךְ״", d: "האמונה שכל הטוב עוד לפנינו.", hope: true },
    ] as { k: string; d: string; hope?: boolean }[],
    videoTitle: "סרטון: סיפור גלריית געגוע",
    videoPlaceholder: "כאן ישולב הסרטון",
  },
  b2b: {
    eyebrow: "ליחידות, רשויות וארגונים",
    title: "תשורת הוקרה שמדברת ערכים",
    sub: "ליחידות צבאיות, מפקדים, רשויות מקומיות, משרדי ממשלה, ארגונים ומשלחות מחו״ל שמחפשים מתנה מכובדת ומרגשת, שמדברת בשפה של שליחות ותקווה.",
    perks: [
      ["התאמה אישית", "הטבעת סמל יחידה, לוגו ארגון או הקדשה אישית על גבי המסגרת."],
      ["מחיר לכמויות", "מחירים מיוחדים בהזמנה מרוכזת של 10 יחידות ומעלה."],
      ["אספקה מרוכזת", "משלוח ישיר לבסיס, ליחידה או למשרדי הארגון בכל הארץ."],
    ],
    formTitle: "בקשת הצעת מחיר",
    contactName: "שם איש קשר", phone: "טלפון נייד", org: "שם היחידה / הגוף / הרשות", qty: "כמות מבוקשת", model: "דגם", notes: "הערות והקדשות",
    combined: "משולב", send: "שליחה לקבלת הצעת מחיר", sending: "שולח…",
    sentTitle: "תודה, הפרטים התקבלו", sentSub: "נחזור אליכם עם הצעת מחיר, בדרך כלל תוך יום עסקים.",
    fail: "השליחה נכשלה. נסו שוב או כתבו לנו בוואטסאפ.",
    errors: { contactName: "נא למלא שם איש קשר", organization: "נא למלא שם היחידה / הגוף", phone: "מספר טלפון לא תקין", quantity: "נא למלא כמות" } as Record<string, string>,
  },
  faq: {
    title: "שאלות ותשובות",
    items: (lead: number, free: number) => [
      { q: "מי עומד מאחורי גלריית געגוע?", a: "אני אבישי כהן, אמן-יוצר ויזם, בן 40, חסיד ברסלב, נשוי ואבא לארבעה ילדים מתוקים, תושב מושב שובה שבעוטף עזה. מאז אירועי ה-7 באוקטובר אני חש חיבור עמוק וגעגוע עז לארץ, לאדמה ולירושלים עיר הקודש. התחושות הללו מלוות אותי בתפילותיי ובסטודיו, והיצירות שלפניכם מבטאות את האהבה לארץ ואת האמונה בטוב שעוד יבוא עלינו בע״ה." },
      { q: "תוך כמה זמן אקבל את ההזמנה שלי?", a: `אנחנו בהשקת הסדרה הראשונה במתכונת הזמנה מוקדמת. כל תמונה מורכבת וממוסגרת בעבודת יד במיוחד עבורכם, ולכן זמן האספקה הוא עד ${lead} ימי עסקים. בהזמנת ${free} יחידות ומעלה, המשלוח עם שליח עד הבית ללא עלות.` },
      { q: "איך אפשר לדעת שהחול במבחנה אכן נאסף מהמקומות שצוינו?", a: "שאלה מצוינת וחשובה. אין בדיקת מעבדה שיכולה להפיק ״תעודת זהות״ גיאוגרפית לחול, ולכן כאן נכנס האמון שבינינו. כאדם מאמין שהיושר והאמת הם נר לרגליו, אני מתחייב שכל החול שתקבלו נאסף על ידי באופן אישי באתרים הללו, וה׳ עדי." },
      { q: "התמונה כוללת מבחנות זכוכית. איך היא מוגנת במשלוח?", a: "כל יצירה נארזת בקפידה במיגון ייעודי שמותאם למסגרת עומק ולמבחנות זכוכית, ונשלחת באחריות מלאה להגעה שלמה ובטוחה עד פתח הבית." },
      { q: "איך מתבצע התשלום?", a: "הסליקה באתר מאובטחת ומתבצעת דרך מערכת Grow (Morning) תחת העסק ״עשב בר״. חשבונית מס/קבלה נשלחת אוטומטית למייל." },
    ],
  },
  footer: { rights: "© כל הזכויות שמורות לאבישי כהן – גלריית געגוע, ישראל 2026", whatsapp: "וואטסאפ", terms: "תקנון ומדיניות החזרות", a11y: "הצהרת נגישות", waAria: "שיחה בוואטסאפ", waText: "שלום, אשמח לשמוע עוד על היצירות של גלריית געגוע" },
  cart: {
    title: "הסל שלי", close: "סגירת הסל", empty: "הסל עדיין ריק", emptySub: "בחרו יצירה מהקולקציה, והיא תחכה לכם כאן.", toCollection: "לקולקציה",
    remove: (n: string) => `הסרת דגם ${n}`, model: (n: string) => `דגם ${n}`, onlyLeft: (n: number) => `נותרו רק ${n} יחידות. נא לעדכן כמות.`,
    freeShip: "משלוח עם שליח עד הבית ללא עלות", more: (n: number) => `עוד ${n} ${n === 1 ? "יצירה" : "יצירות"} ומשלוח עד הבית ללא עלות`,
    subtotal: "סה״כ ליצירות", checkout: "להשלמת ההזמנה", lead: (d: number) => `זמן אספקה: עד ${d} ימי עסקים • תשלום מאובטח ב-Morning`, bar: (n: number) => `הסל שלי (${n})`,
  },
  checkout: {
    title: "השלמת ההזמנה", cancelled: "התשלום לא הושלם. הסל שמור, ואפשר לנסות שוב.", empty: "הסל ריק",
    details: "פרטי המזמין", fullName: "שם מלא", phone: "טלפון נייד", email: "אימייל (לשליחת החשבונית)",
    delivery: "אספקה", courier: "שליח עד הבית", pickup: "איסוף עצמי", free: "ללא עלות", freeFrom: (fee: string, n: number) => `${fee} • חינם מ-${n} יצירות`,
    city: "עיר / יישוב", street: "רחוב", house: "מספר בית", apt: "דירה", zip: "מיקוד",
    more: "עוד משהו?", dedication: "הקדשה (לא חובה). נצרף כרטיס בכתב יד", notes: "הערות להזמנה",
    summary: "ההזמנה שלך", left: (n: number) => `נותרו ${n} יחידות בלבד`, items: "יצירות", shipping: "משלוח", total: "סה״כ לתשלום",
    vatNote: (d: number) => `המחירים כוללים מע״מ • אספקה עד ${d} ימי עסקים`, agree1: "קראתי ואני מסכים/ה ל", agree2: "תקנון ומדיניות הביטולים",
    mustAgree: "יש לאשר את התקנון לפני המעבר לתשלום", fix: "נא לתקן את השדות המסומנים", generic: "משהו השתבש. נסו שוב.",
    opening: "פותח דף תשלום מאובטח…", pay: (t: string) => `מעבר לתשלום ${t}`, payNote: "התשלום מתבצע בדף המאובטח של Morning. ניתן לשלם באשראי, Bit, Apple Pay ו-Google Pay.",
    outOfStock: (name: string, n: number) => (n === 0 ? `דגם ${name} אזל מהמלאי` : n === 1 ? `נותרה יחידה אחת בלבד מדגם ${name}` : `נותרו ${n} יחידות בלבד מדגם ${name}`),
    errors: { fullName: "נא למלא שם מלא", phone: "מספר טלפון לא תקין", email: "כתובת מייל לא תקינה", city: "נא למלא עיר", street: "נא למלא רחוב", houseNumber: "נא למלא מספר בית" } as Record<string, string>,
  },
  order: {
    thanks: (name: string) => `תודה, ${name}`, thanksGeneric: "תודה, ההזמנה התקבלה",
    paidLine: (no: string, email: string) => `ההזמנה ${no} התקבלה והתשלום אושר. חשבונית נשלחת אל ${email}.`,
    craftLine: (d: number) => `כל יצירה מורכבת וממוסגרת בעבודת יד במיוחד עבורכם. נעדכן בוואטסאפ כשההזמנה יוצאת, תוך ${d} ימי עסקים לכל היותר.`,
    genericLine: (d: number) => `התשלום אושר וחשבונית נשלחת למייל. נעדכן בוואטסאפ כשההזמנה יוצאת, תוך ${d} ימי עסקים לכל היותר.`,
    confirming: "מאשרים את התשלום…", confirmingSub: "זה לוקח בדרך כלל כמה שניות. הדף יתעדכן לבד.",
    failed: "התשלום לא הושלם", failedSub: "לא חויבתם. אפשר לחזור לסל ולנסות שוב.", back: "חזרה להזמנה",
    model: (n: string) => `דגם ${n}`, shipping: "משלוח", free: "ללא עלות", total: "סה״כ", home: "חזרה לגלריה",
  },
};

export type Dict = typeof he;

const en: Dict = {
  nav: { collection: "Collection", story: "Our story", b2b: "Corporate gifts", faq: "FAQ", cart: "My cart", cartAria: (n) => `Shopping cart, ${n} items`, lang: "Language" },
  hero: {
    eyebrow: "First numbered edition • Handmade",
    lines: ["A piece of the", "Land of Israel", "on your wall"],
    sub: "Verses of comfort, faith and longing, beside a vial of real sand gathered by hand from the Temple Mount and Jerusalem, Gush Katif and Kfar Aza.",
    cta: "Choose an artwork",
    cta2: "Gifts for organizations",
  },
  soils: {
    eyebrow: "Three soils, one story",
    keepScrolling: "Keep scrolling",
    aria: "The three soils",
    progress: "Progress",
    items: [
      { place: "Jerusalem", sub: "The Temple Mount", line: "The place toward which prayers rise from every corner of the earth." },
      { place: "Gush Katif", sub: "The sands of the sea", line: "The memory of a loss not forgotten, and a bond never broken." },
      { place: "Kfar Aza", sub: "The soil of the fields", line: "The heartbreak of Simchat Torah, and the promise to grow again." },
    ],
  },
  verse: { source: "Isaiah 54:7", note: "The verse that accompanied the very first piece, with complete faith that the best is still ahead.", translation: "“For a small moment have I forsaken thee; but with great mercies will I gather thee.”" },
  video: { eyebrow: "Up close", title: "See the pieces in the light", sub: "The sand, the glass, the gold and the handwork. This is how the pieces look in real life." },
  collection: {
    eyebrow: "The launch collection",
    title: "Four designs of memory, longing and hope",
    sub: "Each piece is a delicate hand-cut paper layer framing a clear glass vial sealed with cork, filled with real sand from the soil of the Land.",
  },
  product: {
    model: "Design", size: "Size", depth: "Depth", sandFrom: "Sand from", vat: "VAT included",
    add: "Add to cart", added: "Added ✓", soldOut: "Sold out", allInCart: "All stock already in cart",
    stockOut: "Sold out in this edition", stockOne: "Last piece left", stockFew: (n) => `Only ${n} left`, stockOk: "Available for pre-order",
    inc: "Add one", dec: "Remove one", artAria: (name) => `Illustration of the ${name} design`,
  },
  craft: {
    title: "How a piece is born",
    steps: [
      { t: "Sand gathered by hand", d: "On the Temple Mount and in Jerusalem, in Gush Katif and Kfar Aza. Every vial is filled one by one." },
      { t: "Paper cut by hand", d: "Two layers of bristol board, white over gold or sky-blue, with a Temple gate or Israeli flag motif." },
      { t: "Framed just for you", d: "A 3 cm deep frame, protective packaging and fully insured delivery." },
    ],
  },
  story: {
    byline: "Avishai Cohen, artist, Moshav Shuva",
    title: "My story of longing",
    paras: [
      "It all began as a gift for someone dear to me, a senior figure in Israel's security establishment. I wanted to give him a piece with deep meaning, a living memory and a tribute to the weight of the mission he carries.",
      "As a resident of the Gaza border region, from Moshav Shuva, after long months of evacuation it was clear to me that the piece had to bridge two ends: the pain of the destruction we lived through, and our deep, unbreakable bond with the Land of Israel.",
      "That is how the ‘Ga'agua’ design was born. The sand from Kfar Aza, Gush Katif and Jerusalem tells one whole story, a single chain.",
    ],
    chain: [
      { k: "The destruction of the Temple", d: "The first longing, carried by our people for thousands of years." },
      { k: "The loss of Gush Katif", d: "Land that was left behind, and a memory that stays alive." },
      { k: "Simchat Torah 5784", d: "The heartbreak of October 7th on the Gaza border, in Kfar Aza and Moshav Shuva." },
      { k: "“With great mercies will I gather thee”", d: "The faith that the best is still ahead.", hope: true },
    ],
    videoTitle: "Video: the Gaagua Gallery story",
    videoPlaceholder: "Video coming soon",
  },
  b2b: {
    eyebrow: "For units, municipalities and organizations",
    title: "A gift of appreciation that speaks of values",
    sub: "For military units, commanders, local authorities, government offices, organizations and delegations from abroad looking for a dignified, moving gift that speaks the language of mission and hope.",
    perks: [
      ["Personalization", "Unit emblem, company logo or a personal dedication engraved on the frame."],
      ["Volume pricing", "Special prices for orders of 10 pieces or more."],
      ["Bulk delivery", "Delivered directly to your base, unit or offices anywhere in Israel."],
    ],
    formTitle: "Request a quote",
    contactName: "Contact name", phone: "Mobile phone", org: "Unit / organization / authority", qty: "Quantity", model: "Design", notes: "Notes and dedications",
    combined: "Mixed", send: "Request a quote", sending: "Sending…",
    sentTitle: "Thank you, we got your details", sentSub: "We'll get back to you with a quote, usually within one business day.",
    fail: "Sending failed. Please try again or message us on WhatsApp.",
    errors: { contactName: "Please enter a contact name", organization: "Please enter the organization name", phone: "Please enter a valid phone number", quantity: "Please enter a quantity" },
  },
  faq: {
    title: "Questions & answers",
    items: (lead, free) => [
      { q: "Who is behind Gaagua Gallery?", a: "I'm Avishai Cohen, an artist and entrepreneur, 40, a Breslov Hasid, married and a father of four, living in Moshav Shuva on the Gaza border. Since October 7th I have felt a deep connection and a strong longing for the Land, its soil and the holy city of Jerusalem. These feelings accompany me in prayer and in the studio, and these pieces express a love for the Land and faith in the good that is yet to come." },
      { q: "How long until I receive my order?", a: `We are launching the first series as a pre-order. Every piece is assembled and framed by hand especially for you, so delivery takes up to ${lead} business days. Orders of ${free} pieces or more ship free by courier to your door.` },
      { q: "How can I know the sand really comes from these places?", a: "An excellent and important question. No lab test can produce a geographic “ID” for sand, so this is where our trust comes in. As someone for whom honesty and truth light the way, I personally guarantee that all the sand you receive was gathered by me at these sites, as God is my witness." },
      { q: "The piece includes glass vials. How is it protected in shipping?", a: "Each piece is carefully packed in protective packaging made for deep frames and glass vials, and is shipped fully insured to arrive safely at your door." },
      { q: "How do I pay?", a: "Payment is fully secured through Grow (Morning) under the business name “Esev Bar”. A tax invoice/receipt is emailed to you automatically." },
    ],
  },
  footer: { rights: "© All rights reserved to Avishai Cohen – Gaagua Gallery, Israel 2026", whatsapp: "WhatsApp", terms: "Terms & returns", a11y: "Accessibility", waAria: "Chat on WhatsApp", waText: "Hello, I'd love to hear more about the Gaagua Gallery pieces" },
  cart: {
    title: "My cart", close: "Close cart", empty: "Your cart is empty", emptySub: "Choose a piece from the collection and it will wait for you here.", toCollection: "To the collection",
    remove: (n) => `Remove ${n}`, model: (n) => n, onlyLeft: (n) => `Only ${n} left. Please update the quantity.`,
    freeShip: "Free home delivery by courier", more: (n) => `${n} more ${n === 1 ? "piece" : "pieces"} for free home delivery`,
    subtotal: "Subtotal", checkout: "Checkout", lead: (d) => `Delivery: up to ${d} business days • Secure payment via Morning`, bar: (n) => `My cart (${n})`,
  },
  checkout: {
    title: "Checkout", cancelled: "Payment was not completed. Your cart is saved, you can try again.", empty: "Your cart is empty",
    details: "Your details", fullName: "Full name", phone: "Mobile phone", email: "Email (for the invoice)",
    delivery: "Delivery", courier: "Home delivery", pickup: "Self pickup", free: "Free", freeFrom: (fee, n) => `${fee} • free from ${n} pieces`,
    city: "City", street: "Street", house: "House no.", apt: "Apt.", zip: "Zip code",
    more: "Anything else?", dedication: "Dedication (optional). We'll add a handwritten card", notes: "Order notes",
    summary: "Your order", left: (n) => `Only ${n} left`, items: "Pieces", shipping: "Shipping", total: "Total",
    vatNote: (d) => `Prices include VAT • Delivery within ${d} business days`, agree1: "I have read and agree to the ", agree2: "terms and cancellation policy",
    mustAgree: "Please accept the terms before continuing to payment", fix: "Please fix the highlighted fields", generic: "Something went wrong. Please try again.",
    opening: "Opening secure payment page…", pay: (t) => `Continue to payment ${t}`, payNote: "Payment is completed on Morning's secure page. Credit card, Bit, Apple Pay and Google Pay are accepted.",
    outOfStock: (name, n) => (n === 0 ? `${name} is sold out` : `Only ${n} left of ${name}`),
    errors: { fullName: "Please enter your full name", phone: "Please enter a valid Israeli phone number", email: "Please enter a valid email", city: "Please enter a city", street: "Please enter a street", houseNumber: "Please enter a house number" },
  },
  order: {
    thanks: (name) => `Thank you, ${name}`, thanksGeneric: "Thank you, your order is in",
    paidLine: (no, email) => `Order ${no} was received and payment confirmed. An invoice is on its way to ${email}.`,
    craftLine: (d) => `Every piece is assembled and framed by hand especially for you. We'll update you on WhatsApp when it ships, within ${d} business days at most.`,
    genericLine: (d) => `Payment confirmed and an invoice is on its way to your email. We'll update you on WhatsApp when it ships, within ${d} business days at most.`,
    confirming: "Confirming your payment…", confirmingSub: "This usually takes a few seconds. The page will update by itself.",
    failed: "Payment was not completed", failedSub: "You were not charged. You can go back to your cart and try again.", back: "Back to checkout",
    model: (n) => n, shipping: "Shipping", free: "Free", total: "Total", home: "Back to the gallery",
  },
};

export const dicts: Record<Locale, Dict> = { he, en };
export const isLocale = (v: unknown): v is Locale => v === "he" || v === "en";
