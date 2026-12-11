// Конфигурация игры
const CONFIG = {
    gridSize: 8,
    cellSize: 100, // пикселей в изометрии
    startCoins: 1000,
    startStars: 0,
    upgradeCostMultiplier: 1.5,
    buildingTypes: {
        farm: { icon: '🌾', cost: 100, income: 10, time: 5000 },
        tree: { icon: '🌳', cost: 150, income: 15, time: 7000 },
        house: { icon: '🏠', cost: 200, income: 5, time: 10000 },
    }
};

// Состояние игры
let state = {
    coins: CONFIG.startCoins,
    stars: CONFIG.startStars,
    buildings: [], // { id, type, x, y, level, lastHarvest }
    nextId: 1
};

// DOM элементы
const coinsEl = document.getElementById('coins-count');
const starsEl = document.getElementById('stars-count');
const buildingsLayer = document.getElementById('buildings-layer');
const bubblesLayer = document.getElementById('bubbles-layer');
const btnBuild = document.getElementById('btn-build');
const btnUpgrade = document.getElementById('btn-upgrade');
const btnDonate = document.getElementById('btn-donate');
const donateModal = document.getElementById('donate-modal');
const closeDonate = document.getElementById('close-donate');

// Инициализация
function init() {
    loadState();
    render();
    setInterval(gameLoop, 1000); // Обновление раз в секунду
}

// Загрузка/сохранение
function saveState() {
    localStorage.setItem('farm_game_state', JSON.stringify(state));
}
function loadState() {
    const saved = localStorage.getItem('farm_game_state');
    if (saved) {
        try { state = JSON.parse(saved); } catch(e) { console.error("Save corrupted"); }
    }
    updateUI();
}

// UI
function updateUI() {
    coinsEl.textContent = Math.floor(state.coins);
    starsEl.textContent = state.stars;
    btnUpgrade.disabled = state.buildings.length === 0;
}

// Рендер
function render() {
    buildingsLayer.innerHTML = '';
    bubblesLayer.innerHTML = '';

    state.buildings.forEach(b => {
        const el = document.createElement('div');
        el.className = 'building';
        // Позиция в изометрии (упрощенно: x, y -> top, left)
        el.style.left = `${20 + b.x * 12}%`;
        el.style.top = `${20 + b.y * 12}%`;
        el.innerHTML = `
            <span>${CONFIG.buildingTypes[b.type].icon}</span>
            <div class="level-badge">${b.level}</div>
        `;
        el.onclick = () => showBubble(b);
        buildingsLayer.appendChild(el);
    });

    updateUI();
}

// Пузырь с урожаем
function showBubble(building) {
    // Удаляем старый пузырь для этого здания
    const oldBubble = document.getElementById(`bubble-${building.id}`);
    if (oldBubble) oldBubble.remove();

    const type = CONFIG.buildingTypes[building.type];
    const now = Date.now();
    const timePassed = now - building.lastHarvest;
    const isReady = timePassed >= type.time;

    const bubble = document.createElement('div');
    bubble.id = `bubble-${building.id}`;
    bubble.className = `bubble ${isReady ? 'ready' : 'growing'}`;
    bubble.style.left = `${20 + building.x * 12}%`;
    bubble.style.top = `${20 + building.y * 12 - 5}%`; // Чуть выше здания
    bubble.innerHTML = isReady ? `${type.icon} +${type.income * building.level} 🪙` : `⏳ ${Math.ceil((type.time - timePassed)/1000)}с`;

    if (isReady) {
        bubble.onclick = () => harvest(building.id);
    }
    bubblesLayer.appendChild(bubble);
}

// Сбор урожая
function harvest(buildingId) {
    const building = state.buildings.find(b => b.id === buildingId);
    if (!building) return;

    const type = CONFIG.buildingTypes[building.type];
    const now = Date.now();
    if (now - building.lastHarvest < type.time) return; // Еще не готово

    const income = type.income * building.level;
    state.coins += income;
    building.lastHarvest = now;

    // Анимация
    const bubble = document.getElementById(`bubble-${buildingId}`);
    if (bubble) {
        bubble.style.transform = 'scale(1.5)';
        bubble.style.opacity = '0';
        setTimeout(() => bubble.remove(), 300);
    }

    saveState();
    updateUI();
    render(); // Перерисовка для обновления пузырей
}

// Игровой цикл (обновление пузырей)
function gameLoop() {
    state.buildings.forEach(b => {
        const type = CONFIG.buildingTypes[b.type];
        const timePassed = Date.now() - b.lastHarvest;
        const isReady = timePassed >= type.time;

        let bubble = document.getElementById(`bubble-${b.id}`);
        if (!bubble) {
            // Создаем пузырь, если его нет
            showBubble(b);
        } else {
            // Обновляем текст, если время изменилось
            if (isReady) {
                bubble.className = 'bubble ready';
                bubble.innerHTML = `${type.icon} +${type.income * b.level} 🪙`;
                bubble.onclick = () => harvest(b.id);
            } else {
                bubble.className = 'bubble growing';
                bubble.innerHTML = `⏳ ${Math.ceil((type.time - timePassed)/1000)}с`;
                bubble.onclick = null;
            }
        }
    });
    updateUI();
}

// Строительство
btnBuild.onclick = () => {
    const types = Object.keys(CONFIG.buildingTypes);
    const randomType = types[Math.floor(Math.random() * types.length)];
    const type = CONFIG.buildingTypes[randomType];

    if (state.coins < type.cost) {
        alert("Недостаточно монет!");
        return;
    }

    // Поиск свободного места (упрощенно: случайные координаты)
    let x, y, occupied;
    let attempts = 0;
    do {
        x = Math.floor(Math.random() * (CONFIG.gridSize - 2)) + 1;
        y = Math.floor(Math.random() * (CONFIG.gridSize - 2)) + 1;
        occupied = state.buildings.some(b => b.x === x && b.y === y);
        attempts++;
    } while (occupied && attempts < 100);

    if (occupied) {
        alert("Нет свободного места!");
        return;
    }

    state.coins -= type.cost;
    state.buildings.push({
        id: state.nextId++,
        type: randomType,
        x, y,
        level: 1,
        lastHarvest: Date.now() - type.time // Сразу готово к сбору
    });

    saveState();
    render();
    gameLoop(); // Обновить пузыри
};

// Улучшение
btnUpgrade.onclick = () => {
    if (state.buildings.length === 0) return;
    // Улучшаем первое здание
    const building = state.buildings[0];
    const type = CONFIG.buildingTypes[building.type];
    const cost = Math.floor(type.cost * Math.pow(CONFIG.upgradeCostMultiplier, building.level));

    if (state.coins < cost) {
        alert(`Нужно ${cost} монет для улучшения!`);
        return;
    }

    state.coins -= cost;
    building.level += 1;
    saveState();
    render();
    gameLoop();
    alert(`Здание улучшено до уровня ${building.level}!`);
};

// Донат
btnDonate.onclick = () => donateModal.classList.remove('hidden');
closeDonate.onclick = () => donateModal.classList.add('hidden');

document.querySelectorAll('.star-pack').forEach(btn => {
    btn.onclick = async () => {
        const amount = parseInt(btn.dataset.amount);
        const stars = parseInt(btn.dataset.stars);
        
        btn.disabled = true;
        btn.textContent = "Обработка...";

        const result = await TelegramBridge.buyStars(amount, stars);
        
        if (result.success) {
            state.stars += amount;
            saveState();
            updateUI();
            alert(`Успешно! Получено ${amount} ⭐${result.demo ? ' (Демо-режим)' : ''}`);
            donateModal.classList.add('hidden');
        } else {
            alert("Ошибка покупки: " + result.error);
        }
        
        btn.disabled = false;
        btn.textContent = `${amount} 💎 за ${stars} ⭐`;
    };
});

// Сброс
document.getElementById('btn-reset').onclick = () => {
    if (confirm("Сбросить весь прогресс?")) {
        localStorage.removeItem('farm_game_state');
        state = { coins: CONFIG.startCoins, stars: CONFIG.startStars, buildings: [], nextId: 1 };
        render();
        gameLoop();
    }
};

// Запуск
init();