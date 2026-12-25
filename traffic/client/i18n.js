// Every word the phone and TV pages show, in English and Arabic. The language is the site's (?lang=, else the
// language saved by the other Rush Games pages, else the browser's).
const EN = {
  title: 'Traffic Rush', road: 'The road', yourName: 'Your name', roomNum: 'Room code', onTV: 'On the TV', joinRoom: 'Join room', joinRoomN: 'Join room {c}',
  makeRoom: 'Make a new room', asTV: 'Use this screen as the TV', room: 'Room', yourCar: 'Your car', speed: 'Speed', turning: 'Turning', roundH: 'Round', fewerBots: 'Fewer computer drivers', moreBots: 'More computer drivers',
  start: 'Start', nextRound: 'Next round', lost: 'Connection lost. Getting you back in…',
  noRoom: 'There is no room with that code. Check the TV and try again.', full: 'That room is full. Sixteen people can be in one.', busy: 'Too many races are running right now. Try again in a minute.',
  elsewhere: 'You opened the game somewhere else, so this one stopped.', typeName: 'Type your name first.', typeCode: 'Type the code from the TV.', cantJoin: 'Could not join. Try again.',
  waitServer: 'Waiting for the server…', 
  youWon: 'You won', xWon: '{n} won', roundOver: 'Round over', yourScore: 'Your score', bestCombo: 'best combo {v}', justYou: 'Just you so far', inRoom: '{n} in the room',
  computer: 'computer', away: 'away', win1: '1 win', winN: '{n} wins', bots0: 'No computer drivers', bots1: '1 computer driver', botsN: '{n} computer drivers',
  hostStarts: '{h} starts the round. {len}, {lvl} traffic.', theHost: 'The host', tvOn: 'The TV is connected.', tipTV: 'To show the race on a TV, open {url} on it.',
  sound: 'Sound', on: 'on', off: 'off', soundOn: 'Sound on', soundOff: 'Sound off', 
  close: 'Close, +{v}', hair: "Hair's width, +{v}", thread: 'Threaded it, +{v}', banked: 'Banked {v}', scrape: 'Scrape', crashLost: 'Crash, lost {v}', crash: 'Crash',
  xCrashed: '{n} crashed', xBanked: '{n} banked {v}', go: 'Go', time: 'Time', beside: 'beside you', ahead: '{m} m ahead', back: '{m} m back',
  traffic_0: 'Light', traffic_1: 'Normal', traffic_2: 'Packed', trafficX: '{l} traffic', sec: '{s} sec', min: '{m} min', minSec: '{m} min {s}',
  watching: 'Watching this round', youNext: 'You drive next round', watchTap: 'Tap left or right to watch someone else', watchOf: 'Watching {n}',
  sitOut: 'Sitting out: {names}', nextDrive: 'Next round: {names}',
  // TV
  scan: 'Scan to play', orGo: 'or go to {site} and type {code}', other: 'Room made on a phone?', showHere: 'Show it here', leaderboard: 'Leaderboard', xWins: '{n} wins', roundN: 'Round {n}',
  waitFirst: 'Waiting for the first driver',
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
  waitServer: 'ننتظر الخادم…', 
  youWon: 'فزت!', xWon: '{n} فاز', roundOver: 'خلصت الجولة', yourScore: 'نقاطك', bestCombo: 'أفضل كومبو {v}', justYou: 'أنت بس للحين', inRoom: '{n} في الغرفة',
  computer: 'كمبيوتر', away: 'غايب', win1: 'فوز واحد', winN: '{n} فوز', bots0: 'بدون سائقين كمبيوتر', bots1: 'سائق كمبيوتر واحد', botsN: '{n} سائقين كمبيوتر',
  hostStarts: '{h} يبدأ الجولة. {len}، زحمة {lvl}.', theHost: 'المضيف', tvOn: 'الشاشة متصلة.', tipTV: 'عشان يطلع السباق على التلفزيون، افتح {url} فيه.',
  sound: 'الصوت', on: 'شغّال', off: 'مطفي', soundOn: 'الصوت شغّال', soundOff: 'الصوت مطفي', 
  close: 'قريب، +{v}', hair: 'بالشعرة، +{v}', thread: 'قصّيت بينهم، +{v}', banked: 'حفظت {v}', scrape: 'حكّة', crashLost: 'حادث، راح {v}', crash: 'حادث',
  xCrashed: '{n} سوّى حادث', xBanked: '{n} حفظ {v}', go: 'انطلق', time: 'الوقت', beside: 'جنبك', ahead: 'قدامك بـ{m} م', back: 'وراك بـ{m} م',
  traffic_0: 'خفيفة', traffic_1: 'عادية', traffic_2: 'خانقة', trafficX: 'زحمة {l}', sec: '{s} ثانية', min: '{m} دقيقة', minSec: '{m} دقيقة و{s}',
  watching: 'تتفرج هالجولة', youNext: 'تسوق الجولة الجاية', watchTap: 'اضغط يمين أو يسار عشان تتفرج على غيره', watchOf: 'تتفرج على {n}',
  sitOut: 'يتفرجون: {names}', nextDrive: 'الجولة الجاية: {names}',
  scan: 'امسح عشان تلعب', orGo: 'أو روح لـ {site} واكتب {code}', other: 'سويت الغرفة من الجوال؟', showHere: 'اعرضها هنا', leaderboard: 'الترتيب', xWins: '{n} فاز', roundN: 'الجولة {n}',
  waitFirst: 'ننتظر أول سائق',
  connecting: 'نتصل بالخادم…', noRoomTV: 'ما فيه غرفة بهذا الرمز.', cantShow: 'ما نقدر نعرض هالغرفة الحين.',
  crashed: 'سوّى حادث', crashedLost: 'سوّى حادث وراح {v}', threaded: 'خيّط الفتحة', bankedV: 'حفظ {v}',
  botsTV: 'سائقين كمبيوتر: {n}', heliOn: 'منظر الهليكوبتر: شغّال', heliOff: 'منظر الهليكوبتر: مطفي', camAuto: 'الكاميرا: تلقائي', camOf: 'الكاميرا: {n}', fullScreen: 'ملء الشاشة',
  no3d: 'هذي الشاشة ما تعرض ثلاثي الأبعاد، فبتبقى على العرض البسيط.', heliStart: 'نشغّل الهليكوبتر', heliHeavy: 'الهليكوبتر ثقيل على هذي الشاشة، فرجعنا للعرض البسيط. تقدر تشغّله من تحت.',
  heliFail: 'منظر الهليكوبتر ما اشتغل هنا، فهذا العرض البسيط.', heliLoad: 'منظر الهليكوبتر ما تحمّل، فهذا العرض البسيط.',
  crashTag: 'حادث', combo: 'كومبو x{m}', kmh: '{v} كم/س', crashedTag: '، حادث', comboTag: '، كومبو x{m}', qrSoon: 'رمز المسح يطلع هنا لما تكون اللعبة أونلاين', yourSite: 'موقعك'
};
// what each car is like, by id
// the Daily Run and Endless
Object.assign(EN, {
  multiplayer: 'Multiplayer', multiNote: 'Race friends in a room. Phones drive, a TV can show it.', dailyRun: 'Daily Run', endless: 'Endless', dailyNote: "45 seconds on today's road. The same road for everyone.", endlessNote: '3 lives. The traffic gets busier the longer you last.',
  todayIs: 'Today: {p} · {x}', dailyOff: "Getting today's road…", withFriends: 'Play with friends', yourBest: 'Your best: {v}', back: 'Back', board: 'Leaderboard',
  tab_day: 'Today', tab_yday: 'Yesterday', tab_week: 'This week', tab_all: 'All time', noRuns: 'No runs yet. Be the first.', youRank: 'You: #{r} · {v}', boardLoading: 'Loading…', boardOff: "The leaderboard isn't loading. Try again soon.",
  signIn: 'Sign in to put your runs on the leaderboards. Your run from just now counts too.', gBtn: 'Sign in with Google', signInHome: 'Sign in on the Rush Games home page.', signFail: "Couldn't sign in. Try again.", signTaken: 'This progress is already linked to another Google account.', switchQ: 'This Google account already has Rush Games progress. Use it on this device?', switchOk: 'Use it', playAgain: 'Play again', newBest: 'New best!', rankIs: '#{r} on {b}', saving: 'Checking your run…',
  notSaved: "Couldn't save this run.", crashedOut: 'Three crashes. Run over.', timeUp: "Time's up", runOver: 'Run over', lives: 'Lives',
  look_najd: 'Najd', look_sarawat: 'Sarawat Mountains', look_tihama: 'Tihama', look_fog: 'Fog over Al Baha', look_najran: 'Najran', look_khamis: 'Khamis Mushait', look_steppe: 'Northern Plains',
  look_jouf: 'Al Jouf', look_nafud: 'The Nafud', look_lawz: 'Jabal al-Lawz', look_gulf: 'Gulf Coast', look_industry: 'Jubail Industrial', look_oasis: 'Al-Ahsa Oasis', look_port: 'Dammam Port',
  look_alula: 'AlUla', look_redsea: 'Red Sea Coast', look_hada: 'Al Hada', look_night: 'Riyadh at Night', look_najdtown: 'Old Najd Town', look_ghada: 'Ghada Sands', look_farms: 'Al Kharj Farms',
  look_qassim: 'Qassim', look_capital: 'Riyadh',
  share: 'Share', copied: 'Copied', shareRank: ' · #{r} {b}', shareDaily: '🚗 Traffic Rush · Daily Run\n{p} · {x}\n{v} points{rank}\nCan you beat it?', shareEndless: '🚗 Traffic Rush · Endless\n{v} points, lasted {t}{rank}\nCan you beat it?', watchMine: 'Watch your run', yourRun: 'Your run · {v}', you: 'You', raceTop: 'Race the top 5 ghosts', addGhost: 'Add as a ghost', dropGhost: 'Remove the ghost', racingN: 'Racing {n} ghosts: {names}', aheadOf: 'Ahead of {n} of {of} ghosts', watchAll: 'Watch everyone together', watchingAll: '{n} runs · following {who} ({v}) · tap a side to switch', watch: 'Watch replay', raceGhost: 'Race the ghost', replayOf: "{n}'s run · {v}", racing: 'Racing the ghost of {n} ({v})', ghostIs: 'Ghost {n}: {v}', noReplay: "That replay isn't available.", pause: 'Pause', play: 'Play', seek: 'Move through the run', closeBtn: 'Close',
  twist_normal: 'normal traffic', twist_rush: 'rush hour', twist_light: 'empty highway', twist_trucks: 'truck day', twist_swerve: 'lane changers'
});
Object.assign(AR, {
  multiplayer: 'لعب جماعي', multiNote: 'سابق أصحابك في غرفة. الجوالات تسوق، والتلفزيون يعرض السباق إذا تبي.', dailyRun: 'تحدي اليوم', endless: 'بلا نهاية', dailyNote: '45 ثانية على طريق اليوم. نفس الطريق للكل.', endlessNote: '3 أرواح. الزحمة تزيد كل ما طوّلت.',
  todayIs: 'اليوم: {p} · {x}', dailyOff: 'نجهّز طريق اليوم…', withFriends: 'العب مع أصحابك', yourBest: 'أفضل نتيجة لك: {v}', back: 'رجوع', board: 'لوحة الصدارة',
  tab_day: 'اليوم', tab_yday: 'أمس', tab_week: 'هالأسبوع', tab_all: 'كل الأوقات', noRuns: 'ما فيه أحد للحين. خلك أول واحد.', youRank: 'أنت: #{r} · {v}', boardLoading: 'نحمّل…', boardOff: 'لوحة الصدارة ما تحمّلت. جرّب بعد شوي.',
  signIn: 'سجّل دخولك عشان تدخل جولاتك لوحة الصدارة. حتى جولتك اللي خلصتها الحين تنحسب.', gBtn: 'سجّل دخول بحساب Google', signInHome: 'سجّل دخولك من صفحة ألعاب رش الرئيسية.', signFail: 'ما قدرنا نسجّل دخولك. جرّب مرة ثانية.', signTaken: 'هذا التقدّم مربوط بحساب Google ثاني.', switchQ: 'حساب Google هذا فيه تقدّم في ألعاب رش. تستخدمه على هذا الجهاز؟', switchOk: 'استخدمه', playAgain: 'العب مرة ثانية', newBest: 'أفضل نتيجة جديدة!', rankIs: '#{r} في {b}', saving: 'نتحقق من جولتك…',
  notSaved: 'ما قدرنا نحفظ الجولة.', crashedOut: 'ثلاث حوادث. خلصت الجولة.', timeUp: 'خلص الوقت', runOver: 'خلصت الجولة', lives: 'الأرواح',
  look_najd: 'نجد', look_sarawat: 'جبال السروات', look_tihama: 'تهامة', look_fog: 'ضباب الباحة', look_najran: 'نجران', look_khamis: 'خميس مشيط', look_steppe: 'سهول الشمال',
  look_jouf: 'الجوف', look_nafud: 'النفود', look_lawz: 'جبل اللوز', look_gulf: 'ساحل الخليج', look_industry: 'الجبيل الصناعية', look_oasis: 'واحة الأحساء', look_port: 'ميناء الدمام',
  look_alula: 'العلا', look_redsea: 'ساحل البحر الأحمر', look_hada: 'الهدا', look_night: 'الرياض بالليل', look_najdtown: 'بلدة نجدية قديمة', look_ghada: 'رمال الغضا', look_farms: 'مزارع الخرج',
  look_qassim: 'القصيم', look_capital: 'الرياض',
  share: 'شارك', copied: 'تم النسخ', shareRank: ' · المركز {r} ({b})', shareDaily: '🚗 سباق الزحمة · تحدي اليوم\n{p} · {x}\n{v} نقطة{rank}\nتقدر تغلبني؟', shareEndless: '🚗 سباق الزحمة · بلا نهاية\n{v} نقطة، صمدت {t}{rank}\nتقدر تغلبني؟', watchMine: 'شاهد جولتك', yourRun: 'جولتك · {v}', you: 'أنت', raceTop: 'سابق أشباح أفضل 5', addGhost: 'أضفه كشبح', dropGhost: 'شيل الشبح', racingN: 'تسابق {n} أشباح: {names}', aheadOf: 'متقدم على {n} من {of} أشباح', watchAll: 'شاهد الكل مع بعض', watchingAll: '{n} جولات · تتابع {who} ({v}) · اضغط على جنب عشان تبدّل', watch: 'شاهد الإعادة', raceGhost: 'سابق الشبح', replayOf: 'جولة {n} · {v}', racing: 'تسابق شبح {n} ({v})', ghostIs: 'شبح {n}: {v}', noReplay: 'الإعادة مو متوفرة.', pause: 'إيقاف', play: 'تشغيل', seek: 'تنقّل في الجولة', closeBtn: 'إغلاق',
  twist_normal: 'زحمة عادية', twist_rush: 'ساعة الذروة', twist_light: 'طريق فاضي', twist_trucks: 'يوم الشاحنات', twist_swerve: 'سيارات تغيّر مساراتها'
});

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
// Arabic says one and two minutes (and a minute and a half) in words, which also keeps the buttons short
const AR_LEN = { 60: 'دقيقة', 90: 'دقيقة ونص', 120: 'دقيقتين' };
export const len = s => lang === 'ar' && AR_LEN[s] ? AR_LEN[s] : s < 60 ? t('sec', { s }) : s % 60 ? t('minSec', { m: Math.floor(s / 60), s: s % 60 }) : t('min', { m: s / 60 });
export const nf = n => Math.round(n).toLocaleString('en');
document.documentElement.lang = lang;
