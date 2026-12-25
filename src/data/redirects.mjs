// Single source of truth for legacy alltext.co.il -> new site 301 redirects
export const legacyRedirects = [
  // Legacy main pages
  ['/אודות', '/about/'],
  ['/אודות-אולטקסט', '/about/'],
  ['/about-us', '/en/about/'],
  ['/לקוחות', '/clients/'],
  ['/לקוחותינו', '/clients/'],
  ['/צור-קשר', '/contact/'],
  ['/contact-us', '/en/contact/'],
  // Legacy individual service pages -> consolidated /services/ with section anchors
  ['/שירותי-תרגום', '/services/#translation-editing'],
  ['/תרגום-מסמכים', '/services/#translation-editing'],
  ['/תרגום-משפטי', '/services/#translation-editing'],
  ['/תרגום-נוטריוני', '/services/#translation-editing'],
  ['/תרגום-לאנגלית', '/services/#translation-editing'],
  ['/תרגום-לרוסית', '/services/#translation-editing'],
  ['/תרגום-לספרדית', '/services/#translation-editing'],
  ['/תרגום-קורות-חיים', '/services/#translation-editing'],
  ['/תרגום-אתרים', '/services/#translation-editing'],
  ['/מתורגמנות', '/services/#interpreting'],
  ['/תרגום-סימולטני', '/services/#interpreting'],
  ['/תרגום-טלפוני', '/services/#interpreting'],
  ['/תמלול', '/services/#recording-transcription'],
  ['/תמלול-הקלטות', '/services/#recording-transcription'],
  ['/שירותי-קלדנות', '/services/#recording-transcription'],
  ['/הקלטת-דיונים', '/services/#recording-transcription'],
  ['/כתוביות-ודיבוב', '/services/#subtitling-dubbing'],
  ['/ייעוץ-בכתיבת-מכרזים', '/services/#tender-consulting'],
  ['/מענה-אנושי-לעסקים', '/services/#additional-services'],
  ['/תרגום-לשפת-הסימנים', '/services/#additional-services'],
  // Legacy blog / articles category -> /services/
  ['/blog', '/services/'],
  ['/בלוג', '/services/'],
  ['/מאמרים', '/services/']
];
