// let time1 = document.querySelector('#time1');
// let time2 = document.querySelector('#time2');
// let startBtn = document.querySelector('.btn');

// startBtn.addEventListener('click', () => {
//     let fromVal = parseInt(time1.value);
//     let toVal = parseInt(time2.value);

//     if (isNaN(fromVal) || isNaN(toVal) || fromVal < 0 || toVal < 0 || fromVal >= toVal) {
//         console.error("❌ Noto‘g‘ri vaqt oralig‘i!");
//         return;
//     }

//     stopAutoClick = false;

//     const randomDelay = Math.floor(Math.random() * (toVal - fromVal + 1)) + fromVal;

//     console.log(`⏱ ${randomDelay} ms ichida Search tugmasi bosiladi...`);

//     setTimeout(() => {
//         simulateSearchClick();
//     }, randomDelay);
// });
