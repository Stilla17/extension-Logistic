let previousOrders = [];
let stopAutoClick = false;
let timeoutId = null;

const LOCAL_STORAGE_KEY = 'jbhunt_previous_orders_list';
const HIGHLIGHT_COLOR = '#aaffaa';
const OLD_ORDER_COLOR = '#ffaaaa';

let body = document.querySelector('.mainPage')
let div = document.createElement('div')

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

    current.forEach(({ value, element }) => {
        const isNew = !previousOrders.includes(value);
        highlightRow(element, isNew);
        if (isNew) {
            console.log("🟢 Yangi buyurtma:", value);
            div.style.setProperty('width', "200px", 'important');
            div.style.setProperty('background-color', "green", 'important');
            div.style.setProperty('padding', "20px", 'important');
            div.style.setProperty('z-index', "10", 'important');
            div.innerHTML = "🟢 Yangi buyurtma:"
            setTimeout(() => {
                div.style.setProperty('display', "none", 'important');
            }, 2000)
            body.prepend(div)
            updated = true;
        } else {
            console.log("🔴 Eski buyurtma:", value);
        }
    });

    previousOrders = Array.from(new Set([...previousOrders, ...currentValues]));
    saveOrdersToLocalStorage(previousOrders);

}

function autoRefreshLoop() {
    if (stopAutoClick) return;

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

    const randomDelay = Math.floor(Math.random() * 3000) + 2000;
    console.log(`⏱ Keyingi refresh: ${randomDelay}ms`);

    timeoutId = setTimeout(autoRefreshLoop, randomDelay);
}

function observeTableChanges() {
    const table = document.querySelector('table.panelTableFormat');
    if (!table) {
        console.log("❌ Jadval topilmadi. Qayta tekshiriladi...");
        setTimeout(observeTableChanges, 1000);
        return;
    }

    const observer = new MutationObserver((mutationsList) => {
        const changed = mutationsList.some(m => m.type === "childList" && m.addedNodes.length > 0);
        if (changed) {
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

            if (stopAutoClick) {
                clearTimeout(timeoutId);
                console.log("🛑 Auto-refresh to‘xtadi");
                div.style.setProperty('width', "200px", 'important');
                div.style.setProperty('background-color', "red", 'important');
                div.style.setProperty('z-index', "10", 'important');
                div.style.setProperty('padding', "20px", 'important');
                div.innerHTML = "🛑 Avto refresh to'xtatildi"
                setTimeout(() => {
                    div.style.setProperty('display', "none", 'important');
                }, 2000)
                body.prepend(div)

            } else {
                console.log("▶️ Auto-refresh boshlandi");
                autoRefreshLoop();
            }
        }
    });
}

window.addEventListener("load", () => {
    previousOrders = loadOrdersFromLocalStorage();
    console.log("📂 Oldingi buyurtmalar:", previousOrders);
    body.style.setProperty('position', "relative", 'important');
    div.style.setProperty('position', "absolute", 'important');

    div.style.setProperty('top', "0", 'important');
    div.style.setProperty('right', "0", 'important');

    markRows();
    observeTableChanges();
    listenForStopKey();
});
