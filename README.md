# גלריית געגוע: חנות + מערכת ניהול

Next.js 16 (App Router) · TypeScript · Tailwind 4 · Supabase · Grow (Meshulam) · Vercel

## הרצה מקומית (מצב הדגמה)

```bash
npm install
cp .env.example .env.local
npm run dev
```

- חנות: http://localhost:3000
- אדמין: http://localhost:3000/admin (בפיתוח: `admin` / `demo1234`)

במצב הדגמה (`DATA_PROVIDER=mock`, `PAYMENT_PROVIDER=mock`) הנתונים נשמרים בקובץ `.data/db.json`, עם כשלושה חודשים של הזמנות דמו כדי שיהיה מה להראות בדשבורד. דף התשלום הוא סימולציה של Grow. למחיקת הדמו: מוחקים את `.data/` ומגדירים `MOCK_DEMO_HISTORY=0`.

## מבנה

| נתיב | תפקיד |
|---|---|
| `src/app/page.tsx` | דף הבית: Hero, קולקציה, סיפור, B2B, שאלות נפוצות |
| `src/app/checkout` | טופס הזמנה, שולח ל-`/api/checkout` |
| `src/app/order/[id]` | דף תודה, מתעדכן לבד עד שה-webhook מאשר את התשלום |
| `src/app/admin/*` | דשבורד, הזמנות, מוצרים ומלאי, פניות מוסדיות, הגדרות |
| `src/proxy.ts` | ניתוב `admin.<domain>` והגנה על האדמין |
| `src/lib/db/*` | שכבת נתונים: `mock.ts` (קובץ JSON) או `supabase.ts` |
| `src/lib/payments/grow.ts` | `createPaymentProcess` / `approveTransaction` |
| `supabase/migrations/0001_init.sql` | טבלאות, RLS ופונקציות מלאי אטומיות |

## איך המלאי עובד

1. כשהלקוח לוחץ "מעבר לתשלום", הפונקציה `create_pending_order` נועלת את שורות המוצרים, בודקת שיש מספיק מלאי, מורידה אותו ויוצרת הזמנה במצב `pending` עם `reserved_until` (ברירת מחדל: 30 דקות, ניתן לשינוי בהגדרות).
2. Grow שולחת webhook לכתובת `/api/webhooks/grow`, וההזמנה עוברת ל-`paid`. אחר כך נקרא `approveTransaction`.
3. אם לא שולם בזמן, המלאי משתחרר אוטומטית: בכל קריאה, וגם ב-cron של Vercel כל 15 דקות.
4. אם התשלום הגיע אחרי ששחרור המלאי כבר קרה, ההזמנה עדיין מסומנת כשולמה, המלאי נלקח מחדש, ונרשמת הערה בהיסטוריה.

המחירים תמיד נלקחים מבסיס הנתונים ולא מהדפדפן.

## חיבור Supabase

1. יוצרים פרויקט ב-Supabase, עדיף באזור `eu-central-1` (קרוב לישראל).
2. מריצים את `supabase/migrations/0001_init.sql` ב-SQL Editor.
3. מעדכנים את המלאי ההתחלתי מהאדמין (בסקריפט ה-seed המלאי מתחיל ב-0).
4. מגדירים משתני סביבה:
   ```
   DATA_PROVIDER=supabase
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=...   # לשימוש בצד השרת בלבד
   ```

## חיבור Grow

מבקשים מהתמיכה של Grow "חיבור API לאתר" ומקבלים `userId`, `pageCode`, ‏`apiKey`, וגם פרטי Sandbox.

```
PAYMENT_PROVIDER=grow
GROW_ENV=sandbox           # ואחרי בדיקות: production
GROW_USER_ID=...
GROW_PAGE_CODE=...
GROW_API_KEY=...
SITE_URL=https://www.your-domain.co.il
```

- כתובות ה-callback נבנות אוטומטית מ-`SITE_URL`, והן כוללות חתימת HMAC של מזהה ההזמנה.
- לבדיקה ב-Sandbox: `GET https://sandbox.meshulam.co.il/api/light/server/1.0/updateMyUrl/?url=<notify-url>` מדמה קריאת webhook.
- לפני העלייה לאוויר צריך לבדוק ב-Sandbox את שמות השדות שחוזרים ב-callback, ושהקריאה ל-`approveTransaction` מצליחה. כל הקוד הרלוונטי נמצא ב-`src/lib/payments/grow.ts`.

## פריסה ב-Vercel

1. מחברים את הריפו ל-Vercel ומגדירים את כל משתני הסביבה מ-`.env.example`. חובה: `ADMIN_PASSWORD`, `SESSION_SECRET` (`openssl rand -hex 32`), `CRON_SECRET`.
2. דומיינים: `www.domain` לחנות, ו-`admin.domain` לאותו פרויקט. מגדירים `ADMIN_HOST=admin.domain`.
3. ה-cron מוגדר ב-`vercel.json`.

> במצב mock ב-Vercel הנתונים נשמרים ב-`/tmp` ונמחקים מדי פעם. זה מתאים לתצוגה ללקוח בלבד, ובייצור עובדים עם Supabase.

## אדמין כאפליקציה (PWA)

בטלפון: פותחים את `admin.domain`, ובוחרים "הוספה למסך הבית" (באייפון דרך Safari ← שיתוף). האדמין נפתח במסך מלא עם ניווט תחתון.

## לפני העלייה לאוויר

- [ ] תמונות מוצר אמיתיות (שדה "קישור לתמונה" באדמין, או Supabase Storage)
- [ ] להעלות את הסרטון לאחסון ציבורי (Vercel Blob, YouTube או Vimeo) ולעדכן `NEXT_PUBLIC_STORY_VIDEO_URL`
- [ ] תקנון, מדיניות ביטולים והצהרת נגישות (`/terms`, `/accessibility`)
- [ ] מספר וואטסאפ ומייל אמיתיים (מעדכנים בהגדרות באדמין)
- [ ] לוגו ו-favicon
