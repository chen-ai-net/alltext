# האתר החדש של AllText (`alltext.co.il`)

אתר דו-לשוני (עברית RTL + אנגלית LTR), מהיר ונגיש לפי ת"י 5568 רמה AA (WCAG 2.1 AA), מותאם למנועי חיפוש ולצ'אטבוטים של בינה מלאכותית (ChatGPT, Gemini, Claude, Perplexity).

## הרצה ותצוגה מקדימה

```bash
# בניית כל עמודי האתר והקבצים לתוך תיקיית dist/
npm run build

# בדיקת תקינות אוטומטית (נגישות, כותרות, תוויות טופס, קישורים, Schema JSON-LD)
npm run verify

# הפעלת שרת מקומי לצפייה באתר בכתובת http://localhost:4321
npm run preview
```

## מבנה הפרויקט

- `src/data/content-he.mjs` — כל הטקסטים, השירותים, השאלות הנפוצות ופרטי החברה בעברית.
- `src/data/content-en.mjs` — כל הטקסטים המקבילים באנגלית.
- `src/data/icons.mjs` — ספריית אייקונים קוויים נקיים (SVG) ולוגו.
- `src/templates/layout.mjs` — מעטפת העמודים (Header, תפריט נגיש למקלדת, מעבר שפה לעמוד המקביל, `hreflang`, `Schema.org JSON-LD`, Footer וסרגל חיוג/וואטסאפ למובייל).
- `src/templates/pages.mjs` — תבניות 7 העמודים + עמוד 404.
- `src/assets/styles.css` — מערכת עיצוב מודרנית דו-כיוונית (Logical CSS Properties) בניגודיות AA ותמיכה בהגדלה עד 200%.
- `src/assets/main.js` — תפריט מובייל נגיש ואימות טופס יצירת קשר עם הגנת Honeypot נגד ספאם.
- `dist/` — תוצר ה-HTML הסטטי המוכן להעלאה (כולל `sitemap.xml`, `robots.txt`, `llms.txt`, `_redirects`, `.htaccess` ו-`assets/AllText-Company-Profile.pdf`).
