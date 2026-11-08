/* Все факты. Тексты на разных языках лежат в i18n.js. */

/* Места: [категория, название, адрес, широта, долгота, доп. поля]
   name: ключ из T или обычный текст. Адреса пишем по-русски, чтобы их можно было показать местным. */
var PLACES = [
  { cat:'study', name:'mainBuilding', addr:'Московский проспект, 88', ll:[57.586817,39.855440], phone:'+7 (4852) 44-66-05' },
  { cat:'study', name:'building', n:'А', addr:'Московский проспект, 84', ll:[57.588013,39.856013] },
  { cat:'study', name:'building', n:'Б', addr:'Московский проспект, 88а', ll:[57.586819,39.854071] },
  { cat:'study', name:'building', n:'Е', addr:'Московский проспект, 84а' },
  { cat:'study', name:'building', n:'Ж', addr:'ул. Кривова, 42а' },
  { cat:'study', name:'building', n:'К', addr:'ул. Кривова, 42' },
  { cat:'study', name:'library', addr:'Московский проспект, 84, ауд. А-125', ll:[57.588013,39.856013], phone:'+7 (4852) 44-15-19' },
  { cat:'study', name:'sport', addr:'ул. Гагарина, 7', phone:'+7 (4852) 44-02-14' },
  { cat:'study', name:'canteen', addr:'' },
  { cat:'study', name:'building', n:'В', addr:'ул. Кривова, 38', ll:[57.584538,39.862406] },
  { cat:'study', name:'building', n:'С', addr:'ул. Кривова, 40', ll:[57.585011,39.861277] },
  { cat:'dorm', name:'dormN', n:'1', addr:'ул. Гагарина, 1а', ll:[57.589965,39.856945], phone:'+7 (4852) 44-02-49' },
  { cat:'dorm', name:'dormN', n:'2', addr:'ул. Гагарина, 3', ll:[57.589681,39.855007], phone:'+7 (4852) 44-02-33' },
  { cat:'dorm', name:'dormN', n:'3', addr:'ул. Гагарина, 1', ll:[57.589648,39.855724], phone:'+7 (4852) 44-02-39' },
  { cat:'dorm', name:'dormN', n:'5', addr:'ул. Гагарина, 11', ll:[57.589987,39.851149], phone:'+7 (4852) 44-29-12' },
  /* Без координат: Яндекс ищет по адресу */
  { cat:'health', name:'migCentre', addr:'ул. Полушкина Роща, 16, стр. 51' },
  { cat:'health', name:'clinic', n:'КБ №10', addr:'', ll:[57.588988,39.844290] },
  { cat:'health', name:'lab', n:'KDL', addr:'', ll:[57.588497,39.859284] },
  { cat:'shop', name:'Магнит', addr:'', ll:[57.585288,39.854715] },
  { cat:'shop', name:'Фасоль', addr:'', ll:[57.589676,39.854955], hours:'Mo-Su 08:00–23:00' },
  { cat:'shop', name:'Гамма', addr:'Московский проспект, 153', ll:[57.584642,39.856248] },
  { cat:'shop', name:'Бристоль', addr:'ул. Короленко, 30А', ll:[57.586192,39.863765] },
  { cat:'pharmacy', name:'Апрель', addr:'ул. Кривова, 57', ll:[57.584600,39.857035] },
  { cat:'pharmacy', name:'Трика', addr:'', ll:[57.588446,39.859204] },
  { cat:'pharmacy', name:'Столички', addr:'ул. Гагарина, 43', ll:[57.590196,39.861396], hours:'Mo-Su 08:00–21:00', phone:'+7 (4852) 63-71-41' },
  { cat:'bank', name:'Сбербанк', addr:'', ll:[57.583996,39.855553], hours:'Mo-Fr 08:30–18:30; Sa 09:00–17:00; Su 10:00–15:00' },
  { cat:'bank', name:'Совкомбанк', addr:'', ll:[57.583944,39.855355] },
  { cat:'bank', name:'ВТБ', addr:'', ll:[57.589125,39.859224], hours:'Mo-Fr 10:00–19:00', phone:'8 800 100-24-24' }
];

/* Цвета категорий и коды меток Яндекс Карт */
var CATS = {
  study:['#0f6b5c','gn'], dorm:['#c4532d','or'], health:['#b3263e','rd'],
  shop:['#b7860b','yw'], pharmacy:['#2477a8','lb'], bank:['#6b4a8e','vv']
};

var DOCS = [
  { id:'med', title:'d_med', text:'d_medText', when:'d_medWhen', where:'ул. Полушкина Роща, 16, стр. 51', hours:'d_medHours', bring:'d_medBring', place:'migCentre', checked:'2026-12-09' },
  { id:'finger', title:'d_finger', text:'d_fingerText', where:'ул. Полушкина Роща, 16, стр. 51', place:'migCentre', checked:'2026-12-09' },
  { id:'reg', title:'d_reg', text:'d_regText', whereKey:'d_regWhere', phone:'+7 (4852) 40-21-65', place:'mainBuilding', checked:'2026-12-08' },
  { id:'visa', title:'d_visa', text:'d_visaText', whereKey:'officeAddr', hoursKey:'weekdays', phone:'+7 (4852) 44-66-05', place:'mainBuilding', ask:true },
  { id:'ins', title:'d_ins', text:'d_insText', whereKey:'officeAddr', phone:'+7 (4852) 44-66-05', place:'mainBuilding', ask:true },
  { id:'dorm', title:'d_dorm', text:'d_dormText', where:'ул. Гагарина, 3', bring:'d_dormBring', place:'dormN:2' }
];

var CONTACTS = [
  { title:'office', addr:'officeAddr', hours:'weekdays', note:'head', phone:'+7 (4852) 44-66-05',
    emails:['balaleikinada@ystu.ru','simonovaa@ystu.ru','savelevala@ystu.ru'] },
  { title:'security', addr:'d_regWhere', phone:'+7 (4852) 40-21-65', emails:[] }
];

/* Фразы. say — то, что произносит голос (в женском роде), если отличается от текста.
   t — переводы: [en, zh, fr, es, ar, uz] */
var PHRASE_CATS = ['hello','study','dorm','shop','transport','doctor','docs','sos'];
function P(cat, ru, tr, t, say) { return { cat:cat, ru:ru, tr:tr, t:t, say:say || ru }; }
var PHRASES = [
  P('hello','Здравствуйте!','Zdrávstvuyte!',['Hello!','您好！','Bonjour !','¡Hola!','مرحباً!','Assalomu alaykum!']),
  P('hello','Спасибо большое.','Spasíbo bol’shóye.',['Thank you very much.','非常感谢。','Merci beaucoup.','Muchas gracias.','شكراً جزيلاً.','Katta rahmat.']),
  P('hello','Извините, пожалуйста.','Izviníte, pozháluysta.',['Excuse me, please.','不好意思。','Excusez-moi, s’il vous plaît.','Disculpe, por favor.','المعذرة من فضلك.','Kechirasiz.']),
  P('hello','Я плохо говорю по-русски.','Ya plókho govoryú po-rússki.',['I don’t speak Russian well.','我俄语说得不好。','Je parle mal le russe.','No hablo bien ruso.','لا أتحدث الروسية جيداً.','Men ruschani yaxshi gapirmayman.']),
  P('hello','Говорите медленнее, пожалуйста.','Govoríte médlenneye, pozháluysta.',['Please speak more slowly.','请说慢一点。','Parlez plus lentement, s’il vous plaît.','Hable más despacio, por favor.','تحدث ببطء من فضلك.','Iltimos, sekinroq gapiring.']),
  P('study','Где находится эта аудитория?','Gde nakhóditsya éta auditóriya?',['Where is this classroom?','这个教室在哪里？','Où se trouve cette salle ?','¿Dónde está esta aula?','أين هذه القاعة؟','Bu auditoriya qayerda?']),
  P('study','Когда начинается занятие?','Kogdá nachináyetsya zanyátiye?',['When does the class start?','什么时候上课？','Quand commence le cours ?','¿Cuándo empieza la clase?','متى تبدأ المحاضرة؟','Dars qachon boshlanadi?']),
  P('study','Где посмотреть расписание?','Gde posmotrét’ raspisániye?',['Where can I see the timetable?','在哪里看课表？','Où voir l’emploi du temps ?','¿Dónde veo el horario?','أين أجد الجدول؟','Dars jadvalini qayerda koʻraman?']),
  P('study','Я не понял. Повторите, пожалуйста.','Ya ne pónyal / ponyalá. Povtoríte, pozháluysta.',['I didn’t understand. Please repeat.','我没听懂，请再说一遍。','Je n’ai pas compris. Répétez, s’il vous plaît.','No he entendido. Repita, por favor.','لم أفهم. أعد من فضلك.','Tushunmadim. Takrorlang, iltimos.'],'Я не поняла. Повторите, пожалуйста.'),
  P('study','Когда экзамен?','Kogdá ekzámen?',['When is the exam?','什么时候考试？','Quand est l’examen ?','¿Cuándo es el examen?','متى الامتحان؟','Imtihon qachon?']),
  P('dorm','Где комендант общежития?','Gde komendánt obshchezhítiya?',['Where is the dormitory manager?','宿舍管理员在哪里？','Où est le responsable de la résidence ?','¿Dónde está el encargado de la residencia?','أين مسؤول السكن؟','Yotoqxona komendanti qayerda?']),
  P('dorm','У меня не работает свет.','U menyá ne rabótayet svet.',['My light doesn’t work.','我的灯坏了。','La lumière ne marche pas.','No funciona la luz.','الضوء لا يعمل.','Chirogʻim ishlamayapti.']),
  P('dorm','Нет горячей воды.','Net goryáchey vodý.',['There is no hot water.','没有热水。','Il n’y a pas d’eau chaude.','No hay agua caliente.','لا يوجد ماء ساخن.','Issiq suv yoʻq.']),
  P('dorm','Я потерял ключ.','Ya poteryál / poteryála klyuch.',['I lost my key.','我把钥匙丢了。','J’ai perdu ma clé.','He perdido la llave.','أضعت المفتاح.','Kalitimni yoʻqotdim.'],'Я потеряла ключ.'),
  P('shop','Сколько это стоит?','Skól’ko éto stóit?',['How much is this?','这个多少钱？','Combien ça coûte ?','¿Cuánto cuesta?','كم سعر هذا؟','Bu qancha turadi?']),
  P('shop','Можно оплатить картой?','Mózhno oplatít’ kártoy?',['Can I pay by card?','可以刷卡吗？','Puis-je payer par carte ?','¿Puedo pagar con tarjeta?','هل أستطيع الدفع بالبطاقة؟','Karta bilan toʻlasam boʻladimi?']),
  P('shop','Пакет не нужен.','Pakét ne núzhen.',['I don’t need a bag.','不需要袋子。','Pas besoin de sac.','No necesito bolsa.','لا أحتاج كيساً.','Paket kerak emas.']),
  P('shop','Здесь есть свинина?','Zdes’ yest’ svinína?',['Does this contain pork?','这里面有猪肉吗？','Y a-t-il du porc ?','¿Lleva cerdo?','هل يحتوي على لحم خنزير؟','Bunda choʻchqa goʻshti bormi?']),
  P('transport','Где остановка автобуса?','Gde ostanóvka avtóbusa?',['Where is the bus stop?','公交车站在哪里？','Où est l’arrêt de bus ?','¿Dónde está la parada?','أين موقف الحافلة؟','Avtobus bekati qayerda?']),
  P('transport','Как доехать до вокзала?','Kak doyékhat’ do vokzála?',['How do I get to the railway station?','去火车站怎么走？','Comment aller à la gare ?','¿Cómo llego a la estación?','كيف أصل إلى المحطة؟','Vokzalga qanday boraman?']),
  P('transport','Остановите здесь, пожалуйста.','Ostanovíte zdes’, pozháluysta.',['Please stop here.','请在这里停车。','Arrêtez-vous ici, s’il vous plaît.','Pare aquí, por favor.','توقف هنا من فضلك.','Shu yerda toʻxtating, iltimos.']),
  P('doctor','Мне нужен врач.','Mne núzhen vrach.',['I need a doctor.','我需要看医生。','J’ai besoin d’un médecin.','Necesito un médico.','أحتاج إلى طبيب.','Menga shifokor kerak.']),
  P('doctor','У меня болит голова.','U menyá bolít golová.',['I have a headache.','我头疼。','J’ai mal à la tête.','Me duele la cabeza.','عندي صداع.','Boshim ogʻriyapti.']),
  P('doctor','У меня температура.','U menyá temperatúra.',['I have a fever.','我发烧了。','J’ai de la fièvre.','Tengo fiebre.','عندي حرارة.','Isitmam bor.']),
  P('doctor','У меня аллергия.','U menyá allergíya.',['I have an allergy.','我有过敏症。','J’ai une allergie.','Tengo alergia.','عندي حساسية.','Menda allergiya bor.']),
  P('docs','Где оформить регистрацию?','Gde ofórmit’ registrátsiyu?',['Where do I register?','在哪里办理登记？','Où faire l’enregistrement ?','¿Dónde hago el registro?','أين أسجل؟','Roʻyxatdan qayerda oʻtaman?']),
  P('docs','Мне нужна справка об учёбе.','Mne nuzhná správka ob uchóbe.',['I need a certificate of study.','我需要在读证明。','J’ai besoin d’un certificat de scolarité.','Necesito un certificado de estudios.','أحتاج إلى إفادة دراسة.','Menga oʻqish haqida maʼlumotnoma kerak.']),
  P('docs','Вот мой паспорт.','Vot moy pásport.',['Here is my passport.','这是我的护照。','Voici mon passeport.','Aquí tiene mi pasaporte.','هذا جوازي.','Mana pasportim.']),
  P('docs','Когда заканчивается моя виза?','Kogdá zakánchivayetsya moyá víza?',['When does my visa expire?','我的签证什么时候到期？','Quand expire mon visa ?','¿Cuándo caduca mi visado?','متى تنتهي تأشيرتي؟','Vizam qachon tugaydi?']),
  P('sos','Помогите!','Pomogíte!',['Help!','救命！','Au secours !','¡Ayuda!','النجدة!','Yordam bering!']),
  P('sos','Вызовите скорую помощь!','Výzovite skóruyu pómoshch!',['Call an ambulance!','请叫救护车！','Appelez une ambulance !','¡Llamen a una ambulancia!','اتصلوا بالإسعاف!','Tez yordam chaqiring!'],'Вы́зовите скорую помощь!'),
  P('sos','Вызовите полицию!','Výzovite polítsiyu!',['Call the police!','请报警！','Appelez la police !','¡Llamen a la policía!','اتصلوا بالشرطة!','Politsiya chaqiring!'],'Вы́зовите полицию!'),
  P('sos','Я потерял паспорт.','Ya poteryál / poteryála pásport.',['I lost my passport.','我的护照丢了。','J’ai perdu mon passeport.','He perdido mi pasaporte.','أضعت جوازي.','Pasportimni yoʻqotdim.'],'Я потеряла паспорт.'),
  P('sos','Я заблудился.','Ya zabludílsya / zabludílas’.',['I’m lost.','我迷路了。','Je me suis perdu.','Me he perdido.','لقد تهت.','Adashib qoldim.'],'Я заблудилась.')
];
/* имя mp3 = номер фразы */
PHRASES.forEach(function (p, i) { p.audio = 'audio/' + ('0' + (i + 1)).slice(-2) + '.mp3'; });
