import {GOVMAP_LAYERS} from './govmap.js';

const layerSources = {
  antiquities: 'https://www.govmap.gov.il/?lay=246737',
  firing: 'https://www.idf.il/אתרי-יחידות/ענף-תשתיות-ופריסה/מפת-שטחי-אש/',
  nature: 'https://www.parks.org.il/govmap/',
  shelters: 'https://www.govmap.gov.il/?lay=226453',
};

const guidanceUrls = [
  'https://www.oref.org.il/',
  'https://inmaa.mod.gov.il/Map/Pages/GeneralInfo.aspx',
  'https://www.parks.org.il/category/newsflash/',
  'https://ims.gov.il/he/IMSwarnings',
];

// Labels follow the order of the GovMap layers and official guidance links above.
const labels = {
  en: ['Archaeological sites', 'Public firing areas', 'Parks and reserves in detailed plans', 'Public shelters', 'Apply layers', 'Official alerts and guidance', 'Home Front Command', 'Ministry of Defense · Mines and unexploded ordnance', 'Nature and Parks Authority · Trail closures', 'Meteorological Service · Severe weather'],
  ru: ['Археологические участки', 'Зоны стрельб ЦАХАЛ', 'Парки и заповедники по детальным планам', 'Общественные убежища', 'Применить слои', 'Официальные предупреждения и инструкции', 'Пикуд ха-Ореф · Командование тыла', 'Минобороны · Мины и неразорвавшиеся боеприпасы', 'Управление природы и парков · Закрытия маршрутов', 'Метеослужба · Опасная погода'],
  he: ['אתרי עתיקות', 'שטחי אש – ציבורי', 'שמורות וגנים בתכניות מפורטות', 'מקלטים ציבוריים', 'החלת שכבות', 'התרעות והנחיות רשמיות', 'פיקוד העורף', 'משרד הביטחון · מוקשים ונפלים', 'רשות הטבע והגנים · סגירת מסלולים', 'השירות המטאורולוגי · מזג אוויר מסוכן'],
  ar: ['المواقع الأثرية', 'مناطق الرماية المنشورة للجمهور', 'المحميات والمتنزهات في المخططات التفصيلية', 'الملاجئ العامة', 'تطبيق الطبقات', 'تنبيهات وإرشادات رسمية', 'قيادة الجبهة الداخلية', 'وزارة الدفاع · الألغام والذخائر غير المنفجرة', 'سلطة الطبيعة والمتنزهات · إغلاق المسارات', 'خدمة الأرصاد الجوية · الطقس الخطير'],
  am: ['የቅርስ ቦታዎች', 'የታተሙ የተኩስ ልምምድ ቦታዎች', 'በዝርዝር ዕቅዶች የተካተቱ ፓርኮችና ጥበቃ ቦታዎች', 'የሕዝብ መጠለያዎች', 'ንብርብሮችን ተግብር', 'ይፋዊ ማስጠንቀቂያዎችና መመሪያዎች', 'የሲቪል መከላከያ ዕዝ', 'የመከላከያ ሚኒስቴር · ፈንጂዎች', 'የተፈጥሮና ፓርኮች ባለሥልጣን · የተዘጉ መንገዶች', 'የአየር ሁኔታ ማስጠንቀቂያዎች'],
  fr: ['Sites archéologiques', 'Zones de tir publiées', 'Parcs et réserves des plans détaillés', 'Abris publics', 'Appliquer les couches', 'Alertes et consignes officielles', 'Commandement du front intérieur', 'Ministère de la Défense · Mines et munitions non explosées', 'Autorité des parcs · Sentiers fermés', 'Service météorologique · Temps dangereux'],
  es: ['Yacimientos arqueológicos', 'Zonas de tiro publicadas', 'Parques y reservas en planes detallados', 'Refugios públicos', 'Aplicar capas', 'Alertas e instrucciones oficiales', 'Comando del Frente Interior', 'Ministerio de Defensa · Minas y munición sin explotar', 'Autoridad de Parques · Cierres de senderos', 'Servicio meteorológico · Tiempo peligroso'],
  yi: ['אַרכעאָלאָגישע ערטער', 'עפֿנטלעך פֿאַרעפֿנטלעכטע שיס־געביטן', 'פּאַרקן און רעזערוואַטן אין דעטאַלירטע פּלענער', 'עפֿנטלעכע שוץ־ערטער', 'אָנווענדן שיכטן', 'אָפֿיציעלע וואָרענונגען און אנווייזונגען', 'היימפֿראָנט־קאָמאַנדע', 'פֿאַרטיידיקונגס־מיניסטעריום · מינעס און אומעקספּלאָדירטע אַמוניציע', 'פּאַרקן־אויטאָריטעט · פֿאַרמאַכטע שטעגן', 'וועטער־דינסט · געפֿערלעך וועטער'],
  uk: ['Археологічні ділянки', 'Оприлюднені зони стрільб', 'Парки й заповідники за детальними планами', 'Громадські укриття', 'Застосувати шари', 'Офіційні попередження й інструкції', 'Командування тилу', 'Міноборони · Міни й нерозірвані боєприпаси', 'Управління парків · Закриття маршрутів', 'Метеослужба · Небезпечна погода'],
  ro: ['Situri arheologice', 'Zone de tragere publicate', 'Parcuri și rezervații din planurile detaliate', 'Adăposturi publice', 'Aplică straturile', 'Alerte și instrucțiuni oficiale', 'Comandamentul Frontului Intern', 'Ministerul Apărării · Mine și muniții neexplodate', 'Autoritatea parcurilor · Trasee închise', 'Serviciul meteorologic · Vreme periculoasă'],
  fil: ['Mga pook arkeolohikal', 'Mga inilathalang lugar ng pagpapaputok', 'Mga parke at reserba sa detalyadong plano', 'Mga pampublikong silungan', 'Ilapat ang mga layer', 'Mga opisyal na babala at gabay', 'Home Front Command', 'Ministri ng Depensa · Mga mina at di-sumabog na bala', 'Awtoridad ng mga parke · Mga saradong daanan', 'Serbisyong meteorolohikal · Mapanganib na panahon'],
  th: ['แหล่งโบราณคดี', 'พื้นที่ฝึกยิงที่ประกาศต่อสาธารณะ', 'อุทยานและเขตอนุรักษ์ในแผนโดยละเอียด', 'ที่หลบภัยสาธารณะ', 'ใช้ชั้นข้อมูล', 'คำเตือนและคำแนะนำทางการ', 'กองบัญชาการป้องกันพลเรือน', 'กระทรวงกลาโหม · ทุ่นระเบิดและวัตถุระเบิดที่ยังไม่ระเบิด', 'หน่วยงานอุทยาน · การปิดเส้นทาง', 'กรมอุตุนิยมวิทยา · สภาพอากาศอันตราย'],
  ne: ['पुरातात्त्विक स्थल', 'सार्वजनिक गरिएका गोलीबारी अभ्यास क्षेत्र', 'विस्तृत योजनामा रहेका उद्यान र संरक्षण क्षेत्र', 'सार्वजनिक आश्रयस्थल', 'तहहरू लागू गर्नुहोस्', 'आधिकारिक चेतावनी र निर्देशन', 'होम फ्रन्ट कमान्ड', 'रक्षा मन्त्रालय · बारुदी सुरुङ र नपड्केका विस्फोटक', 'उद्यान प्राधिकरण · बन्द पदमार्ग', 'मौसम सेवा · खतरनाक मौसम'],
  hi: ['पुरातात्त्विक स्थल', 'सार्वजनिक रूप से प्रकाशित गोलीबारी क्षेत्र', 'विस्तृत योजनाओं में उद्यान और अभयारण्य', 'सार्वजनिक आश्रय स्थल', 'परतें लागू करें', 'आधिकारिक चेतावनियाँ और निर्देश', 'होम फ्रंट कमांड', 'रक्षा मंत्रालय · बारूदी सुरंगें और बिना फटे गोला-बारूद', 'उद्यान प्राधिकरण · बंद पगडंडियाँ', 'मौसम सेवा · खतरनाक मौसम'],
  ti: ['ጥንታዊ ቦታታት', 'ንህዝቢ ዝተሓበሩ ቦታታት ልምምድ ተኹሲ', 'ኣብ ዝርዝር መደባት ዘለዉ መናፈሻታትን ዕቑባት ቦታታትን', 'ህዝባዊ መዕቆቢታት', 'ንብርብራት ተግብር', 'ወግዓዊ መጠንቀቕታታትን መምርሒታትን', 'እዚ ሲቪላዊ ምክልኻል', 'ሚኒስትሪ ምክልኻል · ፈንጂታት', 'በዓል መዚ መናፈሻታት · ዕጹዋት መንገድታት', 'ኣገልግሎት ኩነታት ኣየር · ሓደገኛ ኩነታት'],
  si: ['පුරාවිද්‍යා ස්ථාන', 'ප්‍රසිද්ධ කළ වෙඩි පුහුණු ප්‍රදේශ', 'විස්තරාත්මක සැලසුම්වල උද්‍යාන සහ රක්ෂිත', 'පොදු ආරක්ෂිත ස්ථාන', 'ස්තර යොදන්න', 'නිල අනතුරු ඇඟවීම් සහ උපදෙස්', 'සිවිල් ආරක්ෂක අණදෙන මධ්‍යස්ථානය', 'ආරක්ෂක අමාත්‍යාංශය · බිම් බෝම්බ සහ නොපිපිරුණු උණ්ඩ', 'උද්‍යාන අධිකාරිය · වසා ඇති මංපෙත්', 'කාලගුණ සේවය · අනතුරුදායක කාලගුණය'],
  ta: ['தொல்லியல் தளங்கள்', 'பொதுமக்களுக்கு வெளியிடப்பட்ட துப்பாக்கிச் சூட்டுப் பயிற்சிப் பகுதிகள்', 'விரிவான திட்டங்களில் உள்ள பூங்காக்கள் மற்றும் பாதுகாக்கப்பட்ட பகுதிகள்', 'பொதுப் பாதுகாப்பு தங்குமிடங்கள்', 'அடுக்குகளைப் பயன்படுத்து', 'அதிகாரப்பூர்வ எச்சரிக்கைகள் மற்றும் வழிகாட்டுதல்கள்', 'குடிமைப் பாதுகாப்புக் கட்டளை', 'பாதுகாப்பு அமைச்சகம் · கண்ணிவெடிகள் மற்றும் வெடிக்காத ஆயுதங்கள்', 'பூங்கா ஆணையம் · மூடப்பட்ட பாதைகள்', 'வானிலைச் சேவை · அபாயகரமான வானிலை'],
};

const notes = {
  en: ['Before going, check access and current closures with the IDF. The map shows published boundaries.', 'The plan layer includes areas at different stages. Check the status and rules of the site with the Nature and Parks Authority.', 'Check access and availability locally.', 'Check current instructions and closures at the source. Mine and ordnance coverage is unverified.'],
  ru: ['Перед выходом согласуйте доступ с ЦАХАЛ. На карте опубликованные границы, временные закрытия проверяйте отдельно.', 'В слое есть территории на разных стадиях утверждения. Сверьте статус и правила участка с Управлением природы и парков.', 'Уточните на месте, открыто ли убежище и доступен ли вход.', 'Проверяйте действующие указания и закрытия по ссылкам. Покрытие минных полей и зон с боеприпасами не подтверждено.'],
  he: ['לפני היציאה יש לתאם כניסה עם צה״ל. המפה מציגה גבולות שפורסמו. יש לבדוק סגירות עדכניות בנפרד.', 'השכבה כוללת שטחים בשלבי אישור שונים. בדקו את המעמד והכללים מול רשות הטבע והגנים.', 'בדקו בשטח אם המקלט פתוח ונגיש.', 'בדקו הנחיות וסגירות עדכניות במקורות הרשמיים. כיסוי המוקשים והנפלים אינו מאומת.'],
  ar: ['نسّق الدخول مع الجيش قبل الخروج. تعرض الخريطة الحدود المنشورة. تحقّق من الإغلاقات الحالية بصورة منفصلة.', 'تشمل الطبقة مناطق في مراحل اعتماد مختلفة. تحقّق من حالة الموقع وقواعده لدى سلطة الطبيعة والمتنزهات.', 'تحقّق محليًا من إمكانية دخول الملجأ ومن كونه مفتوحًا.', 'تحقّق من التعليمات والإغلاقات الحالية لدى الجهات الرسمية. تغطية الألغام والذخائر غير المنفجرة غير مؤكدة.'],
  am: ['ከመሄድዎ በፊት መግቢያ ፈቃድና የአሁኑን መዘጋት ከሠራዊቱ ያረጋግጡ።', 'ቦታዎቹ በተለያዩ የማጽደቅ ደረጃዎች ላይ ናቸው። የቦታውን ደንቦች ያረጋግጡ።', 'መጠለያው ክፍት መሆኑንና መግባት መቻልዎን ያረጋግጡ።', 'የአሁኑን መመሪያ ከይፋዊ ምንጮች ያረጋግጡ። የፈንጂ ቦታዎች ሽፋን አልተረጋገጠም።'],
  fr: ['Avant de partir, vérifiez les autorisations d’accès et les fermetures en vigueur auprès de l’armée.', 'Les sites sont à différents stades d’approbation. Vérifiez le statut et les règles du site.', 'Vérifiez sur place l’ouverture et l’accès à l’abri.', 'Vérifiez les consignes et fermetures en vigueur auprès des autorités. La couverture des mines et munitions non explosées reste à vérifier.'],
  es: ['Antes de salir, consulta con el ejército los permisos de acceso y los cierres vigentes.', 'Las zonas están en distintas fases de aprobación. Comprueba el estado y las normas del lugar.', 'Comprueba localmente si el refugio está abierto y es accesible.', 'Consulta las instrucciones y los cierres vigentes en las fuentes oficiales. La cobertura de minas y munición sin explotar no está verificada.'],
  yi: ['פֿאַרן אַרויסגיין, באַשטעטיקט בײַ דער אַרמיי דעם צוטריט און די איצטיקע שליסונגען.', 'די געביטן זענען אין פֿאַרשידענע שטאַפּלען פֿון באַשטעטיקונג. פֿאַרזיכערט זיך וועגן דעם סטאַטוס און די כּללים.', 'קאָנטראָלירט אויפֿן אָרט צי דער שוץ־אָרט איז אָפֿן און צוטריטלעך.', 'קאָנטראָלירט איצטיקע אנווייזונגען בײַ די אָפֿיציעלע קוואַלן. די דעקונג פֿון מינעס און אומעקספּלאָדירטער אַמוניציע איז נישט באַשטעטיקט.'],
  uk: ['До виїзду погодьте доступ з армією і перевірте чинні закриття.', 'Ділянки перебувають на різних стадіях затвердження. Перевірте статус і правила ділянки.', 'Уточніть на місці, чи укриття відкрите і доступне.', 'Перевіряйте чинні вказівки й закриття в офіційних джерелах. Покриття мінних полів і зон із боєприпасами не підтверджене.'],
  ro: ['Înainte de plecare, verificați la armată accesul și închiderile în vigoare.', 'Zonele se află în diferite etape de aprobare. Verificați statutul și regulile locului.', 'Verificați la fața locului dacă adăpostul este deschis și accesibil.', 'Verificați instrucțiunile și închiderile în vigoare la sursele oficiale. Acoperirea zonelor cu mine și muniții neexplodate rămâne neconfirmată.'],
  fil: ['Bago pumunta, alamin sa hukbo ang pahintulot sa pagpasok at kasalukuyang pagsasara.', 'Nasa iba’t ibang yugto ng pag-apruba ang mga lugar. Suriin ang katayuan at mga patakaran ng lugar.', 'Alamin sa lugar kung bukas at maaaring pasukin ang silungan.', 'Tingnan ang kasalukuyang gabay at pagsasara sa mga opisyal na sanggunian. Hindi beripikado ang saklaw ng mga lugar na may mina at di-sumabog na bala.'],
  th: ['ก่อนออกเดินทาง ให้ตรวจสอบสิทธิ์เข้าและการปิดพื้นที่ล่าสุดกับกองทัพ', 'พื้นที่อยู่ในขั้นตอนอนุมัติที่ต่างกัน โปรดตรวจสอบสถานะและกฎของพื้นที่', 'ตรวจสอบในพื้นที่ว่าที่หลบภัยเปิดและเข้าถึงได้', 'ตรวจสอบคำแนะนำและการปิดพื้นที่ล่าสุดจากแหล่งทางการ ยังไม่ได้ยืนยันความครอบคลุมของพื้นที่ทุ่นระเบิดและวัตถุระเบิดที่ยังไม่ระเบิด'],
  ne: ['जानुअघि प्रवेश अनुमति र हालको बन्द अवस्था सेनासँग बुझ्नुहोस्।', 'क्षेत्रहरू स्वीकृतिका विभिन्न चरणमा छन्। स्थलको स्थिति र नियम जाँच्नुहोस्।', 'आश्रयस्थल खुला र पहुँचयोग्य छ कि स्थानीय रूपमा जाँच्नुहोस्।', 'हालका निर्देशन र बन्दबारे आधिकारिक स्रोतमा हेर्नुहोस्। बारुदी सुरुङ र नपड्केका विस्फोटक भएका क्षेत्रको नक्सा कभरेज पुष्टि भएको छैन।'],
  hi: ['जाने से पहले सेना से प्रवेश की अनुमति और वर्तमान बंदिशों की जानकारी लें।', 'क्षेत्र मंज़ूरी के अलग-अलग चरणों में हैं। स्थल की स्थिति और नियम जाँचें।', 'स्थानीय रूप से जाँचें कि आश्रय स्थल खुला और सुलभ है।', 'वर्तमान निर्देश और बंदिशें आधिकारिक स्रोतों से जाँचें। बारूदी सुरंगों और बिना फटे गोला-बारूद वाले क्षेत्रों की कवरेज सत्यापित नहीं है।'],
  ti: ['ቅድሚ ምኻድኩም ፍቓድ መእተዊን ናይ ሕጂ ዕጽዋን ምስ ሰራዊት ኣረጋግጹ።', 'እቶም ቦታታት ኣብ ዝተፈላለየ ደረጃ ምጽዳቕ ኣለዉ። ኩነታትን ሕግታትን ኣረጋግጹ።', 'መዕቆቢ ክፉትን ተበጻሕን ምዃኑ ኣብቲ ቦታ ኣረጋግጹ።', 'ናይ ሕጂ መምርሕን ዕጽዋን ካብ ወግዓዊ ምንጭታት ኣረጋግጹ። ሽፋን ናይ ፈንጂ ቦታታት ኣይተረጋገጸን።'],
  si: ['යෑමට පෙර ප්‍රවේශ අවසරය සහ දැනට වසා ඇති ප්‍රදේශ ගැන හමුදාවෙන් විමසන්න.', 'ප්‍රදේශ විවිධ අනුමැති අදියරවල ඇත. ස්ථානයේ තත්ත්වය සහ නීති පරීක්ෂා කරන්න.', 'ආරක්ෂිත ස්ථානය විවෘතද සහ ඇතුළු විය හැකිදැයි එම ස්ථානයේදී පරීක්ෂා කරන්න.', 'දැනට පවතින උපදෙස් සහ වසා දැමීම් නිල මූලාශ්‍රවලින් පරීක්ෂා කරන්න. බිම් බෝම්බ සහ නොපිපිරුණු උණ්ඩ පිළිබඳ සිතියම් ආවරණය තහවුරු කර නැත.'],
  ta: ['புறப்படுவதற்கு முன் நுழைவு அனுமதியையும் தற்போதைய மூடல்களையும் ராணுவத்திடம் சரிபார்க்கவும்.', 'பகுதிகள் வெவ்வேறு ஒப்புதல் நிலைகளில் உள்ளன. அந்த இடத்தின் நிலையையும் விதிகளையும் சரிபார்க்கவும்.', 'தங்குமிடம் திறந்துள்ளதா, நுழைய முடியுமா என்பதை அங்கேயே சரிபார்க்கவும்.', 'தற்போதைய அறிவுறுத்தல்களையும் மூடல்களையும் அதிகாரப்பூர்வ ஆதாரங்களில் சரிபார்க்கவும். கண்ணிவெடிகள் மற்றும் வெடிக்காத ஆயுதங்கள் உள்ள பகுதிகளின் வரைபட உள்ளடக்கம் உறுதிப்படுத்தப்படவில்லை.'],
};

export function govMapSafetyPanel(language, t, layers) {
  const [antiquities, firing, nature, shelters, apply, guidance, ...sourceNames] = labels[language] ?? labels.en;
  const [firingNote, natureNote, sheltersNote, guidanceNote] = notes[language] ?? notes.en;
  const layerNames = {antiquities, firing, nature, shelters};
  const layerNotes = {firing: firingNote, nature: natureNote, shelters: sheltersNote};
  return `<p class="demo-disclosure">${t('unknownText')}</p>
    <form id="govmap-layer-form" class="govmap-layer-form">
      ${Object.keys(GOVMAP_LAYERS).map(key => `<article class="govmap-layer-option">
        <label class="switch-row">${layerNames[key]}<input type="checkbox" name="layers" value="${key}" ${layers.includes(key) ? 'checked' : ''}></label>
        ${layerNotes[key] ? `<small>${layerNotes[key]}</small>` : ''}
        <a href="${layerSources[key]}" aria-label="${t('sourceLink')} · ${layerNames[key]}" target="_blank" rel="noopener noreferrer">${t('sourceLink')} ↗</a>
      </article>`).join('')}
      <button class="gps" type="submit">${apply}</button>
    </form>
    <h4>${guidance}</h4><p>${guidanceNote}</p>
    <ul class="govmap-guidance">
      ${guidanceUrls.map((url, index) => `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${sourceNames[index]} ↗</a></li>`).join('')}
    </ul>`;
}
