// Интеграция Telegram Stars
const TelegramBridge = {
    isAvailable: false,
    init() {
        if (window.Telegram && window.Telegram.WebApp) {
            window.Telegram.WebApp.ready();
            window.Telegram.WebApp.expand();
            this.isAvailable = true;
            console.log("Telegram WebApp detected");
        } else {
            console.warn("Telegram WebApp not found. Demo mode enabled.");
        }
    },

    async buyStars(amount, stars) {
        if (this.isAvailable) {
            try {
                // Реальный вызов API Telegram Stars
                // В реальном проекте здесь вызов бота/бэкенда
                // window.Telegram.WebApp.showPopup({ title: "Покупка", message: "Перенаправление..." });
                
                // Для демо имитируем успешную покупку через 1 сек
                return new Promise((resolve) => {
                    setTimeout(() => {
                        console.log(`[DEMO] Куплено ${amount} кристаллов за ${stars} звезд`);
                        resolve({ success: true, amount });
                    }, 1000);
                });
            } catch (e) {
                console.error("Telegram Stars error:", e);
                return { success: false, error: e.message };
            }
        } else {
            // Демо-режим: имитация успешной покупки
            return new Promise((resolve) => {
                setTimeout(() => {
                    console.log(`[DEMO] (вне Telegram) Куплено ${amount} за ${stars} звезд`);
                    resolve({ success: true, amount, demo: true });
                }, 800);
            });
        }
    }
};

TelegramBridge.init();