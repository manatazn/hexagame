if (window.Telegram && window.Telegram.WebApp) {
    window.Telegram.WebApp.ready();
    window.Telegram.WebApp.expand();
    try {
        if (window.Telegram.WebApp.requestFullscreen) {
            window.Telegram.WebApp.requestFullscreen();
        }
        window.Telegram.WebApp.setHeaderColor('#080F1D');
        window.Telegram.WebApp.setBackgroundColor('#080F1D');
    } catch(e) {}
}

const APP_VERSION = 'v9_hexa_forge'; 
if (localStorage.getItem('app_version') !== APP_VERSION) {
    localStorage.clear();
    localStorage.setItem('app_version', APP_VERSION);
}

function safeGet(k,d=0){try{return JSON.parse(localStorage.getItem(k))??d;}catch{return d;}}
function safeSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}

let tgUser = null;
let userRefId = null;

if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user) {
    tgUser = window.Telegram.WebApp.initDataUnsafe.user;
    userRefId = tgUser.id.toString();
} else {
    userRefId = localStorage.getItem('guest_ref_id');
    if (!userRefId) {
        userRefId = Math.floor(1000000000 + Math.random() * 9000000000).toString();
        localStorage.setItem('guest_ref_id', userRefId);
    }
}

const UNIQUE_PAY_ID_KEY = `pay_uid_${userRefId}`;
let payUid = localStorage.getItem(UNIQUE_PAY_ID_KEY);
if (!payUid) {
    payUid = 'UID-' + Math.floor(1000 + Math.random() * 9000); 
    localStorage.setItem(UNIQUE_PAY_ID_KEY, payUid);
}

const LANG_KEY = 'lang_' + userRefId;

let usePerformanceTime = false;
let baseServerTime = 0;
let basePerformanceTime = 0;

async function syncServerTime() {
    try {
        const res = await fetch('https://worldtimeapi.org/api/timezone/Europe/Moscow', { cache: 'no-store' });
        if (res.ok) {
            const data = await res.json();
            baseServerTime = new Date(data.datetime).getTime();
            basePerformanceTime = performance.now();
            usePerformanceTime = true;
            return;
        }
    } catch(e) {}
    
    try {
        const res2 = await fetch('https://timeapi.io/api/Time/current/zone?timeZone=Europe/Moscow', { cache: 'no-store' });
        if (res2.ok) {
            const data2 = await res2.json();
            baseServerTime = new Date(data2.dateTime).getTime();
            basePerformanceTime = performance.now();
            usePerformanceTime = true;
            return;
        }
    } catch(e2) {}
}

function getTrueTime() {
    if (usePerformanceTime) {
        return baseServerTime + (performance.now() - basePerformanceTime);
    }
    return Date.now(); 
}

lucide.createIcons();

const manifestUrl = new URL('tonconnect-manifest.json', window.location.href).href;
const tonConnectUI = new TON_CONNECT_UI.TonConnectUI({
    manifestUrl: manifestUrl,
    buttonRootId: 'ton-connect-btn'
});

tonConnectUI.onStatusChange(wallet => {
    const detailsInput = document.getElementById('details');
    if (wallet && wallet.account && wallet.account.address) {
        detailsInput.value = wallet.account.address;
    } else {
        detailsInput.value = ''; 
    }
});

let adManager = null;
if (window.Adsgram) { adManager = window.Adsgram.init({ blockId: "int-29460" }); }

function safeRemove(k){try{localStorage.removeItem(k);}catch(e){}}

const USERNAME_KEY = `user_profile_name_${userRefId}`;
const PROFILE_PIC_KEY = `user_profile_pic_${userRefId}`;

if (tgUser) {
    let fullName = tgUser.first_name;
    if (tgUser.last_name) { fullName += " " + tgUser.last_name; }
    localStorage.setItem(USERNAME_KEY, fullName);
    if (tgUser.photo_url) { localStorage.setItem(PROFILE_PIC_KEY, tgUser.photo_url); }
}
const userRefLink = `https://t.me/hexa_forgebot?startapp=${userRefId}`;
const MAIN_WALLET_ADDRESS = "UQDXI725B04mSj15kHjQ8w35gK0JNRwsjgYFAG1BIASw1dLx";

const MAX_ADS_PER_DAY = 50;
const AD_REWARD = 0.0010; 
const TASK_REWARD = 0.05;
const FEE_PERCENT = 0.05;

const BAL_KEY = `bal_ton_${userRefId}`;
const COUNT_KEY = `cnt_ton_${userRefId}`;
const TOTAL_ADS_KEY = `total_ads_ton_${userRefId}`;
const HAS_DEPOSITED_KEY = `has_dep_ton_${userRefId}`;
const JOIN_COMMUNITY_KEY = `joined_ton_community_${userRefId}`;
const REWARD_MSG_KEY = `rewardMsgExpire_ton_${userRefId}`;
const HISTORY_KEY = `withdraw_history_ton_${userRefId}`;
const MAX_MIN_WITHDRAW_KEY = `max_min_withdraw_ton_${userRefId}`;

let maxMinWithdraw = parseFloat(safeGet(MAX_MIN_WITHDRAW_KEY, 3)); 
const GPU_LEVEL_KEY = `gpu_level_${userRefId}`;
const GPU_EXPIRY_KEY = `gpu_expiry_${userRefId}`;

let bal = parseFloat(safeGet(BAL_KEY, 0.000)); 
let cnt = parseInt(safeGet(COUNT_KEY, 0));
let totalAdsWatched = parseInt(safeGet(TOTAL_ADS_KEY, 0));
let hasDeposited = safeGet(HAS_DEPOSITED_KEY, false);

let currentGpuLevel = safeGet(GPU_LEVEL_KEY, 0);
let gpuExpiry = safeGet(GPU_EXPIRY_KEY, 0);

let withdrawHistory = safeGet(HISTORY_KEY, []);

let currentLang = localStorage.getItem(LANG_KEY);
if (!currentLang || !['en', 'tr', 'ru'].includes(currentLang)) {
    currentLang = 'en'; 
    localStorage.setItem(LANG_KEY, currentLang);
}
document.getElementById('langSelect').value = currentLang;

const TRANSLATIONS = {
    'en': {
        yourBalance: 'Your Balance', miningTitle: 'Hexa Mining', dailyProfit: 'Daily Profit', cycleReward: 'Per 8 Hours', startMining: 'Start Mining', miningInProgress: 'Mining...', claimMining: 'Claim TON', boostMining: 'Boost',
        dailyAdsHeader: 'Daily Ads', watched: 'Watched', maximum: 'Max', maxCount: '50', progressText: 'Progress:', watchAd: 'Watch Ad', watching: '⏳ Watching...', adLimitReached: '📣 Daily limit reached!', rewardAddedConfirmed: (r) => `✅ ${r} added!`, wait: '⏳ Wait {s}s', joinCommunityTitle: 'Join Community', joinCommunityDesc: 'Join our official community channel and earn!', joinBtnText: 'Join Channel', completed: 'Completed',
        depositTitleTab: 'Deposit', withdrawTitleTab: 'Withdrawal', depositInfo: 'Add TON directly from your connected wallet.', depositActionBtn: 'Deposit TON', placeholderDepositAmount: 'Amount (Min 0.1 TON)', minDepositText: 'Minimum deposit is 0.1 TON', depositSuccess: '✅ Deposit transaction sent! Balance updated.', connectWalletFirst: 'Please connect wallet first.', txFailed: 'Transaction failed or cancelled.',
        withdrawTitle: 'Withdrawal', selectMethod: 'Select withdrawal method', minTonLabel: 'Min: {min} TON', back: 'Back', withdrawTonTitle: 'Withdraw TON', withdraw: 'Withdraw', feeText: 'Network Fee (5%):', receiveText: 'You will receive:', methodError: 'Select a method', detailsError: 'Enter valid TON address', amountError: 'Enter correct amount', minAmount: 'Minimum withdrawal is {min} TON', balanceError: 'Insufficient balance', withdrawSuccess: '✅ Withdrawal requested! It will be processed soon.', withdrawDepositCondition: 'You must watch 1000 ads to withdraw after a deposit! (Watched: {count}/1000)',
        home: 'Home', tasks: 'Tasks', wallet: 'Wallet', profile: 'Profile', placeholderDetails_ton: 'Your TON Wallet Address', placeholderAmount: 'Amount (Min {min} TON)', taskSuccess: (r) => `✅ Task Completed! ${r} added.`, guestUser: 'User', language: 'Language', withdrawHistory: 'Transaction History', pending: 'Pending', emptyHistory: 'History is empty', shareBtn: 'Invite Friends', shareTitle: 'Invite Friends', shareTelegram: 'Share on Telegram', shareWhatsapp: 'Share on WhatsApp', copyLink: 'Copy Link', linkCopied: '✅ Link copied!', close: 'Close',
        shareMsg: "🚀 Start Mining with Hexa Forge Simple, Fast & Rewarding!\n\n⛏️ Mine TON coins anytime, anywhere with an easy and smooth experience.\n📺 Watch ads, complete simple tasks, and grow your balance daily.\n\n💎 Real rewards system\n🎯 Daily earning opportunities\n⚡ Fast, beginner-friendly mining process\n🔥 Boost your earnings step by step\n\nWhether you're new to mining or already experienced, Hexa Forge makes earning easier than ever.\n\n👇 Join now and start mining today!\n\n🔗 {LINK}", depositText: 'Deposit',
        market: 'Market', gpuReward1: 'Daily 1 TON', gpuDays1: 'Active for 21 Days', gpuReward2: 'Daily 2.5 TON', gpuDays2: 'Active for 23 Days', gpuReward3: 'Daily 5 TON', gpuDays3: 'Active for 25 Days', gpuReward4: 'Daily 12 TON', gpuDays4: 'Active for 30 Days', gpuBenefit: 'Boosted Mining Speed', buyGpuBtn: 'Buy Miner', activeGpu: 'Active', gpuActiveError: 'You already have an active GPU level!', gpuUpgradeError: 'You can only upgrade to a higher level Miner!', gpuGift1: '+3 TON Gift', gpuGift2: '+7 TON Gift', gpuGift3: '+10 TON Gift', gpuGift4: '+20 TON Gift', gpuSuccess: (b) => `✅ Miner purchased! Your mining is boosted and +${b} TON gift added.`
    },
    'tr': {
        yourBalance: 'Bakiyeniz', miningTitle: 'Hexa Kazım', dailyProfit: 'Günlük', cycleReward: 'Her 8 Saatte', startMining: 'Kazıma Başla', miningInProgress: 'Kazılıyor...', claimMining: 'TON Topla', boostMining: 'Hızlandır',
        dailyAdsHeader: 'Günlük Reklamlar', watched: 'İzlenen', maximum: 'Maks', maxCount: '50', progressText: 'İlerleme:', watchAd: 'Reklam İzle', watching: '⏳ İzleniyor...', adLimitReached: '📣 Günlük sınıra ulaştınız!', rewardAddedConfirmed: (r) => `✅ ${r} eklendi!`, wait: '⏳ {s}sn bekleyin', joinCommunityTitle: 'Topluluğa Katıl', joinCommunityDesc: 'Resmi topluluk kanalımıza katılın ve kazanın!', joinBtnText: 'Kanala Katıl', completed: 'Tamamlandı',
        depositTitleTab: 'Yatırım', withdrawTitleTab: 'Çekim', depositInfo: 'Bağlı cüzdanınızdan doğrudan TON ekleyin.', depositActionBtn: 'TON Yatır', placeholderDepositAmount: 'Miktar (Min 0.1 TON)', minDepositText: 'Minimum yatırım 0.1 TON', depositSuccess: '✅ Yatırım gönderildi! Bakiye güncellendi.', connectWalletFirst: 'Lütfen önce cüzdanı bağlayın.', txFailed: 'İşlem başarısız veya iptal edildi.',
        withdrawTitle: 'Para Çekme', selectMethod: 'Çekim yöntemi seçin', minTonLabel: 'Min: {min} TON', back: 'Geri', withdrawTonTitle: 'TON Çek', withdraw: 'Çekim Yap', feeText: 'Ağ Ücreti (5%):', receiveText: 'Alacağınız:', methodError: 'Yöntem seçin', detailsError: 'Geçerli TON adresi girin', amountError: 'Miktarı doğru girin', minAmount: 'Minimum çekim {min} TON', balanceError: 'Yetersiz bakiye', withdrawSuccess: '✅ Çekim talebi alındı! Yakında işlenecektir.', withdrawDepositCondition: 'Yatırım yaptıktan sonra çekim yapmak için 1000 reklam izlemelisiniz! (İzlenen: {count}/1000)',
        home: 'Ana Sayfa', tasks: 'Görevler', wallet: 'Cüzdan', profile: 'Profil', placeholderDetails_ton: 'TON Cüzdan Adresiniz', placeholderAmount: 'Miktar (Min {min} TON)', taskSuccess: (r) => `✅ Görev Tamamlandı! ${r} eklendi.`, guestUser: 'Kullanıcı', language: 'Dil', withdrawHistory: 'İşlem Geçmişi', pending: 'Beklemede', emptyHistory: 'Geçmiş boş', shareBtn: 'Arkadaşlarını Davet Et', shareTitle: 'Arkadaşlarını Davet Et', shareTelegram: 'Telegram ile paylaş', shareWhatsapp: 'WhatsApp ile paylaş', copyLink: 'Bağlantıyı Kopyala', linkCopied: '✅ Bağlantı kopyalandı!', close: 'Kapat',
        shareMsg: "🚀 Hexa Forge ile Kazıma Başla Basit, Hızlı ve Kazançlı!\n\n⛏️ İstediğin zaman, istediğin yerde kolayca TON coin kaz.\n📺 Reklam izle, basit görevleri yap ve bakiyeni her gün büyüt.\n\n💎 Gerçek ödül sistemi\n🎯 Günlük kazanç fırsatları\n⚡ Hızlı, yeni başlayanlar için kolay kazım süreci\n🔥 Kazancını adım adım artır\n\nİster yeni başla, ister deneyimli ol, Hexa Forge ile kazanmak çok kolay.\n\n👇 Hemen katıl ve kazıma başla!\n\n🔗 {LINK}", depositText: 'Yatırım',
        market: 'Market', gpuReward1: 'Günlük 1 TON', gpuDays1: '21 Gün Aktif', gpuReward2: 'Günlük 2.5 TON', gpuDays2: '23 Gün Aktif', gpuReward3: 'Günlük 5 TON', gpuDays3: '25 Gün Aktif', gpuReward4: 'Günlük 12 TON', gpuDays4: '30 Gün Aktif', gpuBenefit: 'Artırılmış Kazım Hızı', buyGpuBtn: 'Miner Al', activeGpu: 'Aktif', gpuActiveError: 'Zaten aktif bir Miner seviyeniz var!', gpuUpgradeError: 'Sadece daha yüksek bir seviye Miner alabilirsiniz!', gpuGift1: '+3 TON Hediye', gpuGift2: '+7 TON Hediye', gpuGift3: '+10 TON Hediye', gpuGift4: '+20 TON Hediye', gpuSuccess: (b) => `✅ Miner başarıyla alındı! Kazım hızınız artırıldı ve +${b} TON hediye eklendi.`
    },
    'ru': { 
        yourBalance: 'Ваш Баланс', miningTitle: 'Hexa Майнинг', dailyProfit: 'В день', cycleReward: 'За 8 часов', startMining: 'Начать майнинг', miningInProgress: 'Майнинг...', claimMining: 'Собрать TON', boostMining: 'Ускорить',
        dailyAdsHeader: 'Ежедневная Реклама', watched: 'Просмотрено', maximum: 'Макс', maxCount: '50', progressText: 'Прогресс:', watchAd: 'Смотреть Рекламу', watching: '⏳ Просмотр...', adLimitReached: '📣 Достигнут лимит!', rewardAddedConfirmed: (r) => `✅ ${r} добавлено!`, wait: '⏳ Ожидайте {s}с', joinCommunityTitle: 'Присоединиться к сообществу', joinCommunityDesc: 'Вступайте в наше официальное сообщество и зарабатывайте!', joinBtnText: 'Подписаться', completed: 'Выполнено',
        depositTitleTab: 'Депозит', withdrawTitleTab: 'Вывод', depositInfo: 'Пополняйте баланс напрямую с подключенного кошелька.', depositActionBtn: 'Пополнить TON', placeholderDepositAmount: 'Сумма (Мин 0.1 TON)', minDepositText: 'Минимальный депозит 0.1 TON', depositSuccess: '✅ Транзакция отправлена! Баланс обновлен.', connectWalletFirst: 'Пожалуйста, подключите кошелек.', txFailed: 'Транзакция не удалась или отменена.',
        withdrawTitle: 'Вывод Средств', selectMethod: 'Выберите способ вывода', minTonLabel: 'Мин: {min} TON', back: 'Назад', withdrawTonTitle: 'Вывести TON', withdraw: 'Вывести', feeText: 'Комиссия сети (5%):', receiveText: 'Вы получите:', methodError: 'Выберите способ', detailsError: 'Введите верный TON адрес', amountError: 'Введите правильную сумму', minAmount: 'Минимальный вывод {min} TON', balanceError: 'Недостаточно средств', withdrawSuccess: '✅ Заявка отправлена! Будет обработана скоро.', withdrawDepositCondition: 'Для вывода после депозита нужно посмотреть 1000 реклам! (Просмотрено: {count}/1000)',
        home: 'Главная', tasks: 'Задания', wallet: 'Кошелек', profile: 'Профиль', placeholderDetails_ton: 'Ваш TON Адрес', placeholderAmount: 'Сумма (Мин {min} TON)', taskSuccess: (r) => `✅ Задание выполнено! ${r} добавлено.`, guestUser: 'Пользователь', language: 'Язык', withdrawHistory: 'История транзакций', pending: 'В ожидании', emptyHistory: 'История пуста', shareBtn: 'Пригласить Друзей', shareTitle: 'Пригласить Друзей', shareTelegram: 'Поделиться в Telegram', shareWhatsapp: 'Поделиться в WhatsApp', copyLink: 'Скопировать ссылку', linkCopied: '✅ Ссылка скопирована!', close: 'Закрыть',
        shareMsg: "🚀 Начни майнить с Hexa Forge Просто, Быстро и Выгодно!\n\n⛏️ Добывай TON coin в любое время и в любом месте легко и просто.\n📺 Смотри рекламу, выполняй простые задания и увеличивай свой баланс каждый день.\n\n💎 Реальная система наград\n🎯 Ежедневные возможности заработка\n⚡ Быстрый, удобный для новичков процесс майнинга\n🔥 Увеличивай свой заработок шаг за шагом\n\nНовичок вы или опытный пользователь, зарабатывать с Hexa Forge проще простого.\n\n👇 Присоединяйся и начни майнинг уже сегодня!\n\n🔗 {LINK}", depositText: 'Депозит',
        market: 'Маркет', gpuReward1: 'В день 1 TON', gpuDays1: 'Активен 21 день', gpuReward2: 'В день 2.5 TON', gpuDays2: 'Активен 23 дня', gpuReward3: 'В день 5 TON', gpuDays3: 'Активен 25 дней', gpuReward4: 'В день 12 TON', gpuDays4: 'Активен 30 дней', gpuBenefit: 'Ускоренный майнинг', buyGpuBtn: 'Купить Miner', activeGpu: 'Активен', gpuActiveError: 'У вас уже есть активный Miner!', gpuUpgradeError: 'Вы можете купить только Miner более высокого уровня!', gpuGift1: '+3 TON Подарок', gpuGift2: '+7 TON Подарок', gpuGift3: '+10 TON Подарок', gpuGift4: '+20 TON Подарок', gpuSuccess: (b) => `✅ Miner успешно куплен! Ваш майнинг ускорен и добавлено +${b} TON в подарок.`
    }
};

let alertTimeouts = {};
function showAlertAutoHiding(element, message, type) {
    element.textContent = message;
    element.className = 'alert ' + type;
    element.style.display = 'block';
    
    if (alertTimeouts[element.id]) { clearTimeout(alertTimeouts[element.id]); }
    
    alertTimeouts[element.id] = setTimeout(() => {
        element.style.display = 'none';
        delete alertTimeouts[element.id];
    }, 4000); 
}

let isAdRunning = false; 
let isCheckingTime = false;

async function checkDailyReset() {
    if (isCheckingTime) return;
    isCheckingTime = true;
    
    const trueDateStr = new Date(getTrueTime()).toISOString().split('T')[0];

    const savedDate = safeGet('moscow_reset_date_' + userRefId, null);
    if (savedDate !== trueDateStr) {
        cnt = 0; 
        safeSet('moscow_reset_date_' + userRefId, trueDateStr);
        safeSet(COUNT_KEY, cnt);
    }

    isCheckingTime = false;
    updateUI();
}

function getMinWithdrawal() {
    return maxMinWithdraw;
}

const MINING_START_KEY = `mining_start_${userRefId}`;
const MINING_END_KEY = `mining_end_${userRefId}`;
const CYCLE_MS = 8 * 60 * 60 * 1000; 
let miningInterval;

function getDailyMiningReward() {
    if (getTrueTime() < gpuExpiry) {
        if (currentGpuLevel === 1) return 1.0;
        if (currentGpuLevel === 2) return 2.5;
        if (currentGpuLevel === 3) return 5.0;
        if (currentGpuLevel === 4) return 12.0;
    } else {
        if (currentGpuLevel !== 0) {
            currentGpuLevel = 0; gpuExpiry = 0;
            safeSet(GPU_LEVEL_KEY, 0); safeSet(GPU_EXPIRY_KEY, 0);
            updateGpuUI();
        }
    }
    return 0.03;
}

function getMiningReward() { return getDailyMiningReward() / 3; }

function updateMiningUI() {
    const now = getTrueTime();
    const start = safeGet(MINING_START_KEY, 0);
    const end = safeGet(MINING_END_KEY, 0);
    const t = TRANSLATIONS[currentLang];
    
    const btnText = document.getElementById('miningBtnText');
    const timerEl = document.getElementById('miningTimer');
    const ring = document.getElementById('miningRing');
    const miningBtn = document.getElementById('miningBtn');
    const amountTextEl = document.getElementById('miningAmountText');

    const totalReward = getMiningReward();
    document.getElementById('dailyMiningProfit').textContent = getDailyMiningReward().toFixed(3) + ' TON';
    document.getElementById('cycleMiningReward').textContent = totalReward.toFixed(3) + ' TON';

    if (start > 0 && end > 0) {
        if (now >= end) {
            timerEl.textContent = "00:00:00";
            btnText.textContent = t.claimMining;
            ring.style.strokeDashoffset = 0; 
            miningBtn.className = 'ad-btn';
            miningBtn.style.background = 'linear-gradient(135deg, #10B981, #047857)'; 
            amountTextEl.textContent = '+' + totalReward.toFixed(6) + ' TON'; 
        } else {
            const remaining = end - now;
            const elapsed = now - start;
            const total = end - start;

            const h = Math.floor(remaining / 3600000);
            const m = Math.floor((remaining % 3600000) / 60000);
            const s = Math.floor((remaining % 60000) / 1000);
            timerEl.textContent = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;

            const percent = Math.min(1, elapsed / total);
            ring.style.strokeDashoffset = 502 - (502 * percent);

            const currentEarned = totalReward * percent;
            amountTextEl.textContent = '+' + currentEarned.toFixed(6) + ' TON';

            btnText.textContent = t.miningInProgress;
            miningBtn.className = 'ad-btn waiting';
            miningBtn.style.background = '';
        }
    } else {
        timerEl.textContent = "08:00:00";
        btnText.textContent = t.startMining;
        ring.style.strokeDashoffset = 502;
        miningBtn.className = 'ad-btn';
        miningBtn.style.background = '';
        amountTextEl.textContent = '+' + totalReward.toFixed(3) + ' TON';
    }
}

function handleMiningAction() {
    const now = getTrueTime();
    const start = safeGet(MINING_START_KEY, 0);
    const end = safeGet(MINING_END_KEY, 0);
    const t = TRANSLATIONS[currentLang];

    if (start > 0 && end > 0) {
        if (now >= end) {
            const reward = getMiningReward();
            bal += reward;
            safeSet(BAL_KEY, bal);
            safeSet(MINING_START_KEY, 0);
            safeSet(MINING_END_KEY, 0);
            showTaskNotification(t.rewardAddedConfirmed(`<b>${reward.toFixed(3)} TON</b>`));
            updateUI();
            updateMiningUI();
        }
    } else {
        safeSet(MINING_START_KEY, now);
        safeSet(MINING_END_KEY, now + CYCLE_MS);
        updateMiningUI();
    }
}

function updateDynamicTexts() {
    const t = TRANSLATIONS[currentLang];
    const currentMinWithdraw = getMinWithdrawal();
    document.querySelectorAll('.min-withdraw-label').forEach(el => {
        el.innerHTML = t.minTonLabel.replace('{min}', currentMinWithdraw);
    });
    const amountInput = document.getElementById('amount');
    if(amountInput) { amountInput.placeholder = t.placeholderAmount.replace('{min}', currentMinWithdraw); }
}

function updateGpuUI() {
    const t = TRANSLATIONS[currentLang];
    const isActive = getTrueTime() < gpuExpiry;
    
    [1, 2, 3, 4].forEach((level) => {
        const btn = document.getElementById(`gpu${level}Btn`);
        if (!btn) return;
        if (isActive && currentGpuLevel === level) {
            btn.className = 'vip-btn active-vip';
            btn.innerHTML = `<i data-lucide="check-circle"></i> ${t.activeGpu}`;
            btn.disabled = true;
        } else {
            btn.className = 'vip-btn';
            btn.innerHTML = `<i data-lucide="shopping-cart"></i> ${t.buyGpuBtn}`;
            btn.disabled = false;
        }
    });
    lucide.createIcons();
    updateDynamicTexts();
    updateMiningUI();
}

function loadProfilePic() {
    const pic = localStorage.getItem(PROFILE_PIC_KEY);
    const avatar = document.querySelector('.profile-avatar');
    const img = document.getElementById('profileImage');
    if (pic) { img.src = pic; avatar.classList.add('has-image'); } 
    else { avatar.classList.remove('has-image'); }
}

function loadProfile() {
    const savedName = localStorage.getItem(USERNAME_KEY);
    const displayEl = document.getElementById('displayUsername');
    if (savedName) { displayEl.textContent = savedName; displayEl.removeAttribute('data-translate-key'); } 
    else { displayEl.setAttribute('data-translate-key', 'guestUser'); applyTranslationToElement(displayEl, 'guestUser', currentLang); }
    document.getElementById('displayUserId').textContent = userRefId;
    loadProfilePic();
}

function openShareModal() { const overlay = document.getElementById('shareModalOverlay'); overlay.style.display = 'flex'; setTimeout(() => overlay.classList.add('show'), 10); }
function closeShareModal() { const overlay = document.getElementById('shareModalOverlay'); overlay.classList.remove('show'); setTimeout(() => overlay.style.display = 'none', 300); }
function shareOnTelegramAction() { window.open(`https://t.me/share/url?url=&text=${encodeURIComponent(TRANSLATIONS[currentLang].shareMsg.replace('{LINK}', userRefLink))}`, '_blank'); closeShareModal(); }
function shareOnWhatsappAction() { window.open(`https://wa.me/?text=${encodeURIComponent(TRANSLATIONS[currentLang].shareMsg.replace('{LINK}', userRefLink))}`, '_blank'); closeShareModal(); }
function copyRefLinkAction() {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(userRefLink).then(() => { showTaskNotification(TRANSLATIONS[currentLang].linkCopied); }).catch(err => fallbackCopyTextToClipboard(userRefLink, TRANSLATIONS[currentLang]));
    } else { fallbackCopyTextToClipboard(userRefLink, TRANSLATIONS[currentLang]); }
    closeShareModal();
}
function fallbackCopyTextToClipboard(text, t) {
    var textArea = document.createElement("textarea"); textArea.value = text;
    textArea.style.top = "0"; textArea.style.left = "0"; textArea.style.position = "fixed"; textArea.style.opacity = "0";
    document.body.appendChild(textArea); textArea.focus(); textArea.select();
    try { var successful = document.execCommand('copy'); if(successful) showTaskNotification(t.linkCopied); } catch (err) {}
    document.body.removeChild(textArea);
}

function formatTon(val) { return parseFloat(val).toFixed(3); }

function updateUI() {
  const formattedBal = formatTon(bal);
  document.getElementById('balance').textContent = formattedBal;
  document.getElementById('balance2').textContent = formattedBal;
  document.getElementById('balance3').textContent = formattedBal;
  document.getElementById('balance4').textContent = formattedBal;
  
  const adsCountEl = document.getElementById('adsCount');
  if(adsCountEl) adsCountEl.textContent=cnt;
  const progressEl = document.getElementById('progress');
  if(progressEl) progressEl.style.width=(cnt/MAX_ADS_PER_DAY*100)+'%';
  
  safeSet(BAL_KEY, bal); safeSet(COUNT_KEY, cnt); 
  
  updateTaskButtons(); updateDynamicTexts(); updateGpuUI(); updateMiningUI();
}

function renderHistory() {
    const list = document.getElementById('historyList');
    const t = TRANSLATIONS[currentLang];
    list.innerHTML = '';
    
    if (withdrawHistory.length === 0) {
        list.innerHTML = `<div class="history-empty">${t.emptyHistory}</div>`;
        return;
    }
    
    const reversed = [...withdrawHistory].reverse();
    reversed.forEach(item => {
        const div = document.createElement('div');
        div.className = 'history-item';
        const d = new Date(item.date);
        const dateStr = d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        let statusText = '';
        let statusClass = 'history-status';
        let methodIcon = '<img src="https://i.postimg.cc/CM6QcxtM/IMG-20260413-182028-903.jpg" alt="TON" draggable="false">';
        let amountText = '';

        if(item.method === 'deposit' || item.method === 'gpu') {
            statusText = t.completed || 'Completed';
            statusClass += ' completed';
            let iName = item.method === 'gpu' ? 'shopping-cart' : 'arrow-down-circle';
            let txt = item.method === 'gpu' ? 'Hexa Miner' : (t.depositText || 'Deposit');
            methodIcon = `<i data-lucide="${iName}"></i> ` + txt;
            amountText = item.method === 'deposit' ? `+${formatTon(item.amount)} TON` : `-${formatTon(item.amount)} TON`;
        } else {
            statusText = t[item.status] || item.status;
            methodIcon = `${methodIcon} TON Coin`;
            amountText = `-${formatTon(item.amount)} TON`;
        }

        div.innerHTML = `
            <div class="history-info">
                <div class="history-method">${methodIcon}</div>
                <div class="history-date">${dateStr}</div>
            </div>
            <div class="history-status-wrap">
                <div class="history-amount">${amountText}</div>
                <div class="history-status ${item.method==='deposit' || item.method==='gpu' ? 'completed' : ''}">${statusText}</div>
            </div>
        `;
        list.appendChild(div);
    });
    lucide.createIcons();
}

function updateTaskButtons() {
    const t = TRANSLATIONS[currentLang];
    const joinBtn = document.getElementById('joinBtn');
    if (joinBtn) {
        if (localStorage.getItem(JOIN_COMMUNITY_KEY)){ joinBtn.className = 'task-btn completed'; joinBtn.innerHTML = `<i data-lucide="check-circle" style="width:20px;height:20px;"></i> ${t.completed}`; joinBtn.disabled = true; } 
        else { if (!joinBtn.classList.contains('waiting')) { joinBtn.className = 'task-btn action'; joinBtn.disabled = false; joinBtn.innerHTML = `<i data-lucide="send" style="width:20px;height:20px;"></i> ${t.joinBtnText}`; } }
    }
    lucide.createIcons(); 
}

function applyTranslationToElement(el, key, lang) {
    const t = TRANSLATIONS[lang];
    if (!t) return;
    if (typeof t[key] === 'function') {} 
    else if (t[key]) {
         if(el.tagName === 'INPUT') el.placeholder = t[key];
         else el.innerHTML = t[key];
    }
}

function applyTranslations(lang) {
    const t = TRANSLATIONS[lang];
    if (!t) return;
    document.querySelectorAll('[data-translate-key]').forEach(el => {
        applyTranslationToElement(el, el.getAttribute('data-translate-key'), lang);
    });
    updateTaskButtons(); loadProfile(); renderHistory(); updateDynamicTexts(); updateGpuUI();
    const adBtnWatchSpan = document.querySelector('.ad-btn-content span[data-translate-key="watchAd"]');
    if(adBtnWatchSpan) { if (adBtn.classList.contains('waiting')) { adBtnWatchSpan.textContent = t.watching; } else { adBtnWatchSpan.textContent = t.watchAd; } }
}

function setLang(lang) { currentLang = lang; localStorage.setItem(LANG_KEY, lang); applyTranslations(lang); calculateFee(); }

const adBtn = document.getElementById('adBtn');
const msg = document.getElementById('msg');

function restoreAdBtnState() {
    const t = TRANSLATIONS[currentLang];
    const textSpan = adBtn.querySelector('.ad-btn-content span[data-translate-key="watchAd"]');
    if (isAdRunning) { adBtn.classList.add('waiting'); adBtn.disabled = true; if(textSpan) textSpan.textContent = t.watching; return; }
    if (cnt >= MAX_ADS_PER_DAY) { adBtn.classList.remove('waiting'); adBtn.disabled = true; if(textSpan) textSpan.textContent = t.watchAd; msg.textContent = t.adLimitReached; return; }
    adBtn.classList.remove('waiting'); adBtn.disabled = false; if(textSpan) textSpan.textContent = t.watchAd; msg.textContent = '';
}

if(adBtn) {
    adBtn.onclick = () => {
        const t = TRANSLATIONS[currentLang];
        
        if (cnt >= MAX_ADS_PER_DAY) { msg.textContent = t.adLimitReached; return; }
        if (isAdRunning || adBtn.classList.contains('waiting')) return;
        
        isAdRunning = true; 
        adBtn.disabled = true; 
        adBtn.classList.add('waiting');
        const textSpan = adBtn.querySelector('.ad-btn-content span[data-translate-key="watchAd"]');
        if(textSpan) textSpan.textContent = t.watching; 
        msg.textContent = '';
        
        checkDailyReset();

        try {
            if (!adManager && window.Adsgram) { adManager = window.Adsgram.init({ blockId: "int-29460" }); }
            if (adManager) { 
                adManager.show().then((result) => { giveAdReward(t); }).catch((error) => { console.error("Adsgram error", error); resetAdBtnState(t); }); 
            } 
            else { console.error("Adsgram init fail"); resetAdBtnState(t); }
        } catch(e) { console.error("Ad error", e); resetAdBtnState(t); } 
    };
}

function giveAdReward(t) { 
    bal += AD_REWARD; 
    cnt++; 
    totalAdsWatched++;
    safeSet(TOTAL_ADS_KEY, totalAdsWatched);
    updateUI(); 
    showTaskNotification(t.rewardAddedConfirmed(`<b>${AD_REWARD.toFixed(4)} TON</b>`)); 
    resetAdBtnState(t); 
}

function resetAdBtnState(t) { 
    isAdRunning = false; 
    adBtn.disabled = false; 
    adBtn.classList.remove('waiting'); 
    const textSpan = adBtn.querySelector('.ad-btn-content span[data-translate-key="watchAd"]'); 
    if(textSpan) textSpan.textContent = t.watchAd; 
    if (cnt >= MAX_ADS_PER_DAY) msg.textContent = t.adLimitReached; else msg.textContent = ''; 
}

const taskNotification = document.getElementById('taskNotification');
const taskNotificationText = document.getElementById('taskNotificationText');
function showTaskNotification(message) { 
    taskNotificationText.innerHTML = message; 
    taskNotification.classList.remove('notification-hide'); 
    taskNotification.classList.add('notification-show'); 
    setTimeout(() => { 
        taskNotification.classList.remove('notification-show'); 
        taskNotification.classList.add('notification-hide'); 
    }, 3000); 
}

const joinBtn = document.getElementById('joinBtn');
if (joinBtn) {
    joinBtn.onclick = () => {
        if (localStorage.getItem(JOIN_COMMUNITY_KEY) || joinBtn.disabled) return; 
        const t = TRANSLATIONS[currentLang];
        window.open('https://t.me/hexa_forge', '_blank'); 
        joinBtn.disabled = true; joinBtn.classList.add('waiting'); 
        joinBtn.innerHTML = `<i data-lucide="loader" style="width:20px;height:20px;"></i> ${t.wait.replace('{s}', '3')}`;
        lucide.createIcons();
        setTimeout(() => { bal += TASK_REWARD; safeSet(BAL_KEY, bal); localStorage.setItem(JOIN_COMMUNITY_KEY, '1'); updateUI(); showTaskNotification(t.taskSuccess(`<b>${TASK_REWARD} TON</b>`)); }, 3000); 
    };
}

function showPage(id, btn){
  if (btn.classList.contains('active')) return; 

  try {
      if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.HapticFeedback) {
          window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
      }
  } catch(e) {}

  document.querySelectorAll('.page').forEach(p => {
      p.classList.remove('active');
  });
  document.querySelectorAll('.menu button').forEach(b => b.classList.remove('active'));

  document.getElementById(id).classList.add('active');
  btn.classList.add('active');

  if (id === 'tasksPage') { updateTaskButtons(); restoreAdBtnState(); } 
}

function goToMarket() {
    const marketMenuBtn = document.querySelector('.menu button[data-page-id="marketPage"]');
    if(marketMenuBtn) {
        showPage('marketPage', marketMenuBtn);
    }
}

const btnDepositTab = document.getElementById('btnDepositTab');
const btnWithdrawTab = document.getElementById('btnWithdrawTab');
const depositSection = document.getElementById('depositSection');
const withdrawSection = document.getElementById('withdrawSection');

btnDepositTab.onclick = () => {
    btnDepositTab.classList.add('active'); btnWithdrawTab.classList.remove('active');
    depositSection.style.display = 'block'; withdrawSection.style.display = 'none';
};
btnWithdrawTab.onclick = () => {
    btnWithdrawTab.classList.add('active'); btnDepositTab.classList.remove('active');
    withdrawSection.style.display = 'block'; depositSection.style.display = 'none';
};

function restrictAmountInput(e) {
    let val = e.target.value;
    val = val.replace(',', '.'); 
    val = val.replace(/[^0-9.]/g, ''); 
    if ((val.match(/\./g) || []).length > 1) {
        let parts = val.split('.');
        val = parts.shift() + '.' + parts.join('');
    }
    if (val.startsWith('.')) { val = '0' + val; }
    if (val.length >= 2 && val.startsWith('0') && val[1] !== '.') { val = '0.' + val.substring(1); }
    if (val.startsWith('0.0')) { val = '0.'; }
    if (val.includes('.')) {
        const parts = val.split('.');
        if (parts[1].length > 2) { val = parts[0] + '.' + parts[1].substring(0, 2); }
    }
    e.target.value = val;
}

const depositAmountInput = document.getElementById('depositAmount');
depositAmountInput.addEventListener('input', restrictAmountInput);

const withdrawAmountInput = document.getElementById('amount');
withdrawAmountInput.addEventListener('input', function(e) {
    restrictAmountInput(e);
    calculateFee();
});

async function buyGpu(level, price, days) {
    const t = TRANSLATIONS[currentLang];
    const alertBox = document.getElementById('marketAlert');
    alertBox.style.display = 'none';

    if (getTrueTime() < gpuExpiry) {
        if (level <= currentGpuLevel) {
            showAlertAutoHiding(alertBox, t.gpuUpgradeError || 'You can only upgrade to a higher level Miner!', 'error');
            return;
        }
    }

    if (!tonConnectUI.connected) {
        try { tonConnectUI.openModal(); showAlertAutoHiding(alertBox, t.connectWalletFirst, 'error'); } catch(e) {}
        return;
    }

    try {
        const priceNano = Math.round(price * 1e9).toString();
        const tonweb = new window.TonWeb();
        const cell = new tonweb.boc.Cell();
        cell.bits.writeUint(0, 32); 
        cell.bits.writeString(payUid); 
        const bocBytes = await Promise.resolve(cell.toBoc());
        const payloadStr = tonweb.utils.bytesToBase64(bocBytes);

        const transaction = {
            validUntil: Math.floor(Date.now() / 1000) + 600,
            messages: [{ address: MAIN_WALLET_ADDRESS, amount: priceNano, payload: payloadStr }]
        };

        await tonConnectUI.sendTransaction(transaction);
        
        let bonus = 0;
        if (level === 1) bonus = 3;
        else if (level === 2) bonus = 7;
        else if (level === 3) bonus = 10;
        else if (level === 4) bonus = 20;

        if (bonus > 0) {
            bal += bonus;
            safeSet(BAL_KEY, bal);
        }

        currentGpuLevel = level;
        gpuExpiry = getTrueTime() + (days * 24 * 60 * 60 * 1000);
        safeSet(GPU_LEVEL_KEY, currentGpuLevel);
        safeSet(GPU_EXPIRY_KEY, gpuExpiry);

        let newMin = 3;
        if (level === 1) newMin = 30;
        else if (level === 2) newMin = 80;
        else if (level === 3) newMin = 175;
        else if (level === 4) newMin = 400;

        if (newMin > maxMinWithdraw) {
            maxMinWithdraw = newMin;
            safeSet(MAX_MIN_WITHDRAW_KEY, maxMinWithdraw);
        }
        
        const historyItem = { method: 'gpu', amount: price, status: 'completed', date: getTrueTime() };
        withdrawHistory.push(historyItem);
        safeSet(HISTORY_KEY, withdrawHistory);
        
        updateUI();
        
        const successMessage = typeof t.gpuSuccess === 'function' ? t.gpuSuccess(bonus) : t.gpuSuccess;
        showAlertAutoHiding(alertBox, successMessage, 'success');

    } catch (e) {
        console.error(e);
        showAlertAutoHiding(alertBox, t.txFailed, 'error');
    }
}

document.getElementById('confirmDepositBtn').onclick = async () => {
    const t = TRANSLATIONS[currentLang];
    const depAlert = document.getElementById('depositAlert');
    depAlert.style.display = 'none';

    if (!tonConnectUI.connected) {
        try { tonConnectUI.openModal(); showAlertAutoHiding(depAlert, t.connectWalletFirst, 'error'); } catch(e) {}
        return;
    }

    const amt = parseFloat(document.getElementById('depositAmount').value);
    if (isNaN(amt) || amt < 0.1) {
        showAlertAutoHiding(depAlert, t.minDepositText, 'error');
        return;
    }

    try {
        const amtNano = Math.round(amt * 1e9).toString();
        const tonweb = new window.TonWeb();
        const cell = new tonweb.boc.Cell();
        cell.bits.writeUint(0, 32); 
        cell.bits.writeString(userRefId.toString());
        const bocBytes = await Promise.resolve(cell.toBoc());
        const payloadStr = tonweb.utils.bytesToBase64(bocBytes);

        const transaction = {
            validUntil: Math.floor(Date.now() / 1000) + 600,
            messages: [{ address: MAIN_WALLET_ADDRESS, amount: amtNano, payload: payloadStr }]
        };

        await tonConnectUI.sendTransaction(transaction);
        
        bal += amt;
        hasDeposited = true;
        safeSet(HAS_DEPOSITED_KEY, true);
        safeSet(BAL_KEY, bal);
        updateUI();
        
        showAlertAutoHiding(depAlert, t.depositSuccess, 'success');
        document.getElementById('depositAmount').value = '';

        const historyItem = { method: 'deposit', amount: amt, status: 'completed', date: getTrueTime() };
        withdrawHistory.push(historyItem);
        safeSet(HISTORY_KEY, withdrawHistory);
        renderHistory();

    } catch (e) {
        console.error(e);
        showAlertAutoHiding(depAlert, t.txFailed, 'error');
    }
};

const methods = document.querySelectorAll('.method');
const form = document.getElementById('form'); const details = document.getElementById('details');
const amount = document.getElementById('amount'); const alertBox = document.getElementById('alert');
const feeCalcBox = document.getElementById('feeCalcBox');
const feeAmountSpan = document.getElementById('feeAmount');
const receiveAmountSpan = document.getElementById('receiveAmount');
let type = '';

methods.forEach(m=>{
  m.onclick=()=>{
    type=m.dataset.type;
    document.getElementById('methodsContainer').style.display='none'; 
    form.style.display='block';
    const t = TRANSLATIONS[currentLang];
    details.placeholder = t.placeholderDetails_ton;
    
    const currentMinWithdraw = getMinWithdrawal();
    amount.placeholder = t.placeholderAmount.replace('{min}', currentMinWithdraw);
    
    if (tonConnectUI.wallet && tonConnectUI.wallet.account && tonConnectUI.wallet.account.address) { details.value = tonConnectUI.wallet.account.address; } 
    else { details.value = ''; }
    amount.value=''; alertBox.style.display='none'; feeCalcBox.style.display='none';
  };
});

document.getElementById('backBtn').onclick=()=>{ form.style.display='none'; document.getElementById('methodsContainer').style.display='block'; alertBox.style.display='none'; type=''; };

function calculateFee() {
    const amt = parseFloat(amount.value);
    if (!isNaN(amt) && amt > 0) {
        const fee = amt * FEE_PERCENT; const receive = amt - fee;
        feeAmountSpan.textContent = fee.toFixed(3); receiveAmountSpan.textContent = receive.toFixed(3); feeCalcBox.style.display = 'block';
    } else { feeCalcBox.style.display = 'none'; }
}

document.getElementById('withdrawBtn').onclick=()=>{
  const det = details.value.trim(); const amt = parseFloat(amount.value);
  alertBox.style.display='none'; const t = TRANSLATIONS[currentLang];

  if(!type){ showAlertAutoHiding(alertBox, t.methodError, 'error'); return; }
  if(!det){ showAlertAutoHiding(alertBox, t.detailsError, 'error'); return; }
  if(isNaN(amt) || amt <= 0){ showAlertAutoHiding(alertBox, t.amountError, 'error'); return; }
  
  const currentMinWithdraw = getMinWithdrawal();
  const EPSILON = 0.0001; 
  if(amt < currentMinWithdraw - EPSILON){ showAlertAutoHiding(alertBox, t.minAmount.replace('{min}', currentMinWithdraw), 'error'); return; }
  if(amt > bal + EPSILON){ showAlertAutoHiding(alertBox, t.balanceError, 'error'); return; }
  
  if (hasDeposited && totalAdsWatched < 1000) {
      showAlertAutoHiding(alertBox, t.withdrawDepositCondition.replace('{count}', totalAdsWatched), 'error');
      return;
  }

  bal = Math.max(0, bal - amt); safeSet(BAL_KEY,bal); updateUI();
  
  const historyItem = { method: type, amount: amt, status: 'pending', date: getTrueTime() };
  withdrawHistory.push(historyItem); safeSet(HISTORY_KEY, withdrawHistory); renderHistory(); 

  showAlertAutoHiding(alertBox, t.withdrawSuccess, 'success');
  setTimeout(()=>{ form.style.display='none'; document.getElementById('methodsContainer').style.display='block'; alertBox.style.display='none'; type=''; }, 2500);
};

syncServerTime().then(() => {
    checkDailyReset();
    applyTranslations(currentLang); 
    miningInterval = setInterval(updateMiningUI, 1000);
});

function runLoadingScreen() {
    const container = document.getElementById('loadingScreen');
    if(!container) return;
    const coinSrc = "https://i.postimg.cc/CM6QcxtM/IMG-20260413-182028-903.jpg"; 
    function createCoin(isInitial) {
        const coin = document.createElement('img'); coin.src = coinSrc; coin.className = 'falling-coin';
        coin.style.left = (Math.random() * 100) + 'vw';
        const size = Math.random() * 20 + 10; coin.style.width = size + 'px'; coin.style.height = size + 'px';
        const duration = Math.random() * 2 + 1.5; coin.style.animationDuration = duration + 's';
        coin.style.opacity = (Math.random() * 0.4 + 0.2).toString();
        if (isInitial) { coin.style.animationDelay = '-' + (Math.random() * duration) + 's'; }
        container.appendChild(coin);
        setTimeout(() => { if(coin.parentNode) coin.remove(); }, duration * 1000);
    }
    for(let i=0; i<15; i++) { createCoin(true); }
    const coinInterval = setInterval(() => { createCoin(false); }, 200);
    
    setTimeout(()=>{ 
        clearInterval(coinInterval); 
        container.style.opacity="0"; 
        setTimeout(()=>container.style.display="none", 500); 
    }, 2000);
}
runLoadingScreen();

const navMenu = document.querySelector('.menu');
const initialWindowHeight = window.innerHeight;

window.addEventListener('resize', () => {
    if (window.innerHeight < initialWindowHeight - 100) { navMenu.style.display = 'none'; } 
    else { navMenu.style.display = 'flex'; if(document.activeElement && document.activeElement.tagName === 'INPUT'){ document.activeElement.blur(); } }
});
