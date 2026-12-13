import {booleanIntersects,booleanPointInPolygon,point} from '@turf/turf';
import {prioritize,sources} from './sources.js';
import {zoneCurrent} from './temporary.js';

const natureLaw='https://mr.gov.il/ilgstorefront/he/p/attachment/005056BF4DAB1EDA95CC85225B00411B/%25D7%2590%25D7%2597%25D7%25A8';
export const legalReferences={
 mines:{url:'https://main.knesset.gov.il/activity/legislation/laws/pages/lawprimary.aspx?t=lawlaws&st=lawlaws&lawitemid=2000787',title:'חוק לפינוי שדות מוקשים ושטחי נפלים, תשע״א–2011',ru:'Закон о разминировании и очистке территорий от боеприпасов, 2011',note:'Закон регулирует очистку и освобождение территорий. Сам по себе он не подтверждает запрет металлопоиска в выбранной точке; требуется действующий приказ и границы конкретной территории.',en:'This law governs clearance and release of land. It does not establish a detector ban at this point; a site-specific order and boundaries are required.',kind:'law'},
 antiquities:{url:sources.find(s=>s.id==='antiquities').url,title:'Antiquities Law, 1978 · §38',ru:'Закон о древностях, 1978 · статья 38',note:'В историческом тексте статья 38 связывает нахождение с металлодетектором на участке древностей с презумпцией намерения обнаружить древности. Актуальная редакция и статус этого участка ещё не проверены.',en:'In the historical text, section 38 presumes intent to discover antiquities when a person is found with a metal detector at an antiquity site. The current version and this site’s designation are not verified.',kind:'archive'},
 military:{url:sources.find(s=>s.id==='military').url,title:'IDF · תיאום כניסה לשטחי אש',ru:'ЦАХАЛ · правила входа в зоны стрельб',note:'Это официальные правила согласования входа, а не текст закона. Приказ о закрытии, его номер, период действия и границы этой учебной зоны отсутствуют.',en:'These are official entry-coordination instructions, not a statute. No closure order, number, effective period or authoritative boundary is available for this demo area.',kind:'instructions'},
 nature:{url:natureLaw+'#page=15',title:'חוק גנים לאומיים ושמורות טבע, התשנ״ח–1998 · §30',ru:'Закон о национальных парках и заповедниках, 1998 · статья 30',note:'Статья 30 касается действий и повреждения природных территорий. Это архивная копия на государственном сайте; актуальные правила, разрешения и статус конкретной территории требуют проверки.',en:'Section 30 concerns activities and damage in protected areas. This is an archived government-hosted copy; current rules, permits and the designation of this site require verification.',kind:'archive'}
};

export function inspectSquare(cell,coords,zones){
 const matches=prioritize(zones.features.filter(z=>zoneCurrent(z)&&booleanIntersects(cell,z)));
 return {matches,inside:matches.filter(z=>booleanPointInPolygon(point(coords),z)),confirmed:false};
}

const descriptions={
 ru:{mines:'При наличии мин или неразорвавшихся боеприпасов поиск и копание могут привести к взрыву. Неизвестный статус очистки нельзя считать подтверждением разминирования. Для этого учебного участка наличие мин, тип боеприпасов и факт разминирования не установлены.',antiquities:'Металлопоиск может затрагивать поиск древностей и археологические слои. Нужны проверка статуса участка, действующих норм и разрешений.',military:'Вход на территорию военной подготовки требует согласования с соответствующим командованием. Возможны стрельбы, временные закрытия и боеприпасы в земле. Учебная геометрия не подтверждает действующий приказ.',nature:'Копание может повредить почву, растения и охраняемые природные объекты. Следует проверить правила конкретного парка или заповедника и требуемые разрешения. Само наличие квадрата в прототипе не устанавливает запрет.'},
 en:{mines:'Mines or unexploded ordnance can explode during searching or digging. Unknown clearance status is not proof of clearance. Mines, ordnance type and clearance at this demo site are not established.',antiquities:'Detecting can involve discovering antiquities and disturbing archaeological layers. The site designation, current rules and permits must be checked.',military:'Entry to military training areas requires coordination with the relevant command. Live firing, temporary closures and buried ordnance may be present. Demo geometry proves no active closure order.',nature:'Digging can damage soil, plants and protected natural features. Check the rules and permits of the specific park or reserve. A demo square does not establish a ban.'}
};
export function zoneDescription(category,language,t){return descriptions[language]?.[category]??(category==='mines'?t('dangerText'):t('zoneText'));}
export function referenceNote(reference,language){return language==='ru'?reference.note:reference.en;}

