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

## דיפלוי ואחסון קבוע ב-CloudPanel (Static HTML + NGINX + Git)

האתר בנוי כקבצים סטטיים מלאים בתיקיית `dist/` יחד עם קובץ הגדרות NGINX אוטומטי (`cloudpanel/nginx-alltext.conf`) הכולל את כל הפניות ה-301 מהאתר הישן, עמוד 404 מותאם וכותרות אבטחה.

### 1. יצירת האתר ב-CloudPanel
1. בממשק ה-CloudPanel לחצו על **+ Add Site** ← בחרו **Create a Static HTML Site**.
2. הזינו:
   - **Domain Name:** `alltext.co.il`
   - **Site User:** לדוגמה `alltext` (שימרו את שם המשתמש לשימוש בשלבים הבאים).

### 2. משיכת הפרויקט מ-Git בשרת
התחברו ב-SSH לשרת בתור משתמש האתר (למשל `alltext`), נקו את תיקיית ברירת המחדל ומשכו את המאגר:

```bash
su - alltext
rm -rf ~/htdocs/alltext.co.il/* ~/htdocs/alltext.co.il/.[!.]*
git clone https://github.com/chen-ai-net/alltext.git ~/htdocs/alltext.co.il
```

### 3. הגדרת תיקיית השורש (`dist`) וה-Vhost ב-CloudPanel
1. בלשונית **Settings / General** של האתר ב-CloudPanel, שנו את **Root Directory** כך שיצביע אל תיקיית `dist`:
   ```text
   /home/alltext/htdocs/alltext.co.il/dist
   ```
   ולחצו **Save**.
2. בלשונית **Vhost**, הוסיפו את שורת ה-`include` והחליפו את ה-`try_files` ל-`=404` (תבנית מלאה נמצאת ב-`cloudpanel/vhost-template.conf`):
   ```nginx
   include /home/alltext/htdocs/alltext.co.il/cloudpanel/nginx-alltext.conf;

   index index.html;

   location / {
     try_files $uri $uri/ =404;
   }
   ```
   ולחצו **Save** (CloudPanel יבצע בדיקת תקינות וטעינה מחדש של NGINX).
3. בלשונית **SSL/TLS** ← לחצו **Actions** ← **New Let's Encrypt Certificate** להנפקת תעודת SSL אוטומטית עבור `alltext.co.il` ו-`www.alltext.co.il`.

### 4. עדכון האתר בעתיד (Git Pull)
למשיכת עדכונים חדשים מ-GitHub בפקודה אחת בשרת (מתוך משתמש האתר):
```bash
bash ~/htdocs/alltext.co.il/cloudpanel/deploy.sh
```

---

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
- `src/templates/pages.mjs` — תבניות 8 העמודים + עמוד 404.
- `src/assets/` — קובצי העיצוב (`styles.css`), האינטראקציה (`main.js`), הלוגו (`logo1.png`), הפאביקון והאיורים.
- `dist/` — תוצר הבנייה הסטטי (כולל `sitemap.xml`, `robots.txt`, `llms.txt` ו-`assets/AllText-Company-Profile.pdf`).
