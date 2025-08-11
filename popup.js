document.querySelector('.start-btn').addEventListener('click', async () => {
    const time1 = document.querySelector("#time1")
    const time2 = document.querySelector("#time2")

    let tabTime1 = Number(time1.value)
    let tabTime2 = Number(time2.value)

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    chrome.tabs.sendMessage(tab.id, {
        action: "sendTimes",
        from: tabTime1,
        to: tabTime2
    })

})