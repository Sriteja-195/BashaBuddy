
const words = [
  { word: "Algorithm", te: "క్రమసూత్రం", hi: "कलन विधि", ta: "படிமுறை", meaning: "A step-by-step method to solve a problem." },
  { word: "Variable", te: "చరరాశి", hi: "चर", ta: "மாறி", meaning: "A named place to store a value." },
  { word: "Database", te: "డేటాబేస్", hi: "डेटाबेस", ta: "தரவுத்தளம்", meaning: "An organized collection of information." },
  { word: "Network", te: "నెట్‌వర్క్", hi: "नेटवर्क", ta: "வலையமைப்பு", meaning: "Connected computers that share information." },
  { word: "Function", te: "ఫంక్షన్", hi: "फलन", ta: "செயற்கூறு", meaning: "A reusable block of code." },
  { word: "Debugging", te: "లోపాల గుర్తింపు", hi: "त्रुटि सुधार", ta: "பிழைத்திருத்தம்", meaning: "Finding and fixing errors in a program." },
  { word: "Encryption", te: "గుప్తీకరణ", hi: "कूटलेखन", ta: "குறியாக்கம்", meaning: "Protecting information by converting it into a coded form." },
  { word: "Interface", te: "అంతర్ముఖం", hi: "इंटरफ़ेस", ta: "இடைமுகம்", meaning: "A point where a user interacts with a system." },
  { word: "Cloud Computing", te: "క్లౌడ్ కంప్యూటింగ్", hi: "क्लाउड कंप्यूटिंग", ta: "மேகக் கணினி", meaning: "Using computing services over the internet." },
  { word: "Hardware", te: "హార్డ్‌వేర్", hi: "हार्डवेयर", ta: "வன்பொருள்", meaning: "Physical parts of a computer." },
  { word: "Software", te: "సాఫ్ట్‌వేర్", hi: "सॉफ़्टवेयर", ta: "மென்பொருள்", meaning: "Programs and instructions used by a computer." },
  { word: "Compiler", te: "కంపైలర్", hi: "कंपाइलर", ta: "தொகுப்பி", meaning: "A tool that translates source code." },
  { word: "Operating System", te: "ఆపరేటింగ్ సిస్టమ్", hi: "ऑपरेटिंग सिस्टम", ta: "இயக்க முறைமை", meaning: "Software that manages a computer." },
  { word: "Cybersecurity", te: "సైబర్ భద్రత", hi: "साइबर सुरक्षा", ta: "இணையப் பாதுகாப்பு", meaning: "Protecting computers and information from digital threats." },
  { word: "Artificial Intelligence", te: "కృత్రిమ మేధస్సు", hi: "कृत्रिम बुद्धिमत्ता", ta: "செயற்கை நுண்ணறிவு", meaning: "Technology that performs tasks associated with human intelligence." }
];

const $ = id => document.getElementById(id);

function readData(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

function writeData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function language() {
  return readData("linguoraLanguage", "en");
}

function getMeaning(item) {
  if (language() === "te") return item.te;
  if (language() === "hi") return item.hi;
  if (language() === "ta") return item.ta;
  return item.meaning;
}

function getLearned() {
  return readData("linguoraLearned", []);
}

function speakWord(word) {
  if (!window.speechSynthesis) {
    alert("Audio is not supported in this browser.");
    return;
  }

  speechSynthesis.cancel();

  const message = new SpeechSynthesisUtterance(word);
  message.lang = "en-US";
  message.rate = 0.85;

  speechSynthesis.speak(message);
}

// LANGUAGE SELECTOR
function setupLanguage() {
  const selector = $("languageSelect");
  if (!selector) return;

  selector.value = language();

  selector.addEventListener("change", () => {
    writeData("linguoraLanguage", selector.value);
    renderVocabulary();
    renderPractice();
  });
}

// VOCABULARY PAGE
function renderVocabulary(search = "") {
  const grid = $("vocabularyGrid");
  if (!grid) return;

  const learned = getLearned();

  const filtered = words.filter(item =>
    item.word.toLowerCase().includes(search.toLowerCase())
  );

  if ($("wordCount")) {
    $("wordCount").textContent = filtered.length + " words available";
  }

  grid.innerHTML = "";

  filtered.forEach(item => {
    const card = document.createElement("article");
    card.className = "word-card";

    const heading = document.createElement("h3");
    heading.textContent = item.word;

    const meaning = document.createElement("p");
    meaning.className = "word-translation";
    meaning.textContent = getMeaning(item);

    const description = document.createElement("p");
    description.textContent = item.meaning;

    const audioButton = document.createElement("button");
    audioButton.className = "btn secondary";
    audioButton.textContent = "🔊 Listen";
    audioButton.addEventListener("click", () => speakWord(item.word));

    const learnButton = document.createElement("button");
    learnButton.className = "btn primary";

    function updateLearnButton() {
      learnButton.textContent = getLearned().includes(item.word)
        ? "✓ Learned"
        : "Mark as learned";
    }

    updateLearnButton();

    learnButton.addEventListener("click", () => {
      const current = getLearned();

      if (current.includes(item.word)) {
        alert("You have already learned this word!");
        return;
      }

      current.push(item.word);
      writeData("linguoraLearned", current);

      const todayKey = new Date().toLocaleDateString();
      let daily = readData("linguoraToday", {
        date: todayKey,
        count: 0
      });

      if (daily.date !== todayKey) {
        daily = { date: todayKey, count: 0 };
      }

      daily.count = Math.min(5, daily.count + 1);
      writeData("linguoraToday", daily);

      updateLearnButton();
      updateProgress();
      alert(item.word + " added to your learned words!");
    });

    card.append(heading, meaning, description, audioButton, learnButton);
    grid.appendChild(card);
  });

  if (filtered.length === 0) {
    grid.textContent = "No matching words found.";
  }
}

// PRONUNCIATION PAGE
function renderPractice() {
  const selector = $("practiceWord");
  if (!selector) return;

  const previous = selector.value;

  if (!selector.dataset.ready) {
    selector.innerHTML = "";

    words.forEach(item => {
      const option = document.createElement("option");
      option.value = item.word;
      option.textContent = item.word;
      selector.appendChild(option);
    });

    selector.dataset.ready = "true";
  }

  if (words.some(item => item.word === previous)) {
    selector.value = previous;
  }

  const item = words.find(w => w.word === selector.value) || words[0];

  $("targetWord").textContent = item.word;
  $("targetMeaning").textContent = getMeaning(item);
}

function similarity(first, second) {
  const a = first.toLowerCase().trim();
  const b = second.toLowerCase().trim();

  if (!a || !b) return 0;

  const row = Array.from({ length: b.length + 1 }, (_, i) => i);

  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;

    for (let j = 1; j <= b.length; j++) {
      const old = row[j];

      row[j] = Math.min(
        row[j] + 1,
        row[j - 1] + 1,
        previous + (a[i - 1] === b[j - 1] ? 0 : 1)
      );

      previous = old;
    }
  }

  return Math.max(0, Math.round(
    (1 - row[b.length] / Math.max(a.length, b.length)) * 100
  ));
}

function startSpeaking() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    $("speechStatus").textContent =
      "Speech recognition is not supported. Please use Google Chrome.";
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.continuous = false;

  $("speechStatus").textContent = "Listening... Please speak.";
  $("matchScore").textContent = "--";

  recognition.onresult = event => {
    const spoken = event.results[0][0].transcript;
    const target = $("practiceWord").value;
    const score = similarity(spoken, target);

    $("spokenText").textContent = "You said: " + spoken;
    $("matchScore").textContent = score + "%";
    $("speechStatus").textContent =
      score >= 75 ? "Good job! Keep practising." : "Try again after listening.";

    if (score >= 75) {
      $("speechStatus").textContent += " Word marked as learned.";
      const current = getLearned();

      if (!current.includes(target)) {
        current.push(target);
        writeData("linguoraLearned", current);

        const todayKey = new Date().toLocaleDateString();
        let daily = readData("linguoraToday", {
          date: todayKey,
          count: 0
        });

        if (daily.date !== todayKey) daily = { date: todayKey, count: 0 };
        daily.count = Math.min(5, daily.count + 1);
        writeData("linguoraToday", daily);
      }

      updateProgress();
    }
  };

  recognition.onerror = event => {
    $("speechStatus").textContent =
      "Microphone error: " + event.error + ". Check microphone permission.";
  };

  recognition.start();
}

// QUIZ PAGE
const questions = [
  {
    q: "What does Algorithm mean?",
    options: ["Step-by-step method", "Computer screen", "Storage device", "Network cable"],
    answer: 0
  },
  {
    q: "What is a Variable?",
    options: ["Printer", "Named place to store a value", "Virus", "Internet"],
    answer: 1
  },
  {
    q: "What is a Database?",
    options: ["Keyboard", "Monitor", "Organized collection of information", "Mouse"],
    answer: 2
  },
  {
    q: "What is Debugging?",
    options: ["Sending email", "Finding and fixing code errors", "Printing", "Browsing"],
    answer: 1
  },
  {
    q: "What is Hardware?",
    options: ["Physical computer parts", "Computer program", "Website", "Language"],
    answer: 0
  }
];

let questionIndex = 0;
let score = 0;
let answered = false;

function showQuestion() {
  if (!$("questionText")) return;

  const q = questions[questionIndex];
  answered = false;

  $("questionNumber").textContent =
    `Question ${questionIndex + 1} of ${questions.length}`;
  $("quizScore").textContent = "Score: " + score;
  $("questionText").textContent = q.q;
  $("quizFeedback").textContent = "";
  $("quizProgress").style.width =
    (questionIndex / questions.length * 100) + "%";
  $("nextQuestion").disabled = true;

  const options = $("quizOptions");
  options.innerHTML = "";

  q.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.className = "quiz-option";
    button.textContent = option;

    button.addEventListener("click", () => {
      if (answered) return;
      answered = true;

      const buttons = options.querySelectorAll("button");

      buttons.forEach((b, i) => {
        b.disabled = true;
        if (i === q.answer) b.classList.add("correct");
        if (i === index && i !== q.answer) b.classList.add("wrong");
      });

      if (index === q.answer) {
        score++;
        $("quizFeedback").textContent = "Correct! Excellent work.";
      } else {
        $("quizFeedback").textContent =
          "Correct answer: " + q.options[q.answer];
      }

      $("quizScore").textContent = "Score: " + score;
      $("nextQuestion").disabled = false;
    });

    options.appendChild(button);
  });
}

function nextQuestion() {
  questionIndex++;

  if (questionIndex >= questions.length) {
    const best = Math.max(readData("linguoraBest", 0), score);
    writeData("linguoraBest", best);

    $("quizProgress").style.width = "100%";
    $("questionText").textContent = "Quiz completed!";
    $("quizOptions").innerHTML = "";
    $("quizFeedback").textContent = `Your final score is ${score} / 5.`;
    $("nextQuestion").textContent = "Restart Quiz";

    $("nextQuestion").onclick = () => {
      questionIndex = 0;
      score = 0;
      $("nextQuestion").textContent = "Next Question →";
      $("nextQuestion").onclick = nextQuestion;
      showQuestion();
    };

    updateProgress();
    return;
  }

  showQuestion();
}

// PROGRESS PAGE
function updateProgress() {
  const total = $("totalLearned");
  if (!total) return;

  const learned = getLearned();
  const todayKey = new Date().toLocaleDateString();
  let daily = readData("linguoraToday", {
    date: todayKey,
    count: 0
  });

  if (daily.date !== todayKey) daily = { date: todayKey, count: 0 };

  total.textContent = learned.length;
  $("todayLearned").textContent = daily.count + " / 5";
  $("bestScore").textContent = readData("linguoraBest", 0) + " / 5";
  $("goalText").textContent =
    `You have learned ${daily.count} of 5 words today.`;
  $("dailyProgress").style.width =
    Math.min(100, daily.count / 5 * 100) + "%";

  $("learnedWords").innerHTML = learned.length
    ? learned.map(word =>
        `<span class="learned-word">✓ ${word}</span>`
      ).join("")
    : "<p class='muted'>No words learned yet. Visit Vocabulary to get started!</p>";
}

// START ALL PAGE FEATURES
document.addEventListener("DOMContentLoaded", () => {
  setupLanguage();

  if ($("wordSearch")) {
    renderVocabulary();

    $("wordSearch").addEventListener("input", event => {
      renderVocabulary(event.target.value);
    });
  }

  if ($("practiceWord")) {
    renderPractice();

    $("practiceWord").addEventListener("change", renderPractice);

    $("listenButton").addEventListener("click", () => {
      speakWord($("practiceWord").value);
    });

    $("speakButton").addEventListener("click", startSpeaking);
  }

  if ($("questionText")) {
    showQuestion();
    $("nextQuestion").addEventListener("click", nextQuestion);
  }

  updateProgress();
});
