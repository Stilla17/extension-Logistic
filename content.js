let previousOrders = [];
let stopAutoClick = false;
let timeoutId = null;

const LOCAL_STORAGE_KEY = 'jbhunt_previous_orders_list';
const AUTO_REFRESH_STATE_KEY = 'auto_refresh_stopped';
const HIGHLIGHT_COLOR = '#aaffaa';
const OLD_ORDER_COLOR = '#ffaaaa';

let minRefreshDelay = 2000; // Default minimum delay in ms
let maxRefreshDelay = 5000; // Default maximum delay in ms

// ==== LocalStorage helpers ====

function saveOrdersToLocalStorage(orders) {
    try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(orders));
    } catch (e) {
        console.error("❌ Buyurtmalarni saqlab bo‘lmadi:", e);
    }
}

function loadOrdersFromLocalStorage() {
    try {
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        console.error("❌ Buyurtmalarni yuklab bo‘lmadi:", e);
        return [];
    }
}

function saveAutoRefreshState(state) {
    localStorage.setItem(AUTO_REFRESH_STATE_KEY, JSON.stringify(state));
}

function loadAutoRefreshState() {
    const stored = localStorage.getItem(AUTO_REFRESH_STATE_KEY);
    return stored ? JSON.parse(stored) : false; //true
}

// ==== Jadvaldan ma'lumot olish va belgilash ====

function getCurrentOrderValues() {
    const rows = document.querySelectorAll("table.panelTableFormat tr.row, table.panelTableFormat tr.rowAlt");
    return Array.from(rows).map(row => {
        const orderValue = row.querySelectorAll("td")[1]?.textContent.trim();
        return { value: orderValue, element: row };
    }).filter(r => r.value);
}

function highlightRow(row, isNew = true) {
    row.querySelectorAll("td").forEach(td => {
        td.style.setProperty('background-color', isNew ? HIGHLIGHT_COLOR : OLD_ORDER_COLOR, 'important');
        td.style.setProperty('text-align', "center", 'important');
    });
}

function markRows() {
    const current = getCurrentOrderValues();
    if (current.length === 0) return;

    const currentValues = current.map(c => c.value);
    let updated = false;

    current.forEach(({ value, element }) => {
        const isNew = !previousOrders.includes(value);
        highlightRow(element, isNew);
        if (isNew) {
            console.log("🟢 Yangi buyurtma:", value);
            updated = true;
        } else {
            console.log("🔴 Eski buyurtma:", value);
        }
    });

    previousOrders = Array.from(new Set([...previousOrders, ...currentValues]));
    saveOrdersToLocalStorage(previousOrders);

    if (updated) {
        stopAutoClick = true;
        saveAutoRefreshState(true);
        console.log("⛔ Yangi buyurtma topildi. Avto-refresh to‘xtatildi.");
    }
}

// ==== Auto-refresh funksiyasi ====

function autoRefreshLoop() {
    if (stopAutoClick) {
        console.log("🛑 Auto-refresh to‘xtatilgan");
        return;
    }

    const loading = document.querySelector('[id*="loading"], [class*="loading"]');
    if (loading && window.getComputedStyle(loading).display !== "none") {
        console.log("⏳ Yuklanmoqda...");
        timeoutId = setTimeout(autoRefreshLoop, 500);
        return;
    }

    const btn = document.querySelector('input[value="Search"]');
    if (btn) {
        console.log("🔘 Search bosildi");
        btn.click();
    }

    // const randomDelay = Math.floor(Math.random() * 3000) + 2000;
    // console.log(`⏱ Keyingi refresh: ${randomDelay}ms`);
    // timeoutId = setTimeout(autoRefreshLoop, randomDelay);

    const randomDelay = Math.floor(Math.random() * (maxRefreshDelay - minRefreshDelay + 1)) + minRefreshDelay;
    console.log(`⏱ Keyingi refresh: ${randomDelay / 1000}s`);
    timeoutId = setTimeout(autoRefreshLoop, randomDelay);
}

// ==== Jadvalga kuzatuvchi o‘rnatish ====

function observeTableChanges() {
    const table = document.querySelector('table.panelTableFormat');
    if (!table) {
        console.log("⛔ Jadval topilmadi. Qaytadan urinish...");
        setTimeout(observeTableChanges, 1000);
        return;
    }

    const observer = new MutationObserver((mutationsList) => {
        const changed = mutationsList.some(m => m.addedNodes.length > 0 || m.type === 'childList');
        if (changed) {
            console.log("📈 Jadval yangilandi");
            markRows();
        }
    });

    observer.observe(table, {
        childList: true,
        subtree: true
    });

    console.log("👁 Jadval kuzatuvda");
}

// ==== Klaviatura orqali ON/OFF ====

function listenForStopKey() {
    document.addEventListener("keydown", (e) => {
        if (e.shiftKey && e.key.toLowerCase() === "q") {
            stopAutoClick = !stopAutoClick;
            saveAutoRefreshState(stopAutoClick);

            if (stopAutoClick) {
                clearTimeout(timeoutId);
                console.log("🛑 Auto-refresh to‘xtatildi");
                showBanner("🛑 Auto-refresh OFF", "red");
            } else {
                console.log("▶️ Auto-refresh tiklandi");
                showBanner("▶️ Auto-refresh ON", "green");
                markRows();
                autoRefreshLoop();
            }
        }
    });
}

// ==== HUD Banner ====

function showBanner(text, color = "black") {
    let banner = document.getElementById("auto-refresh-banner");
    if (!banner) {
        banner = document.createElement("div");
        banner.id = "auto-refresh-banner";
        banner.style.position = "fixed";
        banner.style.top = "10px";
        banner.style.right = "10px";
        banner.style.zIndex = "9999";
        banner.style.padding = "10px 20px";
        banner.style.borderRadius = "8px";
        banner.style.fontWeight = "bold";
        banner.style.fontFamily = "monospace";
        banner.style.boxShadow = "0 0 10px rgba(0,0,0,0.3)";
        document.body.appendChild(banner);
    }

    banner.innerText = text;
    banner.style.backgroundColor = color;
    banner.style.color = "white";

    setTimeout(() => {
        if (banner) banner.remove();
    }, 3000);
}

// ==== Agar bookin id ====

let inId = document.querySelector('[name="destination"]')
let onId = document.querySelector('[name="pcsTruckNbr"]')
let check = document.querySelector('[name="selectedOrder"]')
let bookNow = document.querySelector('[value="BookNow"]')
function getDataId() {
    console.log(inId.value);
    if (check.value !== '') {
        onId.value = inId.value
        console.log(check.value);
        console.log(bookNow);
        bookNow.click()
    }
}

check.addEventListener('change', getDataId)

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "sendTimes") {
        minRefreshDelay = request.from * 1000;
        maxRefreshDelay = request.to * 1000;

        console.log(`✅ Yangi vaqt sozlamalari qabul qilindi: ${request.from}s dan ${request.to}s gacha.`);

        clearTimeout(timeoutId);
        stopAutoClick = false;
        saveAutoRefreshState(false);
        autoRefreshLoop();
        showBanner(`▶️ Auto-refresh ON (${request.from}s - ${request.to}s)`, "green");
    }
});

// ==== Sahifa yuklanganda ====

window.addEventListener("load", () => {
    previousOrders = loadOrdersFromLocalStorage();
    stopAutoClick = loadAutoRefreshState();

    console.log("📂 Oldingi buyurtmalar:", previousOrders);
    console.log(stopAutoClick ? "🛑 Auto-refresh OFF (saqlangan holat)" : "▶️ Auto-refresh ON");

    markRows();
    observeTableChanges();

    if (!stopAutoClick) {
        autoRefreshLoop();
    } else {
        showBanner("🛑 Auto-refresh OFF", "red");
    }

    listenForStopKey();

});
