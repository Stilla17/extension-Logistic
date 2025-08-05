let previousOrders = [];
let stopAutoClick = false;
const LOCAL_STORAGE_KEY = 'jbhunt_previous_orders_list';
const HIGHLIGHT_COLOR = '#aaffaa';
const OLD_ORDER_COLOR = '#ffaaaa';

function saveOrdersToLocalStorage(orders) {
    try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(orders));
        console.log("💾 Buyurtmalar saqlandi.");
    } catch (e) {
        console.error("❌ Saqlashda xatolik:", e);
    }
}

function loadOrdersFromLocalStorage() {
    try {
        const storedOrders = localStorage.getItem(LOCAL_STORAGE_KEY);
        return storedOrders ? JSON.parse(storedOrders) : [];
    } catch (e) {
        console.error("❌ Yuklashda xatolik:", e);
        return [];
    }
}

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

    if (updated) stopAutoClick = true;
}

function simulateSearchClick() {
    if (stopAutoClick) return;

    const loading = document.querySelector('[id*="loading"], [class*="loading"]');
    if (loading && window.getComputedStyle(loading).display !== "none") {
        console.log("⏳ Yuklanmoqda...");
        setTimeout(simulateSearchClick, 500);
        return;
    }

    const btn = document.querySelector('input[value="Search"]');
    if (btn) {
        console.log("🔘 Search bosildi");
        btn.click();
    }

    const randomDelay = Math.floor(Math.random() * 3000) + 2000; // 2000ms - 5000ms
    console.log(`⏱ Keyingi tekshiruv: ${randomDelay}ms`);
    setTimeout(simulateSearchClick, randomDelay);
}

// === MutationObserver orqali jadvalni kuzatish ===
function observeTableChanges() {
    const table = document.querySelector('table.panelTableFormat');
    if (!table) {
        console.log("❌ Jadval topilmadi. Qaytadan tekshiriladi...");
        setTimeout(observeTableChanges, 1000);
        return;
    }

    const observer = new MutationObserver((mutationsList) => {
        const relevant = mutationsList.some(m => m.addedNodes.length > 0 || m.type === 'childList');
        if (relevant) {
            console.log("📈 Jadval yangilandi.");
            markRows();
        }
    });

    observer.observe(table, {
        childList: true,
        subtree: true
    });

    console.log("👁 Jadval kuzatuvda.");
}

function listenForStopKey() {
    document.addEventListener("keydown", (e) => {
        if (e.shiftKey && e.key.toLowerCase() === "q") {
            stopAutoClick = !stopAutoClick;
            console.log(stopAutoClick ? "🛑 Avto refresh OFF" : "▶️ Avto refresh ON");
            if (!stopAutoClick) simulateSearchClick();
        }
    });
}

window.addEventListener("load", () => {
    previousOrders = loadOrdersFromLocalStorage();
    console.log("📂 Oldingi buyurtmalar:", previousOrders);
    markRows();
    observeTableChanges();
    simulateSearchClick();
    listenForStopKey();
});
