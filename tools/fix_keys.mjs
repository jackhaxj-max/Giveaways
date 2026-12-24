// Correct answer keys that are wrong in the source files. Safe to run again.
// Run from the repository root, after finalize.py and f64_extract.mjs.
// Each row: part of the question (letters and digits only), right option, reason shown with the solution.
import fs from 'fs';
const D='jakassc/data/t/',norm=s=>s.replace(/<[^>]+>/g,'').replace(/&\w+;/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const rows=[
['Which of the following devices performs optical character recognition (OCR)','OCR Scanner','An OCR scanner reads printed text. A barcode reader reads barcodes only.'],
['easiest way to sort files by name in File Explorer in Windows 11','Click the Name column header in File Explorer','Group by only puts files into groups. Clicking the Name header sorts them.'],
['Sequence: TRPTRTPRTRPPT','2','Only the R at positions 2 and 10 have T before and P after.'],
['Sequence: PTQTPTRPTPSTRPTPQT','3','The T in PTQ, PTP and PTP qualify; PTR is left out.'],
['In a survey, 150 people were asked about Yoga, Meditation, and Gym','15','60 + 80 + 50 − 30 − 20 − 15 + 10 = 135, and 150 − 135 = 15.'],
['In money supply, M3 refers to which','M1 + net time deposits of banks','M3 is M1 plus net time deposits of banks. M1 plus post office savings is M2.'],
['A sum triples in 8 years at simple interest','25%','Interest is 2P in 8 years, so the rate is 200 / 8 = 25%.'],
['next number in the series? 2, 6, 12, 20, 30','42','The terms are n(n + 1), so the next is 6 × 7 = 42.'],
['"GRAPE" is written as "IUCSG','CSROG','The shifts alternate +2 and +3.'],
['The city administration expanded public Wi-Fi services after surveys','Neither follows','Neither conclusion is stated or implied.'],
["how is S related to T in the expression 'S + R ÷ V - T'",'Paternal Uncle','R is the father of T and S is the brother of R.'],
['Statements: 1. All diamonds are gems. 2. Some gems are synthetic. 3. No synthetic material is biodegradable','Only I and III follow','I is a valid possibility and III follows from statements 2 and 3.'],
['sales figures for Panasonic television sets have increased noticeably','Neither Inference I nor Inference II follows.','Nothing is said about other companies, and higher sales mean there were sales before.'],
['next set of letters in the series. MOM, JSJ, GWG, DAD','AEA','Outer letters go back 3 and the middle letter goes forward 4.'],
['A teacher notices that one student is doing most of the work in a group project','Facilitate a supportive discussion with the entire group to review task allocation and discover why contribution levels are unequal.','The question asks for a way to understand the cause and resolve it together.'],
['A project manager notices a growing interpersonal conflict between two key team members','Schedule private, separate one-on-one meetings to understand both perspectives before facilitating a resolution.','Hearing both sides first shows the most emotional intelligence.'],
['Pollution levels are rising, affecting public health and increasing healthcare costs','Adopt green energy technology solutions.','This deals with the source of the pollution in a workable way.'],
['Identify the error in the sentence. You should write clear so that the reader','clear','The verb "write" needs the adverb "clearly".'],
['emergence of artificial intelligence promises significant benefits, it also raises','the, a','"The emergence of" and the fixed phrase "a host of".'],
['appointed as the new Chief of the Naval Staff in May 2026','Vice Admiral Krishna Swaminathan','He was named on 9 May 2026 and took charge on 31 May 2026, after Admiral Dinesh Kumar Tripathi.'],
['The presence of elaborate gopurams is a defining feature','Dravidian style','Gopurams are the gateway towers of South Indian Dravidian temples.'],
['when a glacier erodes a pre-existing river valley','U-shaped valley','A V-shaped valley is the earlier river-cut form.'],
['Article 165 states that the Governor administers the oaths of office','1 and 3 only','Article 165 is about the Advocate General. The oath is in Article 164(3).'],
["Right to Information: Master Key to Good Governance",'Administrative Reforms Commission (ARC) – 2','It was the first report of the Second ARC, in 2006.'],
['primary measure introduced in the 1991 for unlicensed manufacturing','Industrial Entrepreneurs Memoranda','Industries that need no licence file an Industrial Entrepreneurs Memorandum.'],
['Pragati Maidan in Delhi is most closely associated','Trade and exhibition-based communication','It is a trade fair and exhibition complex.'],
['How many control characters are included in the original 7-bit ASCII','33','Codes 0 to 31 and code 127 (DEL).'],
['Which of the following was NOT a consequence of the Revolt of 1857','Policies that favoured zamindars and landlords were struck down.','After 1857 the British protected landlords.'],
["What was the Congress leaders' approach to achieving limited self",'Peaceful petitions','The early Congress used petitions and constitutional methods.'],
['passed an Act in 1898, making it an offence to provoke','Lord Elgin','Elgin II was Viceroy until January 1899.'],
['main belief of the moderate Congress leaders regarding','Gradual political freedom','The moderates wanted step by step reform.'],
['Which of the following is a goal of the Directive Principles','Promotion of international peace and security','This is Article 51. Constitutional remedies are a Fundamental Right.'],
['three-tier Panchayati Raj structure from bottom to top','Gram Panchayat – Panchayat Samiti – Zila Parishad','The village level is at the bottom and the district level at the top.'],
['The Cornwallis Code, introduced in 1793','Establishing uniform police and judiciary reforms','The Code reorganised police and courts and kept the zamindari system.'],
].map(r=>[norm(r[0]),norm(r[1]),r[2],0,0,r[0]]);
// Hindi copies of the same questions: part of the stem as written, right option as written, reason.
const hi=[
['किसी पहले से मौजूद नदी घाटी को चौड़ी','U-आकृति की घाटी','A V-shaped valley is the earlier river-cut form.'],
['अनुच्छेद 165 के अंतर्गत राज्यपाल','केवल 1 और 3','Article 165 is about the Advocate General. The oath is in Article 164(3).'],
['बिना लाइसेंस वाली विनिर्माण गतिविधियों','Industrial Entrepreneurs Memoranda','Industries that need no licence file an Industrial Entrepreneurs Memorandum.'],
];
const files=fs.readdirSync(D).flatMap(f=>f.endsWith('.json')?[f]:fs.readdirSync(D+f).map(g=>f+'/'+g));
for(const f of files){const j=JSON.parse(fs.readFileSync(D+f));let ch=0;
 j.q.forEach((q,i)=>{const s=norm(q.s);for(const r of rows){if(!s.includes(r[0]))continue;const a=q.o.findIndex(o=>norm(o)===r[1]||r[1].endsWith('arc2')&&/[\u0900-\u097f].*\(ARC\)\D*2/.test(o)); // one paper has these options in Hindi
  if(a<0){console.log('option not found',f,i+1,q.o.join(' / ').slice(0,150));continue}
  r[3]++;if(q.a===a)continue;
  const old=q.o[q.a].replace(/<[^>]+>/g,'');q.a=a;q.note=`The source key says "${old}". ${r[2]}`;if(q.e)q.e=q.e.replace(/\s*Hence, the correct answer is option \(\d\):.*?(?=<\/p>|$)/,'');
  r[4]++;ch=1;console.log(f,i+1,old.slice(0,40),'->',q.o[a].slice(0,40))}
  for(const [k,o,why] of hi)if(q.s.includes(k)){const a=q.o.findIndex(x=>x.includes(o));if(a<0||a===q.a)continue;
   q.note=`The source key says "${q.o[q.a]}". ${why}`;q.a=a;ch=1;console.log(f,i+1,'->',q.o[a])}});
 if(ch)fs.writeFileSync(D+f,JSON.stringify(j))}
for(const r of rows)if(!r[3])console.log('no match:',r[5]);
console.log(rows.reduce((n,r)=>n+r[4],0),'keys corrected');
