# האתר החדש של AllText (`alltext.co.il`)

אתר דו-לשוני (עברית RTL + אנגלית LTR), מהיר ונגיש לפי ת"י 5568 רמה AA (WCAG 2.1 AA), מותאם למנועי חיפוש ולצ'אטבוטים של בינה מלאכותית (ChatGPT, Gemini, Claude, Perplexity) ומוכן לדיפלוי ישיר ל-**Google Cloud Run**.

## הרצה ותצוגה מקדימה מקומית

```bash
# בניית כל עמודי האתר והקבצים לתוך תיקיית dist/
npm run build

# בדיקת תקינות אוטומטית (נגישות, כותרות, קישורים, פאביקון, Schema JSON-LD)
npm run verify

# הפעלת שרת הפרודקשן בכתובת http://localhost:8080
npm start
```

## דיפלוי ל-Google Cloud Run

הפרויקט מוכן להעלאה ל-Cloud Run בשתי השיטות (גם באמצעות `Dockerfile` וגם באמצעות Google Cloud Buildpacks):

```bash
gcloud run deploy alltext-site \
  --source . \
  --region me-west1 \
  --allow-unauthenticated
```

*(האזור `me-west1` הוא אזור תל אביב ב-Google Cloud לזמן טעינה מהיר במיוחד בישראל).*

## מבנה הפרויקט

- `server.mjs` — שרת HTTP קל וללא תלויות ל-Cloud Run (`0.0.0.0:$PORT`, דחיסת Gzip, הפניות 301 מכתובות האתר הישן, עמוד 404 מותאם ו-`/healthz`).
- `Dockerfile` / `.dockerignore` / `.gcloudignore` — הגדרות קונטיינר ודיפלוי נקיות ל-Cloud Run.
- `src/data/content-he.mjs` — כל הטקסטים, השירותים, השאלות הנפוצות ופרטי החברה בעברית.
- `src/data/content-en.mjs` — כל הטקסטים המקבילים באנגלית.
- `src/data/redirects.mjs` — טבלת הפניות 301 מכתובות האתר הישן של `alltext.co.il`.
- `src/templates/layout.mjs` — מעטפת העמודים (Header, תפריט נגיש למקלדת, תפריט נגישות צף `Alt+A`, מעבר שפה, פאביקון, `Schema.org JSON-LD`, Footer וסרגל חיוג/וואטסאפ למובייל).
- `src/templates/pages.mjs` — תבניות 7 העמודים + עמוד 404.
- `src/assets/` — קובצי העיצוב (`styles.css`), האינטראקציה (`main.js`), הלוגו (`logo1.png`), הפאביקון והאיורים.
- `dist/` — תוצר הבנייה הסטטי (כולל `sitemap.xml`, `robots.txt`, `llms.txt` ו-`assets/AllText-Company-Profile.pdf`).
