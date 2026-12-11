:root {
    --bg: #f7e6a1;
    --primary: #ff7b00;
    --secondary: #6c5ce7;
    --bubble-bg: rgba(255, 255, 255, 0.9);
    --shadow: 0 10px 20px rgba(0,0,0,0.15);
}

* { box-sizing: border-box; margin: 0; padding: 0; user-select: none; }

body {
    font-family: 'Segoe UI', Roboto, sans-serif;
    background: var(--bg);
    overflow: hidden;
    touch-action: manipulation;
}

#game-container {
    width: 100vw;
    height: 100vh;
    display: flex;
    flex-direction: column;
    position: relative;
    background-image: radial-gradient(#fff3c4 20%, #f7e6a1 80%);
}

/* Верхняя панель */
.top-bar {
    display: flex;
    gap: 15px;
    padding: 10px 20px;
    z-index: 10;
    align-items: center;
}
.resource-bubble {
    background: var(--bubble-bg);
    border-radius: 30px;
    padding: 5px 15px;
    display: flex;
    align-items: center;
    gap: 8px;
    box-shadow: var(--shadow);
    font-weight: bold;
    border: 2px solid #fff;
    font-size: 1.1rem;
}
.resource-bubble .icon { font-size: 1.2rem; }
.donate-btn {
    margin-left: auto;
    background: linear-gradient(135deg, #ffd700, #ffaa00);
    border: none;
    padding: 8px 16px;
    border-radius: 20px;
    font-weight: bold;
    cursor: pointer;
    box-shadow: 0 4px 0 #b37b00;
    transition: transform 0.1s;
}
.donate-btn:active { transform: translateY(4px); box-shadow: none; }

/* Игровое поле */
.isometric-world {
    flex: 1;
    position: relative;
    overflow: hidden;
    /* Изометрический наклон */
    perspective: 1000px;
}

#grid-layer {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotateX(55deg) rotateZ(-45deg);
    width: 800px;
    height: 800px;
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    grid-template-rows: repeat(8, 1fr);
    gap: 2px;
    opacity: 0.3;
    pointer-events: none;
    z-index: 0;
}
.grid-cell {
    border: 1px dashed #aaa;
    background: rgba(255,255,255,0.2);
}

/* Слой зданий */
#buildings-layer {
    position: absolute;
    top: 0; left: 0; width: 100%; height: 100%;
    pointer-events: none;
}
.building {
    position: absolute;
    width: 80px;
    height: 80px;
    background: #fff;
    border-radius: 15px;
    box-shadow: var(--shadow);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
    border: 3px solid #fff;
    transform: translate(-50%, -50%);
    cursor: pointer;
    pointer-events: auto;
    transition: transform 0.2s;
}
.building:hover { transform: translate(-50%, -50%) scale(1.1); }
.building .level-badge {
    position: absolute;
    top: -10px; right: -10px;
    background: var(--primary);
    color: white;
    border-radius: 50%;
    width: 24px; height: 24px;
    font-size: 0.8rem;
    display: flex; align-items: center; justify-content: center;
    border: 2px solid #fff;
}

/* Слой пузырей (урожай) */
#bubbles-layer {
    position: absolute;
    top: 0; left: 0; width: 100%; height: 100%;
    pointer-events: none;
}
.bubble {
    position: absolute;
    background: var(--bubble-bg);
    padding: 10px;
    border-radius: 20px;
    box-shadow: var(--shadow);
    border: 2px solid #fff;
    font-size: 1.5rem;
    display: flex; align-items: center; justify-content: center;
    transform: translate(-50%, -100%);
    animation: float 2s infinite ease-in-out;
    cursor: pointer;
    pointer-events: auto;
    white-space: nowrap;
}
.bubble::after {
    content: ''; position: absolute; bottom: -8px; left: 50%;
    transform: translateX(-50%);
    border-left: 8px solid transparent;
    border-right: 8px solid transparent;
    border-top: 8px solid #fff;
}
@keyframes float {
    0%, 100% { transform: translate(-50%, -100%); }
    50% { transform: translate(-50%, -110%); }
}
.bubble.ready { background: #a8ff78; border-color: #fff; }
.bubble.growing { background: #fff3c4; opacity: 0.8; }

/* Нижняя панель */
.bottom-bar {
    display: flex;
    gap: 10px;
    padding: 15px;
    justify-content: center;
    z-index: 10;
    background: rgba(255,255,255,0.4);
    backdrop-filter: blur(5px);
    border-top: 2px solid rgba(255,255,255,0.8);
}
.action-btn {
    background: var(--secondary);
    color: white;
    border: none;
    padding: 12px 24px;
    border-radius: 30px;
    font-size: 1rem;
    font-weight: bold;
    cursor: pointer;
    box-shadow: 0 4px 0 #4a3db0;
    transition: transform 0.1s;
}
.action-btn:active { transform: translateY(4px); box-shadow: none; }
.action-btn.small { padding: 12px 16px; font-size: 0.9rem; background: #636e72; box-shadow: 0 4px 0 #2d3436; }
.action-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; box-shadow: none; }

/* Модальное окно */
.modal {
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    background: rgba(0,0,0,0.5);
    display: flex; align-items: center; justify-content: center;
    z-index: 100;
}
.modal.hidden { display: none; }
.modal-content {
    background: #fff; padding: 30px; border-radius: 20px;
    text-align: center; box-shadow: var(--shadow);
    max-width: 400px; width: 90%;
}
.star-packs { display: flex; flex-direction: column; gap: 10px; margin: 20px 0; }
.star-pack {
    background: linear-gradient(135deg, #ffd700, #ffaa00);
    border: none; padding: 15px; border-radius: 15px;
    font-weight: bold; cursor: pointer; font-size: 1.1rem;
}
.close-btn {
    background: #dfe6e9; border: none; padding: 10px 20px;
    border-radius: 15px; cursor: pointer; font-weight: bold;
}

/* Адаптив */
@media (max-width: 600px) {
    .resource-bubble { font-size: 0.9rem; padding: 4px 10px; }
    .action-btn { padding: 10px 16px; font-size: 0.9rem; }
}