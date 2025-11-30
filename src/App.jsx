import React, { useEffect, useState, useRef } from "react";

/*
  Media Pembelajaran Diferensiasi — Single-file React component
  Fitur utama (aksesibilitas & diferensiasi):
  - Skip link & landmark ARIA
  - Kontrol ukuran font, spasi baris, kontras tinggi
  - Mode bahasa sederhana (simple language)
  - Tombol Text-to-Speech (Web Speech API)
  - Toggle font 'dyslexia-friendly'
  - Teks alternatif, deskripsi gambar, dan caption video
  - Pemutar video + placeholder untuk Video Bahasa Isyarat
  - Pilihan format materi (teks panjang, ringkasan, gambar, audio)
  - Kuis interaktif sederhana dengan keyboard-only controls
  - Penyimpanan preferensi di localStorage
  - Fokus visual jelas dan semua kontrol keyboard-accessible

  Catatan: Komponen ini menggunakan Tailwind CSS classes.
  Untuk preview: pasang di project CRA/Vite dengan Tailwind, lucide-react dan shadcn jika mau.
*/

// Helper: sample data materi
const LESSONS = [
  {
    id: "matematika-01",
    title: "Pengantar Pecahan (Sederhana)",
    level: "dasar",
    formats: {
      text: `Pecahan adalah cara menulis bagian dari keseluruhan. Contoh: 1/2 berarti satu dari dua bagian yang sama.`,
      summary: `Pecahan menunjukkan bagian-bagian dari sebuah keseluruhan.`,
      imageAlt: "Diagram kue dibagi menjadi 4 bagian; 1 bagian diarsir",
      imageDescription: "Sebuah kue bundar yang dibagi menjadi 4 bagian sama besar; satu bagian diarsir untuk menunjukkan 1/4.",
      videoCaption: "Video singkat: menjelaskan pecahan 1/2 dan 1/4",
    },
  },
  {
    id: "bindo-01",
    title: "Kalimat Sederhana: Subjek dan Predikat",
    level: "dasar",
    formats: {
      text: `Kalimat sederhana terdiri dari subjek dan predikat. Contoh: "Ibu memasak." => Ibu (subjek), memasak (predikat).`,
      summary: `Kalimat: subjek + predikat.`,
      imageAlt: "Ilustrasi ibu sedang memasak di dapur",
      imageDescription: "Seorang ibu dengan panci di kompor, menggambarkan kata kerja memasak.",
      videoCaption: "Video: contoh kalimat sederhana",
    },
  },
];

export default function InclusiveLearningApp() {
  // preferences
  const [fontSize, setFontSize] = useState(() => Number(localStorage.getItem("pref_fontSize")) || 18);
  const [lineHeight, setLineHeight] = useState(() => Number(localStorage.getItem("pref_lineHeight")) || 1.6);
  const [highContrast, setHighContrast] = useState(() => JSON.parse(localStorage.getItem("pref_highContrast")) || false);
  const [dyslexicFont, setDyslexicFont] = useState(() => JSON.parse(localStorage.getItem("pref_dyslexicFont")) || false);
  const [simpleLang, setSimpleLang] = useState(() => JSON.parse(localStorage.getItem("pref_simpleLang")) || false);
  const [darkMode, setDarkMode] = useState(() => JSON.parse(localStorage.getItem("pref_darkMode")) || false);
  const [reducedMotion, setReducedMotion] = useState(() => JSON.parse(localStorage.getItem("pref_reducedMotion")) || false);
  const [voiceSpeed, setVoiceSpeed] = useState(() => Number(localStorage.getItem("pref_voiceSpeed")) || 1);
  const [selectedLesson, setSelectedLesson] = useState(LESSONS[0]);

  // TTS
  const synthRef = useRef(window.speechSynthesis);
  const [speaking, setSpeaking] = useState(false);

  // Quiz state
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [quizFeedback, setQuizFeedback] = useState("");

  useEffect(() => {
    localStorage.setItem("pref_fontSize", fontSize);
  }, [fontSize]);
  useEffect(() => {
    localStorage.setItem("pref_lineHeight", lineHeight);
  }, [lineHeight]);
  useEffect(() => {
    localStorage.setItem("pref_highContrast", JSON.stringify(highContrast));
  }, [highContrast]);
  useEffect(() => {
    localStorage.setItem("pref_dyslexicFont", JSON.stringify(dyslexicFont));
  }, [dyslexicFont]);
  useEffect(() => {
    localStorage.setItem("pref_simpleLang", JSON.stringify(simpleLang));
  }, [simpleLang]);
  useEffect(() => {
    localStorage.setItem("pref_darkMode", JSON.stringify(darkMode));
  }, [darkMode]);
  useEffect(() => {
    localStorage.setItem("pref_reducedMotion", JSON.stringify(reducedMotion));
  }, [reducedMotion]);
  useEffect(() => {
    localStorage.setItem("pref_voiceSpeed", voiceSpeed);
  }, [voiceSpeed]);

  // Accessibility helpers
  function speak(text) {
    if (!("speechSynthesis" in window)) {
      setQuizFeedback("Text-to-Speech tidak didukung di browser ini. Silakan gunakan screen reader.");
      return;
    }
    synthRef.current.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "id-ID";
    utter.rate = voiceSpeed;
    utter.pitch = 1;
    utter.volume = 1;
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => setSpeaking(false);
    utter.onerror = (event) => {
      setSpeaking(false);
      setQuizFeedback("Terjadi kesalahan pada Text-to-Speech. Coba lagi.");
    };
    synthRef.current.speak(utter);
  }

  function stopSpeaking() {
    synthRef.current.cancel();
    setSpeaking(false);
  }

  // Quiz example: for lesson 1
  function submitQuiz() {
    // simple hard-coded question for demo
    const correct = "1/2";
    if (!quizAnswer) {
      setQuizFeedback("Pilih jawaban dulu.");
      return;
    }
    if (quizAnswer === correct) {
      setQuizFeedback("Benar! 1/2 adalah satu dari dua bagian yang sama.");
    } else {
      setQuizFeedback("Kurang tepat. Coba baca materi ringkasan atau dengarkan versi audio.");
    }
  }

  // Render helpers
  function renderContentFor(lesson) {
    const f = lesson.formats;
    const text = simpleLang ? f.summary : f.text;
    return (
      <article
        aria-labelledby={`lesson-title-${lesson.id}`}
        className="prose max-w-none"
        style={{ fontSize: `${fontSize}px`, lineHeight }}
      >
        <h2 id={`lesson-title-${lesson.id}`} className="text-xl font-semibold">
          {lesson.title}
        </h2>
        <p>{text}</p>

        <figure>
          <img
            src={`https://via.placeholder.com/560x315.png?text=${encodeURIComponent(lesson.title)}`}
            alt={f.imageAlt}
            width="560"
            height="315"
            className="border rounded shadow-sm"
          />
          <figcaption className="sr-only">{f.imageDescription}</figcaption>
        </figure>

        <div>
          <h3 className="mt-4 font-medium">Video (dengan subtitle)</h3>
          <video
            controls
            width="560"
            aria-describedby={`video-caption-${lesson.id}`}
            className="rounded"
          >
            <source src="" />
            {/* Placeholder: developer harus mengganti src dengan file video */}
            Browser Anda tidak mendukung tag video.
          </video>
          <p id={`video-caption-${lesson.id}`} className="text-sm mt-1">
            {f.videoCaption} — subtitle disarankan diaktifkan.
          </p>

          <details className="mt-2">
            <summary className="cursor-pointer">Video Bahasa Isyarat (placeholder)</summary>
            <div className="p-3 border rounded mt-2">
              <p>Masukkan video penterjemah IS (Bahasa Isyarat) di sini untuk aksesibilitas penuh.</p>
            </div>
          </details>
        </div>
      </article>
    );
  }

  const getThemeClasses = () => {
    if (highContrast) return "bg-black text-white";
    if (darkMode) return "bg-gray-900 text-gray-100";
    return "bg-gray-50 text-gray-900";
  };

  return (
    <div className={`${getThemeClasses()} min-h-screen transition-colors duration-300 ${reducedMotion ? 'transition-none' : ''}`}>
      {/* Skip link */}
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 bg-yellow-300 p-2 rounded z-50">
        Lewati ke konten utama
      </a>

      <header className="p-4 border-b" role="banner">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold">Media Pembelajaran Inklusif</h1>
            <p className="text-sm">Diferensiasi konten untuk mendukung pembelajaran inklusif — dapat diakses untuk siswa berkebutuhan khusus.</p>
          </div>

          <div className="flex gap-2 items-center">
            <div className="flex items-center gap-1" role="toolbar" aria-label="Pengaturan tampilan">
              <label className="sr-only">Ukuran font</label>
              <button
                onClick={() => setFontSize((s) => Math.max(14, s - 2))}
                className="p-2 rounded focus:outline-none focus:ring"
                aria-label="Kurangi ukuran font"
              >
                A-
              </button>
              <span aria-hidden>{fontSize}px</span>
              <button
                onClick={() => setFontSize((s) => Math.min(36, s + 2))}
                className="p-2 rounded focus:outline-none focus:ring"
                aria-label="Perbesar ukuran font"
              >
                A+
              </button>
            </div>

            <div className="flex items-center gap-1">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={highContrast}
                  onChange={(e) => setHighContrast(e.target.checked)}
                  aria-checked={highContrast}
                  className="focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm">Kontras tinggi</span>
              </label>
            </div>

            <div className="flex items-center gap-1">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={darkMode}
                  onChange={(e) => setDarkMode(e.target.checked)}
                  aria-checked={darkMode}
                  className="focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm">Mode gelap</span>
              </label>
            </div>

            <div className="flex items-center gap-1">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={dyslexicFont}
                  onChange={(e) => setDyslexicFont(e.target.checked)}
                  aria-checked={dyslexicFont}
                  className="focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm">Font ramah disleksia</span>
              </label>
            </div>

            <div className="flex items-center gap-1">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={simpleLang}
                  onChange={(e) => setSimpleLang(e.target.checked)}
                  className="focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm">Bahasa sederhana</span>
              </label>
            </div>

            <div className="flex items-center gap-1">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={reducedMotion}
                  onChange={(e) => setReducedMotion(e.target.checked)}
                  className="focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm">Kurangi animasi</span>
              </label>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium">Kecepatan suara:</label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={voiceSpeed}
                  onChange={(e) => setVoiceSpeed(Number(e.target.value))}
                  className="w-16 focus:ring-2 focus:ring-blue-500"
                  aria-label="Kecepatan bacaan text-to-speech"
                />
                <span className="text-sm w-8">{voiceSpeed}x</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  const text = simpleLang ? selectedLesson.formats.summary : selectedLesson.formats.text;
                  speak(text);
                }}
                className={`px-4 py-2 rounded-lg border-2 font-medium focus:outline-none focus:ring-4 transition-all ${
                  speaking ? 'bg-red-500 text-white border-red-600 hover:bg-red-600' : 'bg-blue-500 text-white border-blue-600 hover:bg-blue-600'
                } ${reducedMotion ? 'transition-none' : ''}`}
                aria-pressed={speaking}
                aria-describedby="tts-help"
              >
                {speaking ? "⏸️ Jeda" : "🔊 Baca"}
              </button>
              <button
                onClick={stopSpeaking}
                className="px-4 py-2 rounded-lg border-2 border-gray-400 bg-gray-200 text-gray-800 hover:bg-gray-300 font-medium focus:outline-none focus:ring-4 focus:ring-gray-300"
                disabled={!speaking}
                aria-label="Hentikan pembacaan"
              >
                ⏹️ Stop
              </button>
            </div>
            <div id="tts-help" className="sr-only">Tekan untuk mendengarkan bacaan materi dengan suara</div>
          </div>
        </div>
      </header>

      <main id="main-content" className="max-w-5xl mx-auto p-6 grid md:grid-cols-3 gap-6" role="main">
        <aside aria-label="Navigasi pelajaran" className="md:col-span-1">
          <div className={`sticky top-6 p-4 rounded-xl shadow-lg border-2 ${
            highContrast ? 'bg-white text-black border-white' : 
            darkMode ? 'bg-gray-800 text-gray-100 border-gray-700' : 
            'bg-white text-gray-900 border-gray-200'
          }`}>
            <h2 className="font-bold text-lg mb-4 border-b pb-2">📚 Daftar Materi</h2>
            <ul className="space-y-3" role="list">
              {LESSONS.map((l, index) => (
                <li key={l.id}>
                  <button
                    onClick={() => setSelectedLesson(l)}
                    className={`w-full text-left p-3 rounded-lg border-2 focus:outline-none focus:ring-4 transition-all ${
                      selectedLesson.id === l.id 
                        ? 'bg-blue-500 text-white border-blue-600 shadow-md' 
                        : highContrast 
                          ? 'bg-gray-200 text-black border-gray-300 hover:bg-gray-100' 
                          : darkMode 
                            ? 'bg-gray-700 text-gray-100 border-gray-600 hover:bg-gray-600' 
                            : 'bg-gray-50 text-gray-900 border-gray-200 hover:bg-gray-100'
                    } ${reducedMotion ? 'transition-none' : ''}`}
                    aria-current={selectedLesson.id === l.id ? "page" : undefined}
                    aria-describedby={`lesson-${l.id}-desc`}
                  >
                    <div className="font-bold flex items-center gap-2">
                      <span className="text-lg">{index + 1}.</span>
                      {l.title}
                    </div>
                    <div className="text-sm opacity-75 mt-1" id={`lesson-${l.id}-desc`}>
                      📊 Level: {l.level} • 🕐 ~5 menit
                    </div>
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-4 border-t pt-3">
              <h3 className="font-medium">Pengaturan Spasi</h3>
              <label className="flex items-center gap-2 mt-2">
                <span className="sr-only">Line height</span>
                <input
                  type="range"
                  min={1}
                  max={2.4}
                  step={0.1}
                  value={lineHeight}
                  onChange={(e) => setLineHeight(Number(e.target.value))}
                />
                <span>{lineHeight.toFixed(1)}</span>
              </label>
            </div>

            <div className="mt-4 border-t pt-3">
              <h3 className="font-medium">Mode Akses</h3>
              <p className="text-sm">Pilih format materi alternatif untuk diferensiasi.</p>
              <div className="mt-2 flex flex-col gap-2">
                <button className="p-2 rounded border focus:outline-none focus:ring">Versi Audio (Download)</button>
                <button className="p-2 rounded border focus:outline-none focus:ring">Versi PDF (Sederhana)</button>
                <button className="p-2 rounded border focus:outline-none focus:ring">Gambaran Visual (Infografis)</button>
              </div>
            </div>
          </div>
        </aside>

        <section className={`md:col-span-2 ${dyslexicFont ? "font-dyslexic" : ""}`} aria-label="Konten utama">
          <div className={`p-6 rounded-xl shadow-lg border-2 ${
            highContrast ? 'bg-white text-black border-white' : 
            darkMode ? 'bg-gray-800 text-gray-100 border-gray-700' : 
            'bg-white text-gray-900 border-gray-200'
          }`} style={{ fontSize: `${fontSize}px` }}>
            {renderContentFor(selectedLesson)}

            <hr className="my-4" />

            <div aria-labelledby="quiz-title" className={`mt-6 p-4 rounded-lg border-2 ${
              darkMode ? 'bg-gray-700 border-gray-600' : 'bg-blue-50 border-blue-200'
            }`}>
              <h3 id="quiz-title" className="font-bold text-lg flex items-center gap-2 mb-3">
                🧠 Kuis Pemahaman
              </h3>
              <p className="text-sm mb-4 opacity-80">
                Pilih jawaban yang benar untuk materi ini. Gunakan keyboard (Tab + Space/Enter) untuk navigasi.
              </p>

              <div className={`p-4 rounded-lg border-2 mb-4 ${
                darkMode ? 'bg-gray-600 border-gray-500' : 'bg-white border-gray-300'
              }`}>
                <p className="font-medium mb-3">📝 Soal: Jika sebuah kue dibagi menjadi dua bagian yang sama besar, berapa nilai satu bagiannya?</p>
                
                <fieldset className="space-y-3" onChange={(e) => setQuizAnswer(e.target.value)}>
                  <legend className="sr-only">Pilihan jawaban untuk pertanyaan pecahan</legend>
                  <div>
                    <label className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      quizAnswer === '1/2' 
                        ? 'bg-blue-500 text-white border-blue-600 shadow-md' 
                        : darkMode 
                          ? 'bg-gray-700 text-gray-100 border-gray-600 hover:bg-gray-600' 
                          : 'bg-gray-50 text-gray-900 border-gray-200 hover:bg-gray-100'
                    } ${reducedMotion ? 'transition-none' : ''}`}>
                      <input 
                        type="radio" 
                        name="q1" 
                        value="1/2" 
                        className="w-4 h-4 focus:ring-2 focus:ring-blue-500"
                        aria-describedby="option-1-desc"
                      />
                      <span className="font-medium text-lg">1/2</span>
                      <span id="option-1-desc" className="text-sm opacity-75">(Satu per dua)</span>
                    </label>
                  </div>
                  <div>
                    <label className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      quizAnswer === '1/3' 
                        ? 'bg-blue-500 text-white border-blue-600 shadow-md' 
                        : darkMode 
                          ? 'bg-gray-700 text-gray-100 border-gray-600 hover:bg-gray-600' 
                          : 'bg-gray-50 text-gray-900 border-gray-200 hover:bg-gray-100'
                    } ${reducedMotion ? 'transition-none' : ''}`}>
                      <input 
                        type="radio" 
                        name="q1" 
                        value="1/3" 
                        className="w-4 h-4 focus:ring-2 focus:ring-blue-500"
                        aria-describedby="option-2-desc"
                      />
                      <span className="font-medium text-lg">1/3</span>
                      <span id="option-2-desc" className="text-sm opacity-75">(Satu per tiga)</span>
                    </label>
                  </div>
                  <div>
                    <label className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                      quizAnswer === '1/4' 
                        ? 'bg-blue-500 text-white border-blue-600 shadow-md' 
                        : darkMode 
                          ? 'bg-gray-700 text-gray-100 border-gray-600 hover:bg-gray-600' 
                          : 'bg-gray-50 text-gray-900 border-gray-200 hover:bg-gray-100'
                    } ${reducedMotion ? 'transition-none' : ''}`}>
                      <input 
                        type="radio" 
                        name="q1" 
                        value="1/4" 
                        className="w-4 h-4 focus:ring-2 focus:ring-blue-500"
                        aria-describedby="option-3-desc"
                      />
                      <span className="font-medium text-lg">1/4</span>
                      <span id="option-3-desc" className="text-sm opacity-75">(Satu per empat)</span>
                    </label>
                  </div>
                </fieldset>
              </div>

              <div className="flex flex-wrap gap-3">
                <button 
                  onClick={submitQuiz} 
                  className="px-6 py-3 bg-green-500 text-white rounded-lg border-2 border-green-600 font-bold hover:bg-green-600 focus:outline-none focus:ring-4 focus:ring-green-300 transition-all"
                  aria-describedby="submit-help"
                >
                  ✓ Kirim Jawaban
                </button>
                <button
                  onClick={() => {
                    setQuizAnswer(null);
                    setQuizFeedback("");
                    const inputs = document.getElementsByName("q1");
                    inputs.forEach && inputs.forEach((i) => (i.checked = false));
                  }}
                  className="px-6 py-3 bg-yellow-500 text-white rounded-lg border-2 border-yellow-600 font-bold hover:bg-yellow-600 focus:outline-none focus:ring-4 focus:ring-yellow-300 transition-all"
                >
                  🔄 Reset
                </button>
                <button
                  onClick={() => speak("Soal: Jika sebuah kue dibagi menjadi dua bagian yang sama besar, berapa nilai satu bagiannya? Pilihan: A. satu per dua, B. satu per tiga, C. satu per empat")}
                  className="px-6 py-3 bg-purple-500 text-white rounded-lg border-2 border-purple-600 font-bold hover:bg-purple-600 focus:outline-none focus:ring-4 focus:ring-purple-300 transition-all"
                >
                  🔊 Baca Soal
                </button>
              </div>
              <div id="submit-help" className="sr-only">Kirim jawaban yang sudah dipilih untuk mendapat feedback</div>

              {quizFeedback && (
                <div 
                  className={`mt-4 p-4 rounded-lg border-2 font-medium ${
                    quizFeedback.includes('Benar') 
                      ? 'bg-green-100 text-green-800 border-green-300' 
                      : 'bg-red-100 text-red-800 border-red-300'
                  }`} 
                  role="status" 
                  aria-live="polite"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">
                      {quizFeedback.includes('Benar') ? '✅' : '❌'}
                    </span>
                    <span>{quizFeedback}</span>
                  </div>
                  <button
                    onClick={() => speak(quizFeedback)}
                    className="mt-2 px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  >
                    🔊 Baca feedback
                  </button>
                </div>
              )}
            </div>
          </div>

          <footer className="mt-4 text-sm text-gray-600">
            <p>Catatan: Ganti placeholder video dengan rekaman guru atau video Bahasa Isyarat untuk akses maksimal.</p>
          </footer>
        </section>
      </main>

      {/* Enhanced styles for better accessibility */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap');
        
        @font-face {
          font-family: 'OpenDyslexicFallback';
          src: local('Atkinson Hyperlegible'), local('Comic Sans MS'), local('Arial');
        }
        
        .font-dyslexic { 
          font-family: 'Atkinson Hyperlegible', 'OpenDyslexicFallback', system-ui, -apple-system, "Segoe UI", Roboto, 'Helvetica Neue', Arial; 
          letter-spacing: 0.12em;
          word-spacing: 0.16em;
        }

        /* Enhanced focus indicators */
        :focus { outline: none; }
        .focus\:outline-none:focus { outline: none; }
        .focus\:ring:focus { box-shadow: 0 0 0 3px rgba(99,102,241,0.3); }
        .focus\:ring-2:focus { box-shadow: 0 0 0 2px rgba(99,102,241,0.5); }
        .focus\:ring-4:focus { box-shadow: 0 0 0 4px rgba(99,102,241,0.3); }
        .focus\:ring-blue-300:focus { box-shadow: 0 0 0 4px rgba(147,197,253,0.5); }
        .focus\:ring-blue-500:focus { box-shadow: 0 0 0 2px rgba(59,130,246,0.5); }
        .focus\:ring-green-300:focus { box-shadow: 0 0 0 4px rgba(134,239,172,0.5); }
        .focus\:ring-yellow-300:focus { box-shadow: 0 0 0 4px rgba(253,224,71,0.5); }
        .focus\:ring-purple-300:focus { box-shadow: 0 0 0 4px rgba(196,181,253,0.5); }
        .focus\:ring-gray-300:focus { box-shadow: 0 0 0 4px rgba(209,213,219,0.5); }

        /* High contrast mode improvements */
        .bg-black input[type="checkbox"] {
          filter: invert(1) contrast(2);
        }
        
        .bg-black input[type="radio"] {
          filter: invert(1) contrast(2);
        }
        
        .bg-black input[type="range"] {
          filter: invert(1) contrast(1.5);
        }

        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .transition-all {
            transition: none !important;
          }
          .transition-colors {
            transition: none !important;
          }
        }

        /* Print-friendly styles */
        @media print { 
          body { 
            background: white !important; 
            color: black !important;
          }
          .bg-blue-500, .bg-green-500, .bg-yellow-500, .bg-purple-500 {
            background: #e5e7eb !important;
            color: black !important;
            border: 2px solid #374151 !important;
          }
        }

        /* Better button hover states for accessibility */
        button:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        
        button:active {
          transform: translateY(0);
        }
        
        .transition-none button:hover {
          transform: none !important;
        }
        
        /* Skip link styling */
        .sr-only:focus {
          position: absolute;
          width: auto;
          height: auto;
          padding: 0.5rem;
          margin: 0;
          overflow: visible;
          clip: auto;
          white-space: normal;
          background: #fef3c7;
          color: #92400e;
          border: 2px solid #f59e0b;
          border-radius: 0.375rem;
          font-weight: bold;
          z-index: 50;
        }
      `}</style>
    </div>
  );
}
