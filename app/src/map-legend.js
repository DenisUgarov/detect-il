import {zonePalette} from './zone-palette.js';

const copy={
ru:{title:'Обозначения карты',button:'Обозначения',unknown:'Данных недостаточно',rows:[
 ['military','Красный · военные ограничения','Стрельбища и военные закрытия. В учебном режиме это пример оформления.'],
 ['antiquities','Коричневый · древности','Археологические участки. Статус и правила конкретного участка сверяйте с официальным источником.'],
 ['mines','Бордовый · мины и боеприпасы','Предупреждение об опасности. Отсутствие отметки не подтверждает разминирование.'],
 ['nature','Сине-зелёный · природные территории','Справочные границы парков и заповедников. Уточните правила конкретного участка.'],
 ['temporary','Фиолетовый пунктир · временное оповещение','Срок, причина и источник доступны в карточке. В учебном режиме время и место условные.'],
 ['unknown','Серый · данных недостаточно','Для выбранной точки вход и поиск требуют отдельной проверки.'],
 ['permission','Зелёный · явное разрешение','Зарезервирован для действующего разрешения на конкретное действие, место и срок. Сейчас таких отметок нет.'],
 ['boundary','Исходная граница','Квадрат может пересекать несколько территорий. Карточка показывает все пересечения и отдельно указывает, если точка за пределами исходной границы.'],
 ['point','Синяя точка','Выбранное место на карте. После успешной проверки GPS показывает полученную позицию. Нажатие на карту выбирает точку вручную — это не новое измерение GPS.'],
 ['circle','Голубой круг','Радиус погрешности GPS: фактическая позиция может отличаться от точки. Круг не обозначает безопасную территорию и не гарантирует, что вы находитесь внутри него.'],
 ['resolution','Размер ячейки и линейка','Линейка показывает расстояние на земле. Размер ячейки — приблизительная сторона квадрата на текущей широте. При приближении сетка мельче, но GPS и данные не становятся точнее.'],
 ]},
en:{title:'Map symbols',button:'Legend',unknown:'Insufficient data',rows:[
 ['military','Red · military restrictions','Firing ranges and military closures. Demo mode shows an illustration.'],
 ['antiquities','Brown · antiquities','Archaeological sites. Check the site designation and rules at the official source.'],
 ['mines','Burgundy · mines and ordnance','Hazard warning. An unmarked area is not evidence of clearance.'],
 ['nature','Teal · natural areas','Reference boundaries for parks and reserves. Check the rules for the site.'],
 ['temporary','Purple dashes · temporary notice','See dates, reason and source in the card. Demo locations and times are illustrative.'],
 ['unknown','Gray · insufficient data','Check access and detecting permissions for the selected point.'],
 ['permission','Green · explicit permission','Reserved for valid permission for a specific activity, place and period. No areas carry this mark yet.'],
 ['boundary','Original boundary','A square can intersect several areas. The card lists all matches and distinguishes points outside original boundaries.'],
 ['point','Blue point','The selected map point, or a position returned by a successful GPS check. Tapping the map selects manually and does not take a new GPS measurement.'],
 ['circle','Blue circle','Reported GPS uncertainty radius. The actual position can differ. It is not a safe area and does not guarantee your position is inside it.'],
 ['resolution','Cell size and scale bar','The scale bar shows ground distance. Cell size is the approximate square width at this latitude. Zooming refines the grid, not GPS or source accuracy.'],
 ]},
he:{title:'סימנים במפה',button:'מקרא',unknown:'אין די נתונים',rows:[
 ['military','אדום · הגבלות צבאיות','שטחי אש וסגירות צבאיות. במצב הדגמה מוצג תרחיש לדוגמה.'],
 ['antiquities','חום · עתיקות','אתרי עתיקות. בדקו את מעמד האתר ואת הכללים במקור הרשמי.'],
 ['mines','בורדו · מוקשים ונפלים','אזהרת סכנה. היעדר סימון אינו מעיד על פינוי מוקשים.'],
 ['nature','טורקיז · שטחים טבעיים','גבולות לעיון של פארקים ושמורות. בדקו את כללי האתר.'],
 ['temporary','קווקוו סגול · עדכון זמני','בכרטיס מופיעים המועדים, הסיבה והמקור. בהדגמה המיקום והזמן להמחשה.'],
 ['unknown','אפור · אין די נתונים','יש לבדוק כניסה והיתר חיפוש בנקודה שנבחרה.'],
 ['permission','ירוק · היתר מפורש','שמור להיתר בתוקף לפעולה, למקום ולתקופה מסוימים. טרם סומנו שטחים כאלה.'],
 ['boundary','הגבול המקורי','ריבוע עשוי לחפוף כמה שטחים. הכרטיס מציג את החפיפות ומבחין בנקודות מחוץ לגבול המקורי.'],
 ['point','נקודה כחולה','נקודה שנבחרה ידנית או מיקום שהתקבל בבדיקת GPS מוצלחת. לחיצה במפה אינה מדידת GPS חדשה.'],
 ['circle','עיגול כחול','רדיוס אי־הוודאות המדווח של GPS. המיקום בפועל עשוי להיות שונה. אין זה שטח בטוח או הבטחה שאתם בתוך העיגול.'],
 ['resolution','גודל תא וקנה מידה','קנה המידה מציג מרחק בקרקע. גודל התא הוא רוחב ריבוע משוער בקו הרוחב הנוכחי. הגדלה אינה משפרת את דיוק GPS או הנתונים.'],
 ]},
ar:{title:'رموز الخريطة',button:'مفتاح الخريطة',unknown:'بيانات غير كافية',rows:[
 ['military','أحمر · قيود عسكرية','مناطق الرماية والإغلاقات العسكرية. يعرض الوضع التجريبي مثالًا توضيحيًا.'],
 ['antiquities','بني · آثار','مواقع أثرية. تحقق من وضع الموقع وقواعده لدى المصدر الرسمي.'],
 ['mines','خمري · ألغام وذخائر غير منفجرة','تحذير من خطر. غياب العلامة لا يؤكد إزالة الألغام.'],
 ['nature','تركوازي · مناطق طبيعية','حدود مرجعية للمتنزهات والمحميات. تحقق من قواعد الموقع.'],
 ['temporary','خط بنفسجي متقطع · تنبيه مؤقت','تظهر المواعيد والسبب والمصدر في البطاقة. المواقع والمواعيد في العرض التجريبي للتوضيح.'],
 ['unknown','رمادي · بيانات غير كافية','تحقق من إمكانية الدخول وتصريح البحث عند النقطة المحددة.'],
 ['permission','أخضر · تصريح صريح','مخصص لتصريح سارٍ لنشاط ومكان وفترة محددة. لا توجد مناطق معلّمة بهذا اللون حاليًا.'],
 ['boundary','الحد الأصلي','قد يتداخل المربع مع عدة مناطق. تعرض البطاقة كل التقاطعات وتوضح النقاط خارج الحدود الأصلية.'],
 ['point','نقطة زرقاء','نقطة مختارة يدوياً أو موقع ناتج عن فحص GPS ناجح. الضغط على الخريطة ليس قياس GPS جديداً.'],
 ['circle','دائرة زرقاء','نطاق عدم دقة GPS المبلّغ عنه. قد يختلف الموقع الفعلي. ليست منطقة آمنة ولا ضماناً لوجودك داخلها.'],
 ['resolution','حجم الخلية ومقياس الرسم','المقياس يعرض المسافة على الأرض. حجم الخلية عرض تقريبي للمربع عند خط العرض الحالي. التكبير لا يحسن دقة GPS أو البيانات.'],
 ]}
};
export function legendCopy(language){return copy[language]??copy.en;}
export function legendSwatch(type,size='sample'){
 const color=zonePalette[type];
 return `<span class="legend-${size} ${type}${color?' legend-zone':''}" aria-hidden="true"${color?` style="--zone-swatch:${color}"`:''}>${type==='resolution'?'100 m':''}</span>`;
}
export function legendBody(language,t,demo){
 const {rows}=legendCopy(language);
 return `${demo?`<p class="legend-disclosure">${t('disclaimer')}</p>`:''}<div class="legend-list">${rows.map(([type,title,description])=>`<article class="legend-item">${legendSwatch(type)}<div><h4>${title}</h4><p>${description}</p></div></article>`).join('')}</div><p class="legend-disclosure">${t('unknownText')}</p>`;
}
