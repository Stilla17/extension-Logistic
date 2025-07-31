let previousOrders = [];
let stopAutoClick = false;
const LOCAL_STORAGE_KEY = 'jbhunt_previous_orders_list';


function saveOrdersToLocalStorage(orders) {
    try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(orders));
        console.log("💾 Buyurtmalar localStorage'ga saqlandi.");
    } catch (e) {
        console.error("❌ localStorage'ga saqlashda xato yuz berdi:", e);
    }
}

function loadOrdersFromLocalStorage() {
    try {
        const storedOrders = localStorage.getItem(LOCAL_STORAGE_KEY);
        return storedOrders ? JSON.parse(storedOrders) : [];
    } catch (e) {
        console.error("❌ localStorage'dan yuklashda xato yuz berdi:", e);
        return [];
    }
}

function getCurrentOrderValues() {
    const rows = document.querySelectorAll("table.panelTableFormat tr.row, table.panelTableFormat tr.rowAlt");
    return Array.from(rows)
        .map(row => {
            const cells = row.querySelectorAll("td");
            const orderValue = cells[1]?.textContent.trim() || "";
            return {
                value: orderValue,
                element: row
            };
        })
        .filter(item => item.value !== "");
}

function highlightRowsByStatus() {
    const currentOrders = getCurrentOrderValues();
    let newFound = false;

    currentOrders.forEach(({ value, element }) => {
        const isNew = !previousOrders.includes(value);

        element.classList.remove("new-order", "old-order");

        if (isNew) {
            element.classList.add("new-order");
            newFound = true;
            console.log("🟢 Yangi buyurtma:", value);
        } else {
            element.classList.add("old-order");
        }
    });

    if (newFound) {
        const currentValues = currentOrders.map(item => item.value);
        previousOrders = Array.from(new Set([...previousOrders, ...currentValues]));
        saveOrdersToLocalStorage(previousOrders);

        console.log("✅ Yangi buyurtma topildi — avtomatik refresh to‘xtatildi");
        stopAutoClick = true;
    }
}

function waitForTableToLoad(callback) {
    const check = setInterval(() => {
        const rows = getCurrentOrderValues();
        const isLoaded = rows.length > 0;

        if (isLoaded) {
            clearInterval(check);
            console.log("📊 Jadval yuklandi");
            const delay = Math.floor(Math.random() * 2000) + 3000;
            console.log(`⏱ ${delay}ms ichida Search tugmasi bosiladi...`);
            setTimeout(callback, delay);
        }
    }, 500);
}

function isElementVisible(el) {
    return el && window.getComputedStyle(el).display !== "none" && el.offsetParent !== null;
}

function simulateSearchClick() {
    if (stopAutoClick) {
        console.log("⛔ Avto bosish to‘xtatildi");
        return;
    }

    const loading = document.querySelector('[id*="loading"], [class*="loading"]');
    if (loading && isElementVisible(loading)) {
        console.log("⏳ Yuklanmoqda...");
        setTimeout(simulateSearchClick, 1000);
        return;
    }

    const btn = document.querySelector('input[value="Search"]');
    if (btn) {
        console.log("🔘 Search tugmasi topildi va bosilmoqda");
        btn.click();
        waitForTableToLoad(() => {
            highlightRowsByStatus();
            if (!stopAutoClick) {
                simulateSearchClick();
            }
        });
    } else {
        console.log("❌ Search tugmasi topilmadi");
        setTimeout(simulateSearchClick, 2000);
    }
}

function injectCSS() {
    const style = document.createElement("style");
    style.textContent = `
    .row.new-order td,
    .rowAlt.new-order td {
        background-color: #aaffaa !important; /* Yashil */
    }
    .row.old-order td,
    .rowAlt.old-order td {
        background-color: #ffcccc !important; /* Qizil */
    }
    `;
    document.head.appendChild(style);
}

function listenForStopKey() {
    document.addEventListener("keydown", (e) => {
        if (e.shiftKey && e.key.toLowerCase() === "q") {
            stopAutoClick = !stopAutoClick;
            console.log(stopAutoClick ? "🛑 Stop" : "▶️ Start");
            if (!stopAutoClick) {
                simulateSearchClick();
            }
        }
    });
}

window.addEventListener("load", () => {
    injectCSS();
    listenForStopKey();

    previousOrders = loadOrdersFromLocalStorage();
    console.log("📂 LocalStorage'dan yuklangan buyurtmalar:", previousOrders);

    waitForTableToLoad(() => {
        highlightRowsByStatus();
        simulateSearchClick();
    });
});