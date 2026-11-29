import {
  DynamicQuestion,
  QuestionResponse,
  AiAnalysisResult,
  GeneratedWeeklyPlan,
  GeneratedReviewSummary,
  GeneratedTask,
} from '../types';
import {
  calculateHeuristicScore,
  getScoreLevelLabel,
} from '../utils/scoring';

export { calculateHeuristicScore, getScoreLevelLabel };

export const DEFAULT_5_OPTIONS = [
  'Hiçbir Zaman',
  'Çok Nadir',
  'Ara Sıra',
  'Çoğu Zaman',
  'Her Zaman',
];

export const FALLBACK_QUESTIONS_POOLS: DynamicQuestion[][] = [
  [
    {
      id: 1,
      text: 'Bu hafta sevdiklerinle konuşurken gerçekten dinlendiğini ve anlaşıldığını hissettin mi?',
      isPositive: true,
      options: ['Hiç hissetmedim', 'Pek hissetmedim', 'Kısmen', 'Çoğunlukla', 'Tamamen hissettim'],
    },
    {
      id: 2,
      text: 'Günün sonunda kendini çevrenden kopuk veya içsel bir boşlukta hissettiğin oldu mu?',
      isPositive: false,
      options: ['Hiç olmadı', 'Nadir', 'Ara sıra', 'Sık sık', 'Her gün oldu'],
    },
    {
      id: 3,
      text: 'Zorlandığında veya canın sıkıldığında çekinmeden arayabileceğin biri var mı?',
      isPositive: true,
      options: ['Hiç kimse yok', 'Belki bir kişi', '1-2 kişi var', 'Birkaç güvenilir dostum var', 'Her an yanımda olanlar var'],
    },
    {
      id: 4,
      text: 'Sosyal medyada vakit geçirdikten sonra kendini başkalarından daha yalnız hissettiğin anlar oldu mu?',
      isPositive: false,
      options: ['Asla hissetmedim', 'Çok nadir', 'Bazen', 'Genellikle', 'Neredeyse her zaman'],
    },
  ],
  [
    {
      id: 1,
      text: 'Bu hafta biriyle derin ve samimi bir sohbet etme fırsatın oldu mu?',
      isPositive: true,
      options: ['Hiç olmadı', 'Pek olmadı', 'Bir kere', 'Birkaç kez', 'Sık sık oldu'],
    },
    {
      id: 2,
      text: 'Kalabalık bir ortamda veya arkadaş çevrendeyken bile kendini yabancılaşmış hissettin mi?',
      isPositive: false,
      options: ['Hiç hissetmedim', 'Çok nadir', 'Bazen', 'Çoğu zaman', 'Sürekli hissettim'],
    },
    {
      id: 3,
      text: 'Günlük hayatında bir topluluğa veya gruba ait olduğunu hissediyor musun?',
      isPositive: true,
      options: ['Hiç hissetmiyorum', 'Pek değil', 'Kısmen', 'Oldukça', 'Tamamen ait hissediyorum'],
    },
    {
      id: 4,
      text: 'Yalnız geçirdiğin zamanların sana huzur vermek yerine seni izole ettiğini düşündün mü?',
      isPositive: false,
      options: ['Hiç düşünmedim', 'Çok nadir', 'Ara sıra', 'Çoğunlukla', 'Her zaman'],
    },
  ],
  [
    {
      id: 1,
      text: 'Bugünlerde iç dünyanı, sevinçlerini veya endişelerini paylaşabildiğin samimi bir bağın var mı?',
      isPositive: true,
      options: ['Maalesef yok', 'Pek hissedemiyorum', 'Kısmen var', 'Oldukça var', 'Çok güçlü bağlarım var'],
    },
    {
      id: 2,
      text: 'Telefon ekranına uzun süre baktıktan sonra gerçek dünyayla aranda bir kopukluk hissettin mi?',
      isPositive: false,
      options: ['Hiç hissetmedim', 'Nadir', 'Bazen', 'Sık sık', 'Her ekran seansından sonra'],
    },
    {
      id: 3,
      text: 'Birisinin sana gerçekten halini hatırını sorması ve seni önemsemesi bu hafta nasıl hissettirdi?',
      isPositive: true,
      options: ['Kimse sormadı', 'Pek hissetmedim', 'İyi hissettirdi', 'Çok değerliydi', 'Bana büyük güç verdi'],
    },
  ],
  [
    {
      id: 1,
      text: 'Günlük hayatın koşuşturmasında sevdiklerinle baş başa nitelikli vakit geçirebiliyor musun?',
      isPositive: true,
      options: ['Hiç geçiremiyorum', 'Çok nadir', 'Bazen', 'Çoğu zaman', 'Düzenli olarak geçiriyorum'],
    },
    {
      id: 2,
      text: 'Çevrendeki insanlarla iletişim kurarken kendini anlaşılmamış hissettiğin anlar ne sıklıkla oluyor?',
      isPositive: false,
      options: ['Neredeyse hiç', 'Pek olmuyor', 'Ara sıra', 'Sık sık', 'Sürekli hissediyorum'],
    },
    {
      id: 3,
      text: 'Bir başarını veya üzüntünü ilk paylaşmak istediğin kişiye kolayca ulaşabiliyor musun?',
      isPositive: true,
      options: ['Ulaşamıyorum', 'Oldukça zor', 'Bazen', 'Kolayca ulaşıyorum', 'Her an yanımda'],
    },
  ],
];

const QUOTES_POOL = [
  { quote: 'İnsan, insanın kurdu değil; insan, insanın sığınağıdır.', author: 'Cemil Meriç' },
  { quote: 'Yalnız kalma cesaretini gösteremeyen insan, başkalarıyla da sahici bir bağ kuramaz.', author: 'Erich Fromm' },
  { quote: 'Karanlığa küfredeceğine bir mum yak.', author: 'Konfüçyüs' },
  { quote: 'Yalnızlık paylaşılamaz; paylaşılsa yalnızlık olmaz.', author: 'Özdemir Asaf' },
  { quote: 'Bir insanı sevmekle başlar her şey.', author: 'Sait Faik Abasıyanık' },
  { quote: 'Sevgiyle bakılan her şey güzeldir.', author: 'Mevlânâ' },
  { quote: 'Dostluk, iki bedende yaşayan tek bir ruhtur.', author: 'Aristoteles' },
  { quote: 'Bir çiçeğin açması için güneşe, insanın açılması için dostluğa ihtiyacı vardır.', author: 'Montaigne' },
];

// In-memory question stockpile for zero-latency response when API is active
let questionStockpile: DynamicQuestion[][] = [];
let isPrefetching = false;

async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs = 10000): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function generateAiDynamicQuestions(): Promise<DynamicQuestion[] | null> {
  try {
    const res = await fetchWithTimeout(
      '/api/ai/questions',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      5000
    );
    if (!res.ok) return null;
    const data = await res.json();
    const parsed = data?.questions;
    if (Array.isArray(parsed) && parsed.length >= 3) {
      return parsed.map((item: any, idx: number) => ({
        id: item.id || idx + 1,
        text: item.text,
        isPositive: item.isPositive !== undefined ? Boolean(item.isPositive) : true,
        options:
          Array.isArray(item.options) && item.options.length === 5
            ? item.options
            : DEFAULT_5_OPTIONS,
      }));
    }
  } catch (err) {
    console.warn('Server AI question request unavailable, using calibrated question pool', err);
  }
  return null;
}

export async function prefetchQuestionsInBackground(): Promise<void> {
  if (isPrefetching || questionStockpile.length >= 3) return;
  isPrefetching = true;
  try {
    const fresh = await generateAiDynamicQuestions();
    if (fresh && fresh.length >= 3) {
      questionStockpile.push(fresh);
    }
  } catch {
    // silent catch for background task
  } finally {
    isPrefetching = false;
  }
}

export function getFallbackTasks(score: number): GeneratedTask[] {
  if (score <= 25) {
    return [
      { title: 'Yakın bir arkadaşına gününün güzel bir anını sesli mesajla anlat.', category: 'Sosyal' },
      { title: 'Çevrende içine kapanık birisine samimi bir hatır sor.', category: 'Sosyal' },
      { title: 'Akşam 45 dakikalık telefonsuz sessiz kitap/dinlenme molası ver.', category: 'Dijital Detoks' },
    ];
  } else if (score <= 50) {
    return [
      { title: 'Eski bir dostuna sadece "Nasılsın, aklıma geldin" mesajı at.', category: 'Sosyal' },
      { title: 'Günün bir hissini tek bir cümleye döküp kendine sakla.', category: 'İlk Adım' },
      { title: 'Yemek yerken telefonu başka bir odaya bırak.', category: 'Dijital Detoks' },
    ];
  } else if (score <= 75) {
    return [
      { title: 'Bugün hissettiğin bir duyguyu 2 cümleyle deftere ya da notlara dök.', category: 'İlk Adım' },
      { title: 'Dışarıda veya apartmanda bir kişiye tebessümle "İyi günler" de.', category: 'İlk Adım' },
      { title: 'Uyumadan önceki son 1 saat ekran ışığından uzak dur.', category: 'Dijital Detoks' },
    ];
  } else {
    return [
      { title: 'En güvendiğin veya en az yargılayıcı bir yakınına kısa bir selam ver.', category: 'İlk Adım' },
      { title: 'Kendine şefkat gösterip 15 dakika açık havada derin nefes al.', category: 'Aktivite' },
      { title: 'Sosyal medya akışında kaydırma süreni bugün yarıya indir.', category: 'Dijital Detoks' },
    ];
  }
}

export async function fetchDynamicQuestions(): Promise<DynamicQuestion[]> {
  if (questionStockpile.length > 0) {
    const popped = questionStockpile.shift()!;
    setTimeout(() => {
      prefetchQuestionsInBackground();
    }, 500);
    return popped;
  }

  const liveQuestions = await generateAiDynamicQuestions();
  if (liveQuestions && liveQuestions.length >= 3) {
    setTimeout(() => {
      prefetchQuestionsInBackground();
    }, 500);
    return liveQuestions;
  }

  const poolIndex = Math.floor(Math.random() * FALLBACK_QUESTIONS_POOLS.length);
  return FALLBACK_QUESTIONS_POOLS[poolIndex];
}

export async function evaluateLoneliness(
  responses: QuestionResponse[],
  screenHours: number,
  userNotes: string
): Promise<AiAnalysisResult> {
  const heuristicScore = calculateHeuristicScore(responses, screenHours, userNotes);
  const fallbackLabel = getScoreLevelLabel(heuristicScore);
  const randomQuote = QUOTES_POOL[Math.floor(Math.random() * QUOTES_POOL.length)];
  const fallbackTasks = getFallbackTasks(heuristicScore);

  try {
    const res = await fetchWithTimeout(
      '/api/ai/evaluate',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          responses,
          screenHours,
          userNotes,
          heuristicScore,
          fallbackLabel,
        }),
      },
      6000
    );

    if (res.ok) {
      const data = await res.json();
      const parsed = data?.result;
      if (parsed && typeof parsed.score === 'number' && parsed.summary) {
        const finalScore = Math.min(100, Math.max(0, Math.round(parsed.score)));
        return {
          score: finalScore,
          levelLabel: parsed.levelLabel || getScoreLevelLabel(finalScore),
          summary: parsed.summary,
          motivationQuote: parsed.motivationQuote || randomQuote.quote,
          motivationAuthor: parsed.motivationAuthor || randomQuote.author,
          tasks:
            Array.isArray(parsed.tasks) && parsed.tasks.length >= 1
              ? parsed.tasks
              : fallbackTasks,
          analysisSource: 'gemini',
        };
      }
    }
  } catch (e) {
    console.warn('Server AI evaluation unavailable, using calibrated local calculation', e);
  }

  // Calibrated Local Analysis
  let summary = '';
  if (heuristicScore <= 25) {
    summary = 'Harika bir sosyal bağ gücün var! Çevrendeki insanlarla olan iletişimin sana huzur ve güçlü bir aidiyet kazandırıyor.';
  } else if (heuristicScore <= 50) {
    summary = 'Sosyal hayatında genel olarak dengeli bir dönemdesin. Sevdiklerinle yapacağın küçük ve samimi paylaşımlar sana çok iyi gelecektir.';
  } else if (heuristicScore <= 75) {
    summary = 'Son günlerde biraz içine çekilmiş ve insanlarla arandaki mesafeyi açmış olabilirsin. Küçük adımlarla bağlarını tazeleyebilirsin.';
  } else {
    summary = 'Yoğun bir yalnızlık veya kopukluk hissettiğin bir süreçtesin. Kendine şefkat gösterip güvendiğin bir dostuna ya da bir uzman desteğine ulaşmak iyi bir ilk adım olacaktır.';
  }

  if (userNotes.trim()) {
    summary += ` Eklediğin not ("${userNotes.trim().slice(0, 50)}...") farkındalığının yüksek olduğunu gösteriyor.`;
  }

  return {
    score: heuristicScore,
    levelLabel: fallbackLabel,
    summary,
    motivationQuote: randomQuote.quote,
    motivationAuthor: randomQuote.author,
    tasks: fallbackTasks,
    analysisSource: 'local',
  };
}

const WEEKDAYS_TR = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
];

function getWeekdayForPlanDay(startDateMs: number, dayNumber: number): string {
  const d = new Date(startDateMs);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + (dayNumber - 1));
  return WEEKDAYS_TR[d.getDay()];
}

export async function generateWeeklyPlan(
  score: number,
  userPreferences: string = '',
  startDateMs: number = Date.now()
): Promise<GeneratedWeeklyPlan> {
  const isHigh = score > 50;
  const daySchedule = [1, 2, 3, 4, 5, 6, 7].map((dayNumber) => ({
    dayNumber,
    weekday: getWeekdayForPlanDay(startDateMs, dayNumber),
  }));

  try {
    const res = await fetchWithTimeout(
      '/api/ai/weekly-plan',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          score,
          userPreferences,
          daySchedule,
        }),
      },
      6000
    );

    if (res.ok) {
      const data = await res.json();
      const parsed = data?.plan;
      if (parsed?.mainGoal && Array.isArray(parsed.tasks)) {
        const validTasks = parsed.tasks
          .filter((t: any) => t && t.title && typeof t.dayNumber === 'number' && t.dayNumber >= 1 && t.dayNumber <= 7)
          .map((t: any) => ({
            dayNumber: t.dayNumber,
            dayLabel: `${t.dayNumber}. Gün - ${getWeekdayForPlanDay(startDateMs, t.dayNumber)}`,
            title: String(t.title),
            description: String(t.description || ''),
            category: (['Sosyal', 'Dijital Detoks', 'Aktivite', 'İlk Adım'].includes(t.category)
              ? t.category
              : 'Sosyal') as any,
          }));

        if (validTasks.length > 0) {
          return {
            mainGoal: parsed.mainGoal,
            focusArea: parsed.focusArea || 'Sosyal Bağlar & İletişim',
            tasks: validTasks,
          };
        }
      }
    }
  } catch (e) {
    console.warn('Server AI weekly plan unavailable, using calibrated template', e);
  }

  const pref = userPreferences.toLocaleLowerCase('tr-TR').trim();
  const hasCustomPref = pref.length > 0;

  let mainGoal = isHigh
    ? 'Bu hafta kendini zorlamadan, küçük ve samimi mikro temaslarla iç huzurunu güçlendir.'
    : 'Bu hafta sevdiklerinle daha derin, samimi ve kaliteli paylaşımlar inşa et.';
  let focusArea = isHigh ? 'İçten Adımlar & Dijital Denge' : 'Sosyal Bağlar & Derin Paylaşım';
  let customDay2Task: GeneratedWeeklyPlan['tasks'][number] | null = null;

  if (pref.includes('yüz yüze') || pref.includes('sohbet')) {
    mainGoal = 'Bu hafta seçtiğin "Daha fazla yüz yüze görüşme ve sohbet" hedefine küçük ama gerçek buluşmalarla odaklan.';
    focusArea = 'Yüz Yüze İletişim & Yakınlık';
    customDay2Task = {
      dayNumber: 2,
      dayLabel: `2. Gün - ${getWeekdayForPlanDay(startDateMs, 2)}`,
      title: 'Yakın bir tanıdığınla 15 dakikalık yüz yüze çay/kahve molası ayarla.',
      description: 'Ekran yerine göz teması ve canlı sohbet sosyal doyumu hızla artırır.',
      category: 'Sosyal',
    };
  } else if (pref.includes('ekran') || pref.includes('detoks')) {
    mainGoal = 'Bu hafta akşam saatlerinde ekrandan uzaklaşarak zihnini ve sosyal enerjini dinlendir.';
    focusArea = 'Dijital Farkındalık & Denge';
    customDay2Task = {
      dayNumber: 2,
      dayLabel: `2. Gün - ${getWeekdayForPlanDay(startDateMs, 2)}`,
      title: 'Akşam 21.00 sonrası telefonu odanın dışında şarja bırak.',
      description: 'Uyku öncesi ekran detoksu sabah daha enerjik ve açık hissetmene yardımcı olur.',
      category: 'Dijital Detoks',
    };
  } else if (pref.includes('eski dost') || pref.includes('canlandır')) {
    mainGoal = 'Bu hafta uzun zamandır görüşmediğin tanıdıklarınla sıcak bağları yeniden canlandır.';
    focusArea = 'Bağları Canlandırma';
    customDay2Task = {
      dayNumber: 2,
      dayLabel: `2. Gün - ${getWeekdayForPlanDay(startDateMs, 2)}`,
      title: 'Uzun süredir konuşmadığın bir arkadaşına hal hatır soran kısa bir sesli mesaj bırak.',
      description: 'Beklentisiz küçük bir selam bile eski dostlukları tazeler.',
      category: 'Sosyal',
    };
  } else if (pref.includes('doğa') || pref.includes('yürüyüş')) {
    mainGoal = 'Bu hafta açık hava yürüyüşleriyle hem bedenini hem sosyal farkındalığını tazele.';
    focusArea = 'Doğa & Açık Hava Dengesi';
    customDay2Task = {
      dayNumber: 2,
      dayLabel: `2. Gün - ${getWeekdayForPlanDay(startDateMs, 2)}`,
      title: 'Kulaklıksız ve telefonsuz 20 dakikalık mahalle veya park yürüyüşü yap.',
      description: 'Etrafındaki sesleri ve doğayı fark etmek zihinsel ferahlık sağlar.',
      category: 'Aktivite',
    };
  } else if (hasCustomPref) {
    mainGoal = `Bu hafta hedefin doğrultusunda ilerle: "${userPreferences.trim()}".`;
    focusArea = 'Kişisel Haftalık Hedef';
    customDay2Task = {
      dayNumber: 2,
      dayLabel: `2. Gün - ${getWeekdayForPlanDay(startDateMs, 2)}`,
      title: `Hedefin için ilk somut adımı at: ${userPreferences.trim().slice(0, 55)}`,
      description: 'Seçtiğin haftalık niyeti bugün uygulanabilir 10 dakikalık küçük bir eyleme dönüştür.',
      category: 'İlk Adım',
    };
  }

  const tasks: GeneratedWeeklyPlan['tasks'] = isHigh
    ? [
        {
          dayNumber: 1,
          dayLabel: `1. Gün - ${getWeekdayForPlanDay(startDateMs, 1)}`,
          title: 'Günün hissini tek bir cümleye dök.',
          description: 'Günün sonunda seni en çok düşündüren duyguyu not alarak farkındalık oluştur.',
          category: 'İlk Adım',
        },
        customDay2Task || {
          dayNumber: 2,
          dayLabel: `2. Gün - ${getWeekdayForPlanDay(startDateMs, 2)}`,
          title: 'Eski bir dosta kısa bir selam mesajı at.',
          description: 'Sadece "Nasılsın, aklıma geldin" demek bile aranızdaki bağı canlandırır.',
          category: 'Sosyal',
        },
        {
          dayNumber: 4,
          dayLabel: `4. Gün - ${getWeekdayForPlanDay(startDateMs, 4)}`,
          title: 'Akşam yemeğinde telefonu masadan uzak tut.',
          description: 'Yemek yerken ekran yerine anın tadına ve çevrendekilere odaklan.',
          category: 'Dijital Detoks',
        },
        {
          dayNumber: 6,
          dayLabel: `6. Gün - ${getWeekdayForPlanDay(startDateMs, 6)}`,
          title: 'Açık havada ekransız 20 dakika geçir.',
          description: 'Sakin bir parkta yürüyerek etraftaki sesleri ve ortamı fark et.',
          category: 'Aktivite',
        },
        {
          dayNumber: 6,
          dayLabel: `6. Gün - ${getWeekdayForPlanDay(startDateMs, 6)}`,
          title: 'Sevdiğin sıcak bir içeceği keyifle yudumla.',
          description: 'Kendini ödüllendir ve sakinliğin tadını çıkar.',
          category: 'İlk Adım',
        },
        {
          dayNumber: 7,
          dayLabel: `7. Gün - ${getWeekdayForPlanDay(startDateMs, 7)}`,
          title: 'Haftalık değerlendirmeni tamamla.',
          description: 'Bu hafta sana nelerin iyi geldiğini 5 adımlı rehberle gözden geçir.',
          category: 'İlk Adım',
        },
      ]
    : [
        {
          dayNumber: 1,
          dayLabel: `1. Gün - ${getWeekdayForPlanDay(startDateMs, 1)}`,
          title: 'Günün hissini tek bir cümleye dök.',
          description: 'Günün sonunda seni en çok düşündüren duyguyu not alarak farkındalık oluştur.',
          category: 'İlk Adım',
        },
        customDay2Task || {
          dayNumber: 2,
          dayLabel: `2. Gün - ${getWeekdayForPlanDay(startDateMs, 2)}`,
          title: 'Bir iş arkadaşına veya tanıdığına içten teşekkür et.',
          description: 'Samimi bir teşekkür hem karşındakini hem seni neşelendirir.',
          category: 'Sosyal',
        },
        {
          dayNumber: 2,
          dayLabel: `2. Gün - ${getWeekdayForPlanDay(startDateMs, 2)}`,
          title: 'Günün ortasında 5 dakika derin nefes molası ver.',
          description: 'Zihinsel karmaşayı azaltmak için dur ve nefesine odaklan.',
          category: 'Aktivite',
        },
        {
          dayNumber: 3,
          dayLabel: `3. Gün - ${getWeekdayForPlanDay(startDateMs, 3)}`,
          title: 'Akşam yemeğinde telefonu masadan uzak tut.',
          description: 'Yemek yerken ekran yerine anın tadına ve çevrendekilere odaklan.',
          category: 'Dijital Detoks',
        },
        {
          dayNumber: 5,
          dayLabel: `5. Gün - ${getWeekdayForPlanDay(startDateMs, 5)}`,
          title: 'İlgi duyduğun bir şarkı veya yazıyı bir yakınına öner.',
          description: 'Ortak zevkler üzerinden sıcak bir sohbet başlat.',
          category: 'Sosyal',
        },
        {
          dayNumber: 6,
          dayLabel: `6. Gün - ${getWeekdayForPlanDay(startDateMs, 6)}`,
          title: 'Açık havada ekransız 30 dakika yürüyüş yap.',
          description: 'Doğayı ve etraftaki insanları gözlemle.',
          category: 'Aktivite',
        },
        {
          dayNumber: 6,
          dayLabel: `6. Gün - ${getWeekdayForPlanDay(startDateMs, 6)}`,
          title: 'Eski bir arkadaşını ara veya sesli mesaj gönder.',
          description: 'Yazı yerine ses tonunun sıcaklığını paylaş.',
          category: 'Sosyal',
        },
        {
          dayNumber: 7,
          dayLabel: `7. Gün - ${getWeekdayForPlanDay(startDateMs, 7)}`,
          title: 'Haftalık değerlendirmeni tamamla.',
          description: 'Bu hafta nelerin sana iyi geldiğini 5 adımlı rehberle incele.',
          category: 'İlk Adım',
        },
      ];

  return { mainGoal, focusArea, tasks };
}

export async function evaluateWeeklyReview(
  emotionalRating: number,
  helpfulTasks: string[],
  challenges: string[],
  reasons: string[],
  socialChange: string,
  nextGoal: string
): Promise<GeneratedReviewSummary> {
  try {
    const res = await fetchWithTimeout(
      '/api/ai/weekly-review',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emotionalRating,
          helpfulTasks,
          challenges,
          reasons,
          socialChange,
          nextGoal,
        }),
      },
      6000
    );

    if (res.ok) {
      const data = await res.json();
      const parsed = data?.review;
      if (parsed?.summary && parsed?.adviceForNextWeek) {
        return {
          summary: parsed.summary,
          adviceForNextWeek: parsed.adviceForNextWeek,
          encouragement: parsed.encouragement || 'İnsan, insanın sığınağıdır; küçük adımlar büyük yakınlıklar doğurur.',
        };
      }
    }
  } catch (e) {
    console.warn('Server AI weekly review unavailable, using calibrated local summary', e);
  }

  const helpfulPart = helpfulTasks.length > 0 ? `Özellikle ${helpfulTasks.slice(0, 2).join(' ve ')} adımlarının sana iyi geldiği görülüyor.` : '';
  const summary = `Bu hafta kendine zaman ayırıp sosyal denge adımları atman çok değerliydi. ${helpfulPart} Zorlandığın noktalar bile ihtiyaçlarını keşfetmen için güçlü bir pusuladır.`;
  const adviceForNextWeek = `Gelecek hafta seçtiğin "${nextGoal || 'Dengeli paylaşımlar'}" hedefine odaklanırken acele etmeden, kendi temponda adımlar atmayı sürdür.`;
  const encouragement = 'İnsan, insanın sığınağıdır; küçük adımlar büyük yakınlıklar doğurur.';

  return {
    summary,
    adviceForNextWeek,
    encouragement,
  };
}
