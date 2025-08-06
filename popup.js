document.getElementById("startBtn").addEventListener("click", () => {
    const fromValue = parseFloat(document.getElementById("from").value.replace(',', '.'));
    const toValue = parseFloat(document.getElementById("to").value.replace(',', '.'));

    if (isNaN(fromValue) || isNaN(toValue) || fromValue >= toValue) {
        alert("Iltimos, to‘g‘ri vaqt oralig‘i kiriting!");
        return;
    }

    chrome.storage.local.set({ refreshFrom: fromValue, refreshTo: toValue, startAuto: true }, () => {
        console.log("✅ Interval saqlandi:", fromValue, toValue);
        window.close(); // popup yopiladi
    });
});