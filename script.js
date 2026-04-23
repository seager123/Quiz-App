let questions = [];
let currentQuestion = 0;
let score = 0;
let selectedOption = null;
let timer;
let timeLeft = 10;

// Sounds
const correctSound = document.getElementById("correctSound");
const wrongSound = document.getElementById("wrongSound");

// API Fetch Questions
async function fetchQuestions() {
  const res = await fetch("https://opentdb.com/api.php?amount=5&type=multiple");
  const data = await res.json();

  questions = data.results.map(q => {
    const options = [...q.incorrect_answers, q.correct_answer].sort();
    return {
      question: q.question,
      options: options,
      answer: q.correct_answer
    };
  });

  loadQuestion();
}

// Load Question
function loadQuestion() {
  resetTimer();
  startTimer();

  selectedOption = null;

  document.getElementById("question").innerHTML = questions[currentQuestion].question;
  const optionsEl = document.getElementById("options");
  optionsEl.innerHTML = "";

  questions[currentQuestion].options.forEach(option => {
    const div = document.createElement("div");
    div.classList.add("option");
    div.innerHTML = option;

    div.onclick = () => {
      document.querySelectorAll(".option").forEach(opt => opt.classList.remove("selected"));
      div.classList.add("selected");
      selectedOption = option;
    };

    optionsEl.appendChild(div);
  });

  updateProgress();
}

// Timer
function startTimer() {
  timer = setInterval(() => {
    timeLeft--;
    document.getElementById("timer").innerText = "Time: " + timeLeft;

    if (timeLeft === 0) {
      nextQuestion();
    }
  }, 1000);
}

function resetTimer() {
  clearInterval(timer);
  timeLeft = 10;
  document.getElementById("timer").innerText = "Time: 10";
}

// Next Question
document.getElementById("nextBtn").onclick = nextQuestion;

function nextQuestion() {
  clearInterval(timer);

  if (selectedOption === questions[currentQuestion].answer) {
    score++;
    correctSound.play();
  } else {
    wrongSound.play();
  }

  currentQuestion++;

  if (currentQuestion < questions.length) {
    loadQuestion();
  } else {
    showResult();
  }
}

// Progress Bar
function updateProgress() {
  const progress = ((currentQuestion) / questions.length) * 100;
  document.getElementById("progress").style.width = progress + "%";
}

// Result + LocalStorage
function showResult() {
  document.querySelector(".quiz-container").classList.add("hidden");
  document.querySelector(".result-container").classList.remove("hidden");

  document.getElementById("score").innerText = `Score: ${score}`;

  let best = localStorage.getItem("bestScore") || 0;

  if (score > best) {
    localStorage.setItem("bestScore", score);
    best = score;
  }

  document.getElementById("bestScore").innerText = `Best Score: ${best}`;
}

// Restart
function restartQuiz() {
  currentQuestion = 0;
  score = 0;

  document.querySelector(".quiz-container").classList.remove("hidden");
  document.querySelector(".result-container").classList.add("hidden");

  fetchQuestions();
}

// Start App
fetchQuestions();