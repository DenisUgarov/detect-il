const labels={
 he:['מפה משולבת','עוצמת התצלום'],
 ar:['خريطة هجينة','وضوح الصورة'],
 ru:['Гибридная карта','Видимость снимка'],
 en:['Hybrid map','Imagery opacity'],
 am:['ድብልቅ ካርታ','የምስሉ ጥንካሬ'],
 fr:['Carte hybride','Opacité de l’image'],
 es:['Mapa híbrido','Opacidad de la imagen'],
 yi:['געמישטע מאַפּע','שטאַרקייט פֿונעם בילד'],
 uk:['Гібридна карта','Непрозорість знімка'],
 ro:['Hartă hibridă','Opacitatea imaginii'],
 fil:['Hybrid na mapa','Kalinawan ng larawan'],
 th:['แผนที่ไฮบริด','ความทึบของภาพ'],
 ne:['मिश्रित नक्सा','तस्बिरको अपारदर्शिता'],
 hi:['मिश्रित मानचित्र','छवि की अपारदर्शिता'],
 ti:['ውሁድ ካርታ','ጽዓት ምስሊ'],
 si:['දෙමුහුන් සිතියම','රූපයේ පාරාන්ධතාව'],
 ta:['கலப்பு வரைபடம்','படத்தின் ஒளிபுகாமை']
};

export function hybridCopy(language){
 const [name,opacity]=labels[language]??labels.en;
 return {name,opacity};
}
