// Theme Toggle
const themeToggle = document.getElementById('themeToggle');
const body = document.body;
themeToggle.addEventListener('click', () => {
    body.dataset.theme = body.dataset.theme === 'dark' ? 'light' : 'dark';
    themeToggle.textContent = body.dataset.theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
});

// Voice Conversion
const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
recognition.lang = 'en-US';
recognition.interimResults = false;

document.getElementById('startVoice').addEventListener('click', () => {
    recognition.start();
});

recognition.onresult = (event) => {
    const text = event.results[0][0].transcript;
    document.getElementById('voiceText').textContent = text;
};

const convertVoiceBtn = document.getElementById('convertVoice');
const voiceType = document.getElementById('voiceType');
const audioPlayer = document.getElementById('audioPlayer');

convertVoiceBtn.addEventListener('click', async () => {
    const text = document.getElementById('voiceText').textContent;
    if (!text) return alert('Record voice first!');

    try {
        const response = await fetch('/api/voice-convert', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, voiceType: voiceType.value })
        });
        const data = await response.json();
        audioPlayer.src = data.audioUrl; // Mock: In real, play generated audio
        audioPlayer.play(); // Use Web Speech Synthesis for TTS fallback
        if (!data.audioUrl) {
            const utterance = new SpeechSynthesisUtterance(data.text);
            speechSynthesis.speak(utterance);
        }
    } catch (err) {
        console.error('Voice conversion error:', err);
    }
});

// Image Processing
const imageUpload = document.getElementById('imageUpload');
const processImageBtn = document.getElementById('processImage');
const originalImg = document.getElementById('originalImg');
const processedImg = document.getElementById('processedImg');

imageUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) originalImg.src = URL.createObjectURL(file);
});

processImageBtn.addEventListener('click', async () => {
    const file = imageUpload.files[0];
    if (!file) return alert('Upload image first!');

    const formData = new FormData();
    formData.append('image', file);

    try {
        const response = await fetch('/api/image-process', {
            method: 'POST',
            body: formData
        });
        const data = await response.json();

        originalImg.src = data.original;
        // Mock processing: Apply canvas filter (fast, client-side)
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            // Mock AI: Grayscale filter
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < imageData.data.length; i += 4) {
                const avg = (imageData.data[i] + imageData.data[i + 1] + imageData.data[i + 2]) / 3;
                imageData.data[i] = avg;
                imageData.data[i + 1] = avg;
                imageData.data[i + 2] = avg;
            }
            ctx.putImageData(imageData, 0, 0);
            processedImg.src = canvas.toDataURL();
        };
        img.src = data.original;
    } catch (err) {
        console.error('Image processing error:', err);
    }
});

// Video Making
const videoText = document.getElementById('videoText');
const videoImages = document.getElementById('videoImages');
const makeVideoBtn = document.getElementById('makeVideo');
const videoPlayer = document.getElementById('videoPlayer');

makeVideoBtn.addEventListener('click', async () => {
    const text = videoText.value;
    const files = videoImages.files;
    if (!text && files.length === 0) return alert('Add text or images!');

    const images = Array.from(files).map(f => URL.createObjectURL(f));

    try {
        const response = await fetch('/api/video-make', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, images: images.join(',') })
        });
        const data = await response.json();

        // Mock video: Animate canvas and record (fast, ~500ms)
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 640;
        canvas.height = 480;
        const stream = canvas.captureStream(30); // 30 FPS
        const recorder = new MediaRecorder(stream);
        const chunks = [];

        recorder.ondataavailable = (e) => chunks.push(e.data);
        recorder.onstop = () => {
            const blob = new Blob(chunks, { type: 'video/mp4' });
            videoPlayer.src = URL.createObjectURL(blob);
        };

        // Mock animation: Draw text/images
        let frame = 0;
        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'white';
            ctx.fillText(text, 50, 50 + frame % 100); // Animate text
            if (images[0]) {
                const img = new Image();
                img.src = images[0];
                ctx.drawImage(img, 0, 100, 200, 200);
            }
            frame++;
            if (frame < 180) requestAnimationFrame(animate); // 6s video
            else recorder.stop();
        };

        recorder.start();
        animate();
    } catch (err) {
        console.error('Video making error:', err);
    }
});