// Data kalimat untuk tes
const testSentences = [
    "Kecerdasan buatan dan pembelajaran mesin adalah teknologi masa depan yang mengubah dunia.",
    "Web responsif memastikan aplikasi terlihat baik di semua perangkat, termasuk ponsel dan tablet.",
    "JavaScript adalah bahasa pemrograman yang digunakan untuk membuat situs web interaktif dan dinamis.",
    "Semangat yang kuat dan ketekunan adalah kunci utama untuk mencapai kesuksesan yang berkelanjutan.",
    "Menguasai teknik mengetik sepuluh jari akan sangat meningkatkan produktivitas harian Anda."
];

// Elemen DOM
const textToTypeEl = document.getElementById('text-to-type');
const userInputEl = document.getElementById('user-input');
const startResetBtn = document.getElementById('start-reset-btn');
const wpmResultEl = document.getElementById('wpm-result');
const accuracyResultEl = document.getElementById('accuracy-result');
const errorCountEl = document.getElementById('error-count');

// Variabel Status
let currentSentence = '';
let startTime = 0;
let totalErrors = 0;
let timerId = null;
let isTypingStarted = false;

// Fungsi untuk memilih dan menampilkan kalimat
function loadNewSentence() {
    const randomIndex = Math.floor(Math.random() * testSentences.length);
    currentSentence = testSentences[randomIndex];
    
    // Pecah kalimat menjadi span untuk setiap karakter agar mudah diwarnai
    textToTypeEl.innerHTML = currentSentence.split('').map((char, index) => {
        // Tambahkan kelas 'current' ke karakter pertama untuk highlight
        return `<span class="${index === 0 ? 'current' : ''}">${char}</span>`;
    }).join('');
}

// Fungsi untuk me-reset dan memulai tes
function startTest() {
    // Reset variabel
    totalErrors = 0;
    startTime = 0;
    isTypingStarted = false;
    clearTimeout(timerId); // Hentikan timer jika ada
    
    // Reset tampilan
    userInputEl.value = '';
    userInputEl.disabled = false;
    userInputEl.focus();
    wpmResultEl.textContent = '0';
    accuracyResultEl.textContent = '100%';
    errorCountEl.textContent = '0';
    startResetBtn.textContent = 'Mulai Ulang';
    
    loadNewSentence();
}

// Fungsi yang dipanggil setiap kali pengguna mengetik
function handleInput() {
    if (!isTypingStarted) {
        // Mulai timer saat karakter pertama diketik
        startTime = new Date().getTime();
        isTypingStarted = true;
    }

    const typedText = userInputEl.value;
    const targetChars = currentSentence.split('');
    const typedChars = typedText.split('');
    let correctChars = 0;
    let errors = 0;
    let finished = false;

    // Iterasi untuk membandingkan dan mewarnai karakter
    textToTypeEl.innerHTML = targetChars.map((targetChar, index) => {
        const typedChar = typedChars[index];
        let className = '';

        if (typedChar == null) {
            // Karakter belum diketik
            if (index === typedChars.length) {
                className = 'current'; // Highlight posisi saat ini
            }
        } else if (typedChar === targetChar) {
            // Karakter benar
            className = 'correct';
            correctChars++;
        } else {
            // Karakter salah
            className = 'incorrect';
            errors++;
        }
        
        return `<span class="${className}">${targetChar}</span>`;
    }).join('');

    // Perbarui jumlah kesalahan yang terlihat
    totalErrors = errors;
    errorCountEl.textContent = totalErrors;

    // Cek apakah tes selesai
    if (typedText.length === currentSentence.length) {
        finished = true;
        endTest();
    }

    // Jika belum selesai, hitung WPM dan Akurasi secara real-time
    if (!finished) {
        calculateResults(correctChars);
    }
}

// Fungsi untuk mengakhiri tes dan menampilkan hasil akhir
function endTest() {
    clearTimeout(timerId); // Pastikan timer berhenti
    userInputEl.disabled = true; // Nonaktifkan input
    startResetBtn.textContent = 'Mulai Baru'; // Ubah tombol

    const typedText = userInputEl.value;
    const targetChars = currentSentence.split('');
    let correctChars = 0;

    // Hitung ulang karakter benar untuk hasil akhir
    for (let i = 0; i < typedText.length; i++) {
        if (typedText[i] === targetChars[i]) {
            correctChars++;
        }
    }
    
    calculateResults(correctChars, true);
}

// Fungsi menghitung WPM dan Akurasi
function calculateResults(correctChars, isFinal = false) {
    const endTime = new Date().getTime();
    const elapsedTimeSeconds = (endTime - startTime) / 1000;
    
    if (elapsedTimeSeconds <= 0) return; // Hindari pembagian nol

    // Total karakter yang diketik
    const totalCharsTyped = isFinal ? currentSentence.length : userInputEl.value.length;

    // 1 Kata (Word) dianggap 5 karakter (standar WPM)
    const totalWordsTyped = totalCharsTyped / 5; 

    // WPM: (Total Kata / Total Menit)
    const wpm = Math.round((totalWordsTyped / (elapsedTimeSeconds / 60)));
    
    // Akurasi: (Karakter Benar / Total Karakter Yang Diharapkan) * 100
    const accuracy = ((correctChars / currentSentence.length) * 100).toFixed(1);
    
    wpmResultEl.textContent = wpm < 0 ? 0 : wpm; // Pastikan WPM tidak negatif
    accuracyResultEl.textContent = (accuracy < 0 ? 0 : accuracy) + '%';
}

// Event Listeners
userInputEl.addEventListener('input', handleInput);
startResetBtn.addEventListener('click', startTest);

// Inisialisasi aplikasi saat dimuat
window.onload = startTest;