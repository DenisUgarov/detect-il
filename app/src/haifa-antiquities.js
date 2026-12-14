import data from './data/haifa-antiquities.json' with {type:'json'};

export const haifaAntiquities=data;
export const haifaCenter=[34.973,32.813];
export const haifaSource='https://opendata.haifa.muni.il/dataset/atikot/resource/ab35f693-ddf5-4576-bab9-318acb43142c';
export const haifaCatalogUpdated='2026-03-16';
export const haifaLicense='https://opendatacommons.org/licenses/odbl/1-0/';

export function haifaCopy(language){
 return ({
  ru:{matchHint:'Точка попадает в границы или погрешность GPS пересекает зону древностей из выгрузки муниципалитета Хайфы. Нажмите «Причины и источники» и проверьте актуальный статус участка в GovMap.',display:'Показывать границы Хайфы',catalog:'Дата обновления файла в каталоге',publisher:'Муниципалитет Хайфы',badge:'Хайфа · местный слой',legend:'Коричневый контур · древности',inside:'Совпадение со слоем древностей',near:'Возможное пересечение с зоной древностей',unknown:'Ограничения не подтверждены',note:'Показана выгрузка муниципалитета Хайфы. Слой не покрывает весь Израиль. Отсутствие отметки не означает, что поиск или копание разрешены. Проверьте актуальный статус в GovMap.'},
  he:{matchHint:'הנקודה או טווח השגיאה של ה‑GPS חופפים לאתר עתיקות בנתוני עיריית חיפה. פתחו את «סיבות ומקורות» ובדקו את המצב העדכני ב‑GovMap.',display:'הצגת גבולות חיפה',catalog:'עדכון הקובץ בקטלוג',publisher:'עיריית חיפה',badge:'חיפה · שכבה מקומית',legend:'מסגרת חומה · אתר עתיקות',inside:'התאמה לשכבת העתיקות',near:'חפיפה אפשרית עם אתר עתיקות',unknown:'ההגבלות לא אומתו',note:'מוצגים נתונים מעיריית חיפה. הכיסוי אינו ארצי. היעדר סימון אינו היתר לחיפוש או לחפירה. בדקו את המצב העדכני ב‑GovMap.'},
  ar:{matchHint:'النقطة أو هامش خطأ GPS يتداخل مع موقع آثار في بيانات بلدية حيفا. افتح «الأسباب والمصادر» وتحقق من الوضع الحالي في GovMap.',display:'عرض حدود حيفا',catalog:'تحديث الملف في الفهرس',publisher:'بلدية حيفا',badge:'حيفا · طبقة محلية',legend:'حد بني · موقع آثار',inside:'تطابق مع طبقة الآثار',near:'تداخل محتمل مع موقع آثار',unknown:'لم تُتحقق القيود',note:'البيانات من بلدية حيفا وتغطيتها محلية. غياب العلامة لا يعني السماح بالبحث أو الحفر. تحقق من الوضع الحالي في GovMap.'},
  en:{matchHint:'The point or its GPS error circle overlaps an antiquities site in the Haifa Municipality data. Open “Reasons and sources” and check the current status in GovMap.',display:'Show Haifa boundaries',catalog:'File updated in catalog',publisher:'Haifa Municipality',badge:'Haifa · local layer',legend:'Brown outline · antiquities site',inside:'Match in the antiquities layer',near:'Possible overlap with an antiquities site',unknown:'Restrictions unverified',note:'This dataset is from Haifa Municipality and does not cover all Israel. No mark does not imply permission to detect or dig. Check the current status in GovMap.'},
 })[language]??haifaCopy('en');
}

export function haifaReferences(language){
 const copy=haifaCopy(language);
 return `<article class="source-row"><b>${copy.publisher} · GeoJSON</b><p>${copy.note}</p><p>${copy.catalog} · <time datetime="${haifaCatalogUpdated}" dir="ltr">${haifaCatalogUpdated}</time></p><a href="${haifaSource}" target="_blank" rel="noopener">GeoJSON ↗</a> · <a href="${haifaLicense}" target="_blank" rel="noopener">ODbL 1.0 ↗</a></article>`;
}
