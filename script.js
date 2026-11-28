
// Μεταβλητές

let remaining = 5;
let microphone = null;
let audioContext = null;
let analyser = null;
let animation = null;
let listening = false;
let micVersion = 0;

let celebrationTimer = null;
let celebrationEnd = null;


// =================================
// 1. ΣΒΗΣΙΜΟ ΚΕΡΙΟΥ
// =================================

function blow(candle) {

    // Αν είναι ήδη σβησμένο, δεν κάνουμε τίποτα

    if (!candle || candle.classList.contains("out")) {
        return;
    }

    // Σβήνουμε τη φλόγα

    candle.classList.add("out");

    remaining--;

    document.getElementById("counter").textContent =
        "Απομένουν " + remaining + " κεράκια";

    // Αν έσβησαν όλα

    if (remaining === 0) {
        celebrate();
    }
}


// =================================
// 2. ΕΚΠΛΗΞΗ ΓΕΝΕΘΛΙΩΝ
// =================================

function celebrate() {

    stopMicrophone();

    document.getElementById("counter").textContent =
        "Τα έσβησες όλα! 🎉";

    document.getElementById("instructions").textContent =
        "Η ευχή σου να πραγματοποιηθεί!";

    document.getElementById("surprise").hidden = false;

    startFireworks();
}


// =================================
// 3. ΕΝΕΡΓΟΠΟΙΗΣΗ ΜΙΚΡΟΦΩΝΟΥ
// =================================

async function startMicrophone() {

    if (remaining === 0) {
        return;
    }

    if (listening) {
        stopMicrophone();

        document.getElementById("instructions").textContent =
            "Το μικρόφωνο έκλεισε.";

        return;
    }

    listening = true;

    const version = ++micVersion;

    try {

        document.getElementById("instructions").textContent =
            "Ενεργοποίηση μικροφώνου...";

        // Ζητάμε άδεια μικροφώνου

        const stream =
            await navigator.mediaDevices.getUserMedia({
                audio: {
                    noiseSuppression: false,
                    echoCancellation: false,
                    autoGainControl: false
                }
            });

        if (version !== micVersion) {
            stream.getTracks().forEach(track => track.stop());
            return;
        }

        microphone = stream;

        const AudioClass =
            window.AudioContext || window.webkitAudioContext;

        audioContext = new AudioClass();

        await audioContext.resume();

        if (version !== micVersion) {
            return;
        }

        analyser = audioContext.createAnalyser();

        analyser.fftSize = 1024;

        const source =
            audioContext.createMediaStreamSource(microphone);

        source.connect(analyser);

        document.getElementById("instructions").textContent =
            "Φύσηξε κοντά στο μικρόφωνο!";

        document.getElementById("micButton").textContent =
            "■ Κλείσιμο μικροφώνου";

        detectSound();

    } catch (error) {

        if (version !== micVersion) {
            return;
        }

        stopMicrophone();

        document.getElementById("instructions").textContent =
            "Δεν ήταν δυνατή η πρόσβαση στο μικρόφωνο.";

        console.error(error);
    }
}


// =================================
// 4. ΑΝΙΧΝΕΥΣΗ ΦΥΣΗΜΑΤΟΣ
// =================================

let lastBlow = 0;

function detectSound() {

    if (!listening || remaining === 0) {
        return;
    }

    const data = new Uint8Array(analyser.fftSize);

    analyser.getByteTimeDomainData(data);

    let sum = 0;

    for (let i = 0; i < data.length; i++) {

        const value = (data[i] - 128) / 128;

        sum += value * value;
    }

    const volume = Math.sqrt(sum / data.length);

    const now = Date.now();

    // Ευαισθησία μικροφώνου

    if (volume > 0.025 && now - lastBlow > 350) {

        const candle =
            document.querySelector(".candle:not(.out)");

        blow(candle);

        lastBlow = now;
    }

    if (listening && remaining > 0) {

        animation = requestAnimationFrame(detectSound);
    }
}


// =================================
// 5. ΚΛΕΙΣΙΜΟ ΜΙΚΡΟΦΩΝΟΥ
// =================================

function stopMicrophone() {

    listening = false;

    micVersion++;

    cancelAnimationFrame(animation);

    if (microphone) {

        microphone.getTracks().forEach(track => {
            track.stop();
        });

        microphone = null;
    }

    if (audioContext) {

        audioContext.close().catch(() => {});

        audioContext = null;
    }

    document.getElementById("micButton").textContent =
        "🎤 Φύσηξε τα κεράκια";
}


// =================================
// 6. ΔΗΜΙΟΥΡΓΙΑ ΠΥΡΟΤΕΧΝΗΜΑΤΩΝ
// =================================

function createFirework() {

    const effects = document.getElementById("effects");

    const x = window.innerWidth *
        (0.15 + Math.random() * 0.7);

    const y = window.innerHeight *
        (0.1 + Math.random() * 0.6);

    const color = Math.floor(Math.random() * 360);

    for (let i = 0; i < 65; i++) {

        const spark = document.createElement("div");

        spark.className = "spark";

        spark.style.left = x + "px";
        spark.style.top = y + "px";

        spark.style.background =
            `hsl(${color}, 100%, 65%)`;

        spark.style.boxShadow =
            `0 0 8px hsl(${color}, 100%, 65%)`;

        const angle = Math.random() * Math.PI * 2;

        const distance = 40 + Math.random() * 150;

        spark.style.setProperty(
            "--x",
            Math.cos(angle) * distance + "px"
        );

        spark.style.setProperty(
            "--y",
            Math.sin(angle) * distance + "px"
        );

        effects.appendChild(spark);

        setTimeout(() => {
            spark.remove();
        }, 1600);
    }
}


// =================================
// 7. ΚΙΝΟΥΜΕΝΕΣ ΚΑΡΔΙΕΣ
// =================================

function createHeart() {

    const heart = document.createElement("div");

    heart.className = "heart";

    heart.textContent = "❤️";

    heart.style.left =
        Math.random() * 100 + "%";

    document.getElementById("effects")
        .appendChild(heart);

    setTimeout(() => {
        heart.remove();
    }, 4100);
}


// =================================
// 8. ΕΝΑΡΞΗ ΠΥΡΟΤΕΧΝΗΜΑΤΩΝ
// =================================

function startFireworks() {

    clearInterval(celebrationTimer);
    clearTimeout(celebrationEnd);

    createFirework();
    createHeart();

    celebrationTimer = setInterval(() => {

        createFirework();
        createHeart();

    }, 400);

    // Σταματούν μετά από 12 δευτερόλεπτα

    celebrationEnd = setTimeout(() => {

        clearInterval(celebrationTimer);

    }, 12000);
}


// =================================
// 9. ΕΠΑΝΕΚΚΙΝΗΣΗ
// =================================

function resetCake() {

    stopMicrophone();

    clearInterval(celebrationTimer);
    clearTimeout(celebrationEnd);

    document.getElementById("effects").innerHTML = "";

    const candles = document.querySelectorAll(".candle");

    candles.forEach(candle => {

        candle.classList.remove("out");

    });

    remaining = candles.length;

    lastBlow = 0;

    document.getElementById("counter").textContent =
        "Απομένουν " + remaining + " κεράκια";

    document.getElementById("instructions").textContent =
        "Κάνε μια ευχή και σβήσε τα κεράκια!";

    document.getElementById("surprise").hidden = true;
}
