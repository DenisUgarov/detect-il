const en={title:'Updates',label:'Updates',idle:'ready to check',checking:'checking…',disconnected:'update channel unavailable',current:'Current version',available:'Version {version} is available',upToDate:'You have the latest version',downloading:'opening download…',download:'Download APK',testflight:'Open TestFlight',checked:'Checked',failed:'Could not check for updates. Please try again later.',channelUnavailable:'Automatic updates are not connected yet. The app will check and download a release here once the private update channel is activated.'};
const row=(label,idle,checking,disconnected,current,available,upToDate,downloading,download,testflight,checked,failed,channelUnavailable)=>({title:label,label,idle,checking,disconnected,current,available,upToDate,downloading,download,testflight,checked,failed,channelUnavailable});
export const updateCopies={
 en,
 ru:row('Обновления','готово к проверке','проверка…','канал обновлений недоступен','Текущая версия','Доступна версия {version}','У вас последняя версия','открываем загрузку…','Скачать APK','Открыть TestFlight','Проверено','Не удалось проверить обновления. Попробуйте позже.','Автоматические обновления пока не подключены. После активации закрытого канала приложение будет проверять и загружать новую версию здесь.'),
 he:row('עדכונים','מוכן לבדיקה','בודק…','ערוץ העדכונים אינו זמין','הגרסה הנוכחית','גרסה {version} זמינה','הגרסה האחרונה כבר מותקנת','פותח הורדה…','הורדת APK','פתיחת TestFlight','נבדק','לא ניתן לבדוק עדכונים. נסו שוב מאוחר יותר.','העדכונים האוטומטיים עדיין אינם מחוברים. לאחר הפעלת ערוץ העדכונים הפרטי, האפליקציה תבדוק ותוריד מכאן גרסה חדשה.'),
 ar:row('التحديثات','جاهز للفحص','جارٍ الفحص…','قناة التحديث غير متاحة','الإصدار الحالي','الإصدار {version} متاح','لديك أحدث إصدار','جارٍ فتح التنزيل…','تنزيل APK','فتح TestFlight','تم الفحص','تعذر التحقق من التحديثات. حاول لاحقاً.','التحديثات التلقائية غير متصلة بعد. بعد تفعيل قناة التحديث الخاصة سيتحقق التطبيق من الإصدار الجديد وينزله من هنا.'),
 fr:row('Mises à jour','prêt à vérifier','vérification…','canal indisponible','Version actuelle','La version {version} est disponible','Vous avez la dernière version','ouverture du téléchargement…','Télécharger l’APK','Ouvrir TestFlight','Vérifié','Impossible de vérifier les mises à jour. Réessayez plus tard.','Les mises à jour automatiques ne sont pas encore connectées. Après activation du canal privé, l’application vérifiera et téléchargera ici la nouvelle version.'),
 es:row('Actualizaciones','listo para comprobar','comprobando…','canal no disponible','Versión actual','La versión {version} está disponible','Tienes la última versión','abriendo descarga…','Descargar APK','Abrir TestFlight','Comprobado','No se pudieron comprobar las actualizaciones. Inténtalo más tarde.','Las actualizaciones automáticas aún no están conectadas. Al activar el canal privado, la aplicación comprobará y descargará aquí la nueva versión.'),
 yi:row('דערהײַנטיקונגען','גרייט צו קאָנטראָלירן','מען קאָנטראָלירט…','דער קאַנאַל איז ניט פֿאַראַן','איצטיקע ווערסיע','ווערסיע {version} איז פֿאַראַן','איר האָט די נײַסטע ווערסיע','מען עפֿנט אַראָפּלאָדן…','אַראָפּלאָדן APK','עפֿענען TestFlight','קאָנטראָלירט','מע קען איצט ניט קאָנטראָלירן דערהײַנטיקונגען. פּרוּווט שפּעטער.','אויטאָמאַטישע דערהײַנטיקונגען זענען נאָך ניט פֿאַרבונדן. נאָכן אַקטיווירן דעם פּריוואַטן קאַנאַל וועט די אַפּליקאַציע דאָ קאָנטראָלירן און אַראָפּלאָדן די נײַע ווערסיע.'),
 am:row('ዝማኔዎች','ለማረጋገጥ ዝግጁ','በመፈተሽ ላይ…','የዝማኔ ቻናል አይገኝም','የአሁኑ ስሪት','ስሪት {version} ይገኛል','የቅርብ ጊዜው ስሪት አለዎት','ማውረድ በመክፈት ላይ…','APK አውርድ','TestFlight ክፈት','ተፈትሿል','ዝማኔዎችን መፈተሽ አልተቻለም። ቆይተው ይሞክሩ።','ራስ-ሰር ዝማኔዎች ገና አልተገናኙም። የግል ቻናሉ ሲነቃ መተግበሪያው አዲሱን ስሪት እዚህ ይፈትሻል እና ያወርዳል።'),
 uk:row('Оновлення','готово до перевірки','перевірка…','канал оновлень недоступний','Поточна версія','Доступна версія {version}','У вас остання версія','відкриваємо завантаження…','Завантажити APK','Відкрити TestFlight','Перевірено','Не вдалося перевірити оновлення. Спробуйте пізніше.','Автоматичні оновлення ще не підключено. Після активації приватного каналу застосунок перевірятиме й завантажуватиме нову версію тут.'),
 ro:row('Actualizări','gata de verificare','se verifică…','canal indisponibil','Versiunea curentă','Versiunea {version} este disponibilă','Aveți cea mai nouă versiune','se deschide descărcarea…','Descarcă APK','Deschide TestFlight','Verificat','Actualizările nu au putut fi verificate. Încercați mai târziu.','Actualizările automate nu sunt încă conectate. După activarea canalului privat, aplicația va verifica și descărca aici noua versiune.'),
 fil:row('Mga update','handang suriin','sinusuri…','hindi available ang update channel','Kasalukuyang bersyon','Available ang bersyon {version}','Pinakabagong bersyon na ito','binubuksan ang download…','I-download ang APK','Buksan ang TestFlight','Nasuri','Hindi masuri ang mga update. Subukan muli mamaya.','Hindi pa nakakonekta ang awtomatikong update. Kapag aktibo na ang pribadong channel, dito susuri at magda-download ng bagong bersyon ang app.'),
 th:row('การอัปเดต','พร้อมตรวจสอบ','กำลังตรวจสอบ…','ช่องทางอัปเดตไม่พร้อมใช้งาน','เวอร์ชันปัจจุบัน','มีเวอร์ชัน {version}','คุณใช้เวอร์ชันล่าสุดแล้ว','กำลังเปิดการดาวน์โหลด…','ดาวน์โหลด APK','เปิด TestFlight','ตรวจสอบแล้ว','ตรวจสอบการอัปเดตไม่ได้ โปรดลองภายหลัง','ยังไม่ได้เชื่อมต่อการอัปเดตอัตโนมัติ เมื่อเปิดช่องทางส่วนตัวแล้ว แอปจะตรวจสอบและดาวน์โหลดเวอร์ชันใหม่จากที่นี่'),
 ne:row('अपडेटहरू','जाँच गर्न तयार','जाँच गर्दै…','अपडेट च्यानल उपलब्ध छैन','हालको संस्करण','संस्करण {version} उपलब्ध छ','तपाईंसँग नवीनतम संस्करण छ','डाउनलोड खोल्दै…','APK डाउनलोड गर्नुहोस्','TestFlight खोल्नुहोस्','जाँचियो','अपडेट जाँच गर्न सकिएन। पछि फेरि प्रयास गर्नुहोस्।','स्वचालित अपडेट अझै जडान भएको छैन। निजी च्यानल सक्रिय भएपछि एपले यहाँ नयाँ संस्करण जाँच गरी डाउनलोड गर्नेछ।'),
 hi:row('अपडेट','जाँच के लिए तैयार','जाँच जारी…','अपडेट चैनल उपलब्ध नहीं','वर्तमान संस्करण','संस्करण {version} उपलब्ध है','आपके पास नवीनतम संस्करण है','डाउनलोड खोला जा रहा है…','APK डाउनलोड करें','TestFlight खोलें','जाँच पूरी','अपडेट की जाँच नहीं हो सकी। बाद में फिर कोशिश करें।','स्वचालित अपडेट अभी जुड़े नहीं हैं। निजी चैनल सक्रिय होने के बाद ऐप यहाँ नई रिलीज़ जाँचकर डाउनलोड करेगा।'),
 ti:row('ምዕራፋት','ንምርግጋጽ ድሉው','ይምርመር ኣሎ…','መስመር ምዕራፍ ኣይርከብን','ሕጂ ዘሎ ስሪት','ስሪት {version} ኣሎ','እዋናዊ ስሪት ኣለኩም','ምውራድ ይኽፈት ኣሎ…','APK ኣውርድ','TestFlight ክፈት','ተመርሚሩ','ምዕራፍ ምርግጋጽ ኣይተኻእለን። ጸኒሕኩም ፈትኑ።','ኣውቶማቲክ ምዕራፋት ገና ኣይተራኸቡን። እቲ ብሕታዊ መስመር ምስ ነጠፈ እቲ መተግበሪ ኣብዚ ሓድሽ ስሪት ክምርምርን ከውርድን እዩ።'),
 si:row('යාවත්කාලීන','පරීක්ෂාවට සූදානම්','පරීක්ෂා කරමින්…','යාවත්කාලීන නාලිකාව නොමැත','වත්මන් අනුවාදය','{version} අනුවාදය තිබේ','ඔබ සතුව නවතම අනුවාදය ඇත','බාගැනීම විවෘත කරමින්…','APK බාගන්න','TestFlight විවෘත කරන්න','පරීක්ෂා කළා','යාවත්කාලීන පරීක්ෂා කළ නොහැක. පසුව නැවත උත්සාහ කරන්න.','ස්වයංක්‍රීය යාවත්කාලීන තවම සම්බන්ධ කර නැත. පුද්ගලික නාලිකාව සක්‍රිය වූ පසු යෙදුම මෙතැනින් නව අනුවාදය පරීක්ෂා කර බාගනී.'),
 ta:row('புதுப்பிப்புகள்','சரிபார்க்கத் தயார்','சரிபார்க்கிறது…','புதுப்பிப்பு சேனல் கிடைக்கவில்லை','தற்போதைய பதிப்பு','பதிப்பு {version} கிடைக்கிறது','உங்களிடம் சமீபத்திய பதிப்பு உள்ளது','பதிவிறக்கத்தைத் திறக்கிறது…','APK பதிவிறக்கு','TestFlight திறக்கவும்','சரிபார்க்கப்பட்டது','புதுப்பிப்புகளைச் சரிபார்க்க முடியவில்லை. பின்னர் முயலவும்.','தானியங்கி புதுப்பிப்புகள் இன்னும் இணைக்கப்படவில்லை. தனிப்பட்ட சேனல் செயல்படுத்தப்பட்டதும் செயலி புதிய பதிப்பை இங்கே சரிபார்த்து பதிவிறக்கும்.')
};
export function updateCopy(language){return updateCopies[language]??en;}

const installGuides={
 en:'Open the downloaded APK from Downloads and select Update.',
 ru:'Откройте скачанный APK в папке «Загрузки» и нажмите «Обновить».',
 he:'פתחו את קובץ ה־APK שהורדתם מתיקיית ההורדות ובחרו ״עדכון״.',
 ar:'افتح ملف APK من مجلد التنزيلات واضغط على «تحديث».',
 fr:'Ouvrez l’APK dans les téléchargements et choisissez « Mettre à jour ».',
 es:'Abre el APK en Descargas y selecciona «Actualizar».',
 yi:'עפֿנט דעם אַראָפּגעלאָדענעם APK אין די אַראָפּלאָדונגען און קלײַבט אויס דערהײַנטיקן.',
 am:'የወረደውን APK ከውርዶች ይክፈቱና «አዘምን» ይምረጡ።',
 uk:'Відкрийте завантажений APK у «Завантаженнях» і натисніть «Оновити».',
 ro:'Deschideți APK-ul din Descărcări și selectați „Actualizează”.',
 fil:'Buksan ang APK mula sa Downloads at piliin ang Update.',
 th:'เปิดไฟล์ APK ในโฟลเดอร์ดาวน์โหลด แล้วเลือกอัปเดต',
 ne:'डाउनलोड गरिएको APK खोल्नुहोस् र «अपडेट» छान्नुहोस्।',
 hi:'डाउनलोड किया गया APK खोलें और «अपडेट करें» चुनें।',
 ti:'ነቲ ዝወረደ APK ካብ ምውራዳት ክፈት እሞ «ኣዘምን» ምረጽ።',
 si:'බාගත් APK ගොනුව විවෘත කර «යාවත්කාලීන කරන්න» තෝරන්න.',
 ta:'பதிவிறக்கிய APK கோப்பைத் திறந்து «புதுப்பி» என்பதைத் தேர்ந்தெடுக்கவும்.'
};
export function installGuide(language){return installGuides[language]??installGuides.en;}

const downloadStates={
 en:['Downloading APK…','APK downloaded. Confirm the update in Android','Could not download the APK','Open Downloads'],
 ru:['Загружаем APK…','APK скачан. Подтвердите обновление в Android','Не удалось скачать APK','Открыть загрузки'],
 he:['מוריד APK…','ה־APK הורד. אשרו את העדכון ב־Android','הורדת ה־APK נכשלה','פתיחת הורדות'],
 ar:['جارٍ تنزيل APK…','تم تنزيل APK. أكّد التحديث في Android','تعذر تنزيل APK','فتح التنزيلات'],
 fr:['Téléchargement de l’APK…','APK téléchargé. Confirmez la mise à jour dans Android','Impossible de télécharger l’APK','Ouvrir les téléchargements'],
 es:['Descargando APK…','APK descargado. Confirma la actualización en Android','No se pudo descargar el APK','Abrir Descargas'],
 yi:['מע לאָדט אַראָפּ דעם APK…','דער APK איז אַראָפּגעלאָדן. באַשטעטיקט דעם דערהײַנטיקן אין Android','מע האָט נישט געקענט אַראָפּלאָדן דעם APK','עפֿענען אַראָפּלאָדונגען'],
 am:['APK በማውረድ ላይ…','APK ወርዷል። ማሻሻያውን በAndroid ያረጋግጡ','APK ማውረድ አልተቻለም','ውርዶችን ክፈት'],
 uk:['Завантаження APK…','APK завантажено. Підтвердьте оновлення в Android','Не вдалося завантажити APK','Відкрити завантаження'],
 ro:['Se descarcă APK-ul…','APK descărcat. Confirmați actualizarea în Android','APK-ul nu a putut fi descărcat','Deschide Descărcări'],
 fil:['Dina-download ang APK…','Na-download ang APK. Kumpirmahin ang update sa Android','Hindi ma-download ang APK','Buksan ang Downloads'],
 th:['กำลังดาวน์โหลด APK…','ดาวน์โหลด APK แล้ว ยืนยันการอัปเดตใน Android','ดาวน์โหลด APK ไม่สำเร็จ','เปิดโฟลเดอร์ดาวน์โหลด'],
 ne:['APK डाउनलोड हुँदैछ…','APK डाउनलोड भयो। Android मा अपडेट पुष्टि गर्नुहोस्','APK डाउनलोड गर्न सकिएन','डाउनलोडहरू खोल्नुहोस्'],
 hi:['APK डाउनलोड हो रहा है…','APK डाउनलोड हो गया। Android में अपडेट की पुष्टि करें','APK डाउनलोड नहीं हो सका','डाउनलोड खोलें'],
 ti:['APK ይወርድ ኣሎ…','APK ወሪዱ። ነቲ ምዕራፍ ኣብ Android ኣረጋግጹ','APK ክወርድ ኣይከኣለን','ምውራዳት ክፈት'],
 si:['APK බාගනිමින්…','APK බාගත විය. Android හි යාවත්කාලීනය තහවුරු කරන්න','APK බාගත නොහැකි විය','බාගැනීම් විවෘත කරන්න'],
 ta:['APK பதிவிறக்கப்படுகிறது…','APK பதிவிறங்கியது. Android இல் புதுப்பிப்பை உறுதிசெய்யுங்கள்','APK பதிவிறக்க முடியவில்லை','பதிவிறக்கங்களைத் திற']
};
export function downloadCopy(language){
 const [running,ready,failed,open]=downloadStates[language]??downloadStates.en;
 return {running,ready,failed,open};
}
