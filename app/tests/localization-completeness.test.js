import test from 'node:test';
import assert from 'node:assert/strict';
import {languageNames} from '../src/i18n.js';
import {officialCopies} from '../src/official-copy.js';
import {updateCopies,downloadCopy,installGuide} from '../src/update-copy.js';

const requiredOfficial=['badge','legend','hint','title','titleGps','text','textGps','official','route','open','footer'];
const requiredUpdate=['title','label','idle','checking','disconnected','current','available','upToDate','downloading','download','testflight','checked','failed','channelUnavailable'];

test('GovMap and update UI have copy for every selectable language',()=>{
 for(const language of Object.keys(languageNames)){
  assert.ok(officialCopies[language],`missing GovMap copy for ${language}`);
  assert.ok(updateCopies[language],`missing update copy for ${language}`);
  for(const key of requiredOfficial)assert.ok(officialCopies[language][key],`missing GovMap ${language}.${key}`);
  for(const key of requiredUpdate)assert.ok(updateCopies[language][key],`missing update ${language}.${key}`);
  for(const value of Object.values(downloadCopy(language)))assert.ok(value);
  assert.ok(installGuide(language));
 }
});

test('Hebrew update and GovMap status are not Russian fallbacks',()=>{
 assert.equal(updateCopies.he.label,'עדכונים');
 assert.match(updateCopies.he.channelUnavailable,/עדכונים/);
 assert.equal(officialCopies.he.title,'שכבת העתיקות הרשמית');
 assert.doesNotMatch(`${updateCopies.he.label} ${officialCopies.he.text}`,/[А-Яа-яЁё]/);
});
