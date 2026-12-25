// Every word the phone and TV pages show, in English and Arabic. The language is the site's (?lang=, else the
// language saved by the other Rush Games pages, else the browser's).
const EN = {
  title: 'Traffic Rush', road: 'The road', yourName: 'Your name', roomNum: 'Room code', onTV: 'On the TV', joinRoom: 'Join room', joinRoomN: 'Join room {c}',
  makeRoom: 'Make a new room', asTV: 'Use this screen as the TV', room: 'Room', yourCar: 'Your car', speed: 'Speed', turning: 'Turning', roundH: 'Round', fewerBots: 'Fewer computer drivers', moreBots: 'More computer drivers',
  start: 'Start', nextRound: 'Next round', lost: 'Connection lost. Getting you back in…',
  noRoom: 'There is no room with that code. Check the TV and try again.', full: 'That room is full. Sixteen people can be in one.', busy: 'Too many races are running right now. Try again in a minute.',
  elsewhere: 'You opened the game somewhere else, so this one stopped.', typeName: 'Type your name first.', typeCode: 'Type the code from the TV.', cantJoin: 'Could not join. Try again.',
  waitServer: 'Waiting for the server…', waitTV: 'Waiting for the big screen…',
  youWon: 'You won', xWon: '{n} won', roundOver: 'Round over', yourScore: 'Your score', bestCombo: 'best combo {v}', justYou: 'Just you so far', inRoom: '{n} in the room',
  computer: 'computer', away: 'away', win1: '1 win', winN: '{n} wins', bots0: 'No computer drivers', bots1: '1 computer driver', botsN: '{n} computer drivers',
  hostStarts: '{h} starts the round. {len}, {lvl} traffic.', theHost: 'The host', tvOn: 'The TV is connected.', tipParty: 'The race shows on the big screen too.',
  sound: 'Sound', on: 'on', off: 'off', soundOn: 'Sound on', soundOff: 'Sound off', backParty: 'Back to party games',
  close: 'Close, +{v}', hair: "Hair's width, +{v}", thread: 'Threaded it, +{v}', banked: 'Banked {v}', scrape: 'Scrape', crashLost: 'Crash, lost {v}', crash: 'Crash',
  xCrashed: '{n} crashed', xBanked: '{n} banked {v}', go: 'Go', time: 'Time', beside: 'beside you', ahead: '{m} m ahead', back: '{m} m back',
  traffic_0: 'Light', traffic_1: 'Normal', traffic_2: 'Packed', trafficX: '{l} traffic', sec: '{s} sec', min: '{m} min', minSec: '{m} min {s}',
  watching: 'Watching this round', youNext: 'You drive next round', watchTap: 'Tap left or right to watch someone else', watchOf: 'Watching {n}',
  sitOut: 'Sitting out: {names}', nextDrive: 'Next round: {names}',
  // TV
  scan: 'Scan to play', orGo: 'or go to {site} and type {code}', other: 'Room made on a phone?', showHere: 'Show it here', leaderboard: 'Leaderboard', xWins: '{n} wins', roundN: 'Round {n}',
  waitFirst: 'Waiting for the first driver', joinPhones: 'Everyone in the party joins on their phone.', partyStarts: 'The host starts the race.',
  connecting: 'Connecting to the server…', noRoomTV: 'There is no room with that code.', cantShow: 'That room cannot be shown right now.',
  crashed: 'crashed', crashedLost: 'crashed and lost {v}', threaded: 'threaded the gap', bankedV: 'banked {v}',
  botsTV: 'Computer drivers: {n}', heliOn: 'Helicopter view: on', heliOff: 'Helicopter view: off', camAuto: 'Camera: automatic', camOf: 'Camera: {n}', fullScreen: 'Full screen',
  no3d: 'This screen cannot show 3D, so it stays on the simple view.', heliStart: 'Starting the helicopter', heliHeavy: 'The helicopter was too heavy for this screen, so this is the simple view. You can turn it on again below.',
  heliFail: 'The helicopter view could not start here, so this is the simple view.', heliLoad: 'The helicopter view could not load, so this is the simple view.',
  crashTag: 'Crash', combo: 'combo x{m}', kmh: '{v} km/h', crashedTag: ', crashed', comboTag: ', combo x{m}', qrSoon: 'The code to scan shows here once the game is online', yourSite: 'your site'
};
const AR = {
  title: 'سباق الزحمة', road: 'الطريق', yourName: 'اسمك', roomNum: 'رمز الغرفة', onTV: 'على الشاشة', joinRoom: 'ادخل الغرفة', joinRoomN: 'ادخل الغرفة {c}',
  makeRoom: 'سوّ غرفة جديدة', asTV: 'استخدم هذي الشاشة كشاشة كبيرة', room: 'الغرفة', yourCar: 'سيارتك', speed: 'السرعة', turning: 'اللف', roundH: 'الجولة', fewerBots: 'سائقين كمبيوتر أقل', moreBots: 'سائقين كمبيوتر أكثر',
  start: 'ابدأ', nextRound: 'الجولة الجاية', lost: 'انقطع الاتصال. نرجّعك…',
  noRoom: 'ما فيه غرفة بهذا الرمز. تأكد من الشاشة وجرّب مرة ثانية.', full: 'الغرفة مليانة. تتسع لستة عشر شخص.', busy: 'فيه سباقات كثيرة الحين. جرّب بعد دقيقة.',
  elsewhere: 'فتحت اللعبة في مكان ثاني، فوقفت هنا.', typeName: 'اكتب اسمك أول.', typeCode: 'اكتب الرمز اللي على الشاشة.', cantJoin: 'ما قدرنا ندخلك. جرّب مرة ثانية.',
  waitServer: 'ننتظر الخادم…', waitTV: 'ننتظر الشاشة الكبيرة…',
  youWon: 'فزت!', xWon: '{n} فاز', roundOver: 'خلصت الجولة', yourScore: 'نقاطك', bestCombo: 'أفضل كومبو {v}', justYou: 'أنت بس للحين', inRoom: '{n} في الغرفة',
  computer: 'كمبيوتر', away: 'غايب', win1: 'فوز واحد', winN: '{n} فوز', bots0: 'بدون سائقين كمبيوتر', bots1: 'سائق كمبيوتر واحد', botsN: '{n} سائقين كمبيوتر',
  hostStarts: '{h} يبدأ الجولة. {len}، زحمة {lvl}.', theHost: 'المضيف', tvOn: 'الشاشة متصلة.', tipParty: 'السباق يطلع على الشاشة الكبيرة بعد.',
  sound: 'الصوت', on: 'شغّال', off: 'مطفي', soundOn: 'الصوت شغّال', soundOff: 'الصوت مطفي', backParty: 'ارجع لألعاب الحفلة',
  close: 'قريب، +{v}', hair: 'بالشعرة، +{v}', thread: 'خيّطتها، +{v}', banked: 'حفظت {v}', scrape: 'حكّة', crashLost: 'حادث، راح {v}', crash: 'حادث',
  xCrashed: '{n} سوّى حادث', xBanked: '{n} حفظ {v}', go: 'انطلق', time: 'الوقت', beside: 'جنبك', ahead: 'قدامك بـ{m} م', back: 'وراك بـ{m} م',
  traffic_0: 'خفيفة', traffic_1: 'عادية', traffic_2: 'خانقة', trafficX: 'زحمة {l}', sec: '{s} ثانية', min: '{m} دقيقة', minSec: '{m} دقيقة و{s}',
  watching: 'تتفرج هالجولة', youNext: 'تسوق الجولة الجاية', watchTap: 'اضغط يمين أو يسار عشان تتفرج على غيره', watchOf: 'تتفرج على {n}',
  sitOut: 'يتفرجون: {names}', nextDrive: 'الجولة الجاية: {names}',
  scan: 'امسح عشان تلعب', orGo: 'أو روح لـ {site} واكتب {code}', other: 'سويت الغرفة من الجوال؟', showHere: 'اعرضها هنا', leaderboard: 'الترتيب', xWins: '{n} فاز', roundN: 'الجولة {n}',
  waitFirst: 'ننتظر أول سائق', joinPhones: 'كل اللي في الحفلة يدخلون من جوالاتهم.', partyStarts: 'المضيف يبدأ السباق.',
  connecting: 'نتصل بالخادم…', noRoomTV: 'ما فيه غرفة بهذا الرمز.', cantShow: 'ما نقدر نعرض هالغرفة الحين.',
  crashed: 'سوّى حادث', crashedLost: 'سوّى حادث وراح {v}', threaded: 'خيّط الفتحة', bankedV: 'حفظ {v}',
  botsTV: 'سائقين كمبيوتر: {n}', heliOn: 'منظر الهليكوبتر: شغّال', heliOff: 'منظر الهليكوبتر: مطفي', camAuto: 'الكاميرا: تلقائي', camOf: 'الكاميرا: {n}', fullScreen: 'ملء الشاشة',
  no3d: 'هذي الشاشة ما تعرض ثلاثي الأبعاد، فبتبقى على العرض البسيط.', heliStart: 'نشغّل الهليكوبتر', heliHeavy: 'الهليكوبتر ثقيل على هذي الشاشة، فرجعنا للعرض البسيط. تقدر تشغّله من تحت.',
  heliFail: 'منظر الهليكوبتر ما اشتغل هنا، فهذا العرض البسيط.', heliLoad: 'منظر الهليكوبتر ما تحمّل، فهذا العرض البسيط.',
  crashTag: 'حادث', combo: 'كومبو x{m}', kmh: '{v} كم/س', crashedTag: '، حادث', comboTag: '، كومبو x{m}', qrSoon: 'رمز المسح يطلع هنا لما تكون اللعبة أونلاين', yourSite: 'موقعك'
};
// what each car is like, by id
const NOTE = {
  en: { dhib: 'Good at everything', namir: 'Darts between lanes', jamal: 'Slow, but shrugs off scrapes', mawj: 'Quick hands, good speed', barq: 'Fastest, but turns late', asil: 'Fast, asks for care' },
  ar: { dhib: 'زين في كل شي', namir: 'يتنقل بين المسارات بسرعة', jamal: 'بطيء، بس ما تهزه الحكّات', mawj: 'خفيف اليد وسرعته زينة', barq: 'الأسرع، بس يلف متأخر', asil: 'سريع، يبي انتباه' }
};
let saved = ''; try { saved = localStorage.getItem('hr-lang') || ''; } catch (e) { }
const q = new URLSearchParams(location.search).get('lang');
export const lang = q === 'ar' || q === 'en' ? q : saved === 'ar' || saved === 'en' ? saved : /^ar\b/i.test(navigator.language || '') ? 'ar' : 'en';
const D = lang === 'ar' ? AR : EN;
export const t = (k, v) => { let s = D[k] !== undefined ? D[k] : EN[k] !== undefined ? EN[k] : k; if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; };
export const carName = c => lang === 'ar' && c && c.ar ? c.ar : c ? c.name : '';
export const carNote = id => (NOTE[lang] || NOTE.en)[id] || '';
export const len = s => s < 60 ? t('sec', { s }) : s % 60 ? t('minSec', { m: Math.floor(s / 60), s: s % 60 }) : t('min', { m: s / 60 });
export const nf = n => Math.round(n).toLocaleString('en');
document.documentElement.lang = lang;
