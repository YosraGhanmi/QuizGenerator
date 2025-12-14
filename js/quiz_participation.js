// Quiz Participation JavaScript

let currentQuiz = null
let currentQuestionIndex = 0
let userAnswers = []
let score = 0
let startTime = null
let timerInterval = null
let timeRemaining = 30

document.addEventListener("DOMContentLoaded", () => {
  // Check if code is in URL
  const urlParams = new URLSearchParams(window.location.search)
  const codeFromUrl = urlParams.get("code")

  if (codeFromUrl) {
    document.getElementById("quiz-code").value = codeFromUrl
    // Auto-submit if code is provided
    setTimeout(() => {
      document.getElementById("join-form")?.dispatchEvent(new Event("submit"))
    }, 500)
  }

  // Bind join form
  const joinForm = document.getElementById("join-form")
  if (joinForm) {
    joinForm.addEventListener("submit", handleJoinQuiz)
  }
})

// Get quiz by code from localStorage
function getQuizByCode(code) {
  const quizzes = localStorage.getItem("quizcraft_quizzes")
  if (!quizzes) return null

  const quizList = JSON.parse(quizzes)
  return quizList.find((q) => q.code === code.toUpperCase() && !q.isDraft)
}

// Handle join quiz form submission
function handleJoinQuiz(e) {
  e.preventDefault()

  const codeInput = document.getElementById("quiz-code")
  const nameInput = document.getElementById("participant-name")

  const code = codeInput.value.trim().toUpperCase()
  const name = nameInput.value.trim()

  if (!code || code.length !== 6) {
    showError("Veuillez entrer un code de quiz valide (6 caractères)")
    codeInput.focus()
    return
  }

  if (!name) {
    showError("Veuillez entrer votre nom")
    nameInput.focus()
    return
  }

  // Find quiz
  currentQuiz = getQuizByCode(code)

  if (!currentQuiz) {
    showError("Quiz non trouvé. Vérifiez le code et réessayez.")
    codeInput.focus()
    return
  }

  if (!currentQuiz.questions || currentQuiz.questions.length === 0) {
    showError("Ce quiz n'a pas encore de questions.")
    return
  }

  // Store participant name
  localStorage.setItem("participant_name", name)

  // Show waiting room then start quiz
  showWaitingRoom(name)
}

// Show waiting room
function showWaitingRoom(participantName) {
  document.getElementById("join-section").classList.add("d-none")
  document.getElementById("waiting-room").classList.remove("d-none")

  // Update waiting room info
  document.getElementById("quiz-title").textContent = currentQuiz.title
  document.getElementById("quiz-description").textContent = currentQuiz.description || "Préparez-vous pour le quiz!"
  document.getElementById("participant-display-name").textContent = participantName
  document.getElementById("question-count").textContent = currentQuiz.questions.length
  document.getElementById("time-limit").textContent = "30s"

  // Simulate participants count
  const randomParticipants = Math.floor(Math.random() * 20) + 1
  document.getElementById("participant-count").textContent = randomParticipants

  // Auto-start quiz after 3 seconds
  setTimeout(() => {
    startQuiz()
  }, 3000)
}

// Start the quiz
function startQuiz() {
  document.getElementById("waiting-room").classList.add("d-none")
  document.getElementById("quiz-active").classList.remove("d-none")

  currentQuestionIndex = 0
  userAnswers = []
  score = 0
  startTime = Date.now()

  document.getElementById("total-questions").textContent = currentQuiz.questions.length
  document.getElementById("current-score").textContent = score

  showQuestion(currentQuestionIndex)
}

// Show a question
function showQuestion(index) {
  const question = currentQuiz.questions[index]

  // Update progress
  document.getElementById("current-question").textContent = index + 1
  const progressPercent = ((index + 1) / currentQuiz.questions.length) * 100
  document.getElementById("progress-bar").style.width = progressPercent + "%"

  // Update question text
  document.getElementById("question-text").textContent = question.text

  // Reset timer
  timeRemaining = 30
  document.getElementById("timer-countdown").textContent = timeRemaining
  document.getElementById("timer-display").textContent = timeRemaining + "s"

  // Clear previous timer
  if (timerInterval) clearInterval(timerInterval)

  // Start countdown
  timerInterval = setInterval(() => {
    timeRemaining--
    document.getElementById("timer-countdown").textContent = timeRemaining
    document.getElementById("timer-display").textContent = timeRemaining + "s"

    if (timeRemaining <= 0) {
      clearInterval(timerInterval)
      // Auto-skip if time runs out
      nextQuestion(null)
    }
  }, 1000)

  // Generate answer options
  const optionsContainer = document.getElementById("answer-options")
  optionsContainer.innerHTML = ""

  const colors = ["primary", "secondary", "warning", "success"]
  const letters = ["A", "B", "C", "D", "E", "F"]

  question.options.forEach((option, optIndex) => {
    const color = colors[optIndex % colors.length]
    const letter = letters[optIndex]

    const optionHTML = `
      <div class="col-md-6">
        <button onclick="selectAnswer(${optIndex})" class="answer-option w-100" id="option-${optIndex}">
          <div class="d-flex align-items-center gap-3">
            <div class="bg-white border border-2 border-${color} rounded-3 d-flex align-items-center justify-content-center fw-bold text-${color}" style="width: 48px; height: 48px;">
              ${letter}
            </div>
            <span class="fw-semibold text-text-primary">${option}</span>
          </div>
        </button>
      </div>
    `
    optionsContainer.insertAdjacentHTML("beforeend", optionHTML)
  })
}

// Handle answer selection
function selectAnswer(optionIndex) {
  clearInterval(timerInterval)

  const question = currentQuiz.questions[currentQuestionIndex]
  const isCorrect = question.correctAnswers.includes(optionIndex)

  // Store answer
  userAnswers.push({
    questionIndex: currentQuestionIndex,
    selectedAnswer: optionIndex,
    isCorrect: isCorrect,
    timeSpent: 30 - timeRemaining,
  })

  // Update score if correct
  if (isCorrect) {
    score += question.points || 1
    document.getElementById("current-score").textContent = score
  }

  // Visual feedback
  const selectedButton = document.getElementById(`option-${optionIndex}`)
  const allOptions = document.querySelectorAll(".answer-option")

  allOptions.forEach((btn, idx) => {
    btn.disabled = true
    if (question.correctAnswers.includes(idx)) {
      btn.classList.add("correct-answer")
      btn.style.background = "rgba(34, 197, 94, 0.2)"
      btn.style.border = "2px solid #22c55e"
    } else if (idx === optionIndex && !isCorrect) {
      btn.classList.add("wrong-answer")
      btn.style.background = "rgba(239, 68, 68, 0.2)"
      btn.style.border = "2px solid #ef4444"
    }
  })

  // Show feedback
  const feedbackHTML = isCorrect
    ? '<div class="alert alert-success mt-3"><i class="bi bi-check-circle me-2"></i>Bonne réponse!</div>'
    : `<div class="alert alert-danger mt-3"><i class="bi bi-x-circle me-2"></i>Mauvaise réponse. La bonne réponse était: ${question.options[question.correctAnswers[0]]}</div>`

  document.getElementById("answer-options").insertAdjacentHTML("afterend", feedbackHTML)

  // Move to next question after delay
  setTimeout(() => {
    document.querySelector(".alert")?.remove()
    nextQuestion(optionIndex)
  }, 2000)
}

// Move to next question
function nextQuestion(selectedAnswer) {
  currentQuestionIndex++

  if (currentQuestionIndex >= currentQuiz.questions.length) {
    showResults()
  } else {
    showQuestion(currentQuestionIndex)
  }
}

// Skip question
function skipQuestion() {
  clearInterval(timerInterval)

  userAnswers.push({
    questionIndex: currentQuestionIndex,
    selectedAnswer: null,
    isCorrect: false,
    timeSpent: 30 - timeRemaining,
    skipped: true,
  })

  nextQuestion(null)
}

// Show results
function showResults() {
  clearInterval(timerInterval)

  document.getElementById("quiz-active").classList.add("d-none")
  document.getElementById("results-section").classList.remove("d-none")

  // Calculate results
  const totalQuestions = currentQuiz.questions.length
  const correctAnswers = userAnswers.filter((a) => a.isCorrect).length
  const totalPoints = currentQuiz.questions.reduce((sum, q) => sum + (q.points || 1), 0)
  const scorePercent = Math.round((score / totalPoints) * 100)

  // Calculate time taken
  const endTime = Date.now()
  const timeTakenMs = endTime - startTime
  const minutes = Math.floor(timeTakenMs / 60000)
  const seconds = Math.floor((timeTakenMs % 60000) / 1000)
  const timeTaken = `${minutes}:${seconds.toString().padStart(2, "0")}`

  // Update results display
  document.getElementById("final-score").textContent = scorePercent + "%"
  document.getElementById("correct-answers").textContent = `${correctAnswers}/${totalQuestions}`
  document.getElementById("time-taken").textContent = timeTaken

  // Save results to quiz stats
  updateQuizStats(currentQuiz.id, scorePercent)

  // Show detailed results
  showDetailedResults()
}

// Update quiz statistics
function updateQuizStats(quizId, scorePercent) {
  const quizzes = JSON.parse(localStorage.getItem("quizcraft_quizzes") || "[]")
  const quizIndex = quizzes.findIndex((q) => q.id === quizId)

  if (quizIndex >= 0) {
    const quiz = quizzes[quizIndex]
    quiz.participants = (quiz.participants || 0) + 1

    // Calculate new average
    const totalScores = (quiz.averageScore || 0) * (quiz.participants - 1) + scorePercent
    quiz.averageScore = Math.round(totalScores / quiz.participants)

    localStorage.setItem("quizcraft_quizzes", JSON.stringify(quizzes))
  }
}

// Show detailed results breakdown
function showDetailedResults() {
  const resultsSection = document.getElementById("results-section")

  let detailsHTML = `
    <div class="mt-4">
      <h5 class="fw-semibold mb-3">Détail des réponses</h5>
      <div class="accordion" id="resultsAccordion">
  `

  currentQuiz.questions.forEach((question, index) => {
    const userAnswer = userAnswers[index]
    const isCorrect = userAnswer?.isCorrect
    const iconClass = isCorrect ? "bi-check-circle-fill text-success" : "bi-x-circle-fill text-danger"
    const bgClass = isCorrect ? "bg-success-subtle" : "bg-danger-subtle"

    detailsHTML += `
      <div class="accordion-item">
        <h2 class="accordion-header">
          <button class="accordion-button collapsed ${bgClass}" type="button" data-bs-toggle="collapse" data-bs-target="#question-result-${index}">
            <i class="bi ${iconClass} me-2"></i>
            <span class="fw-medium">Question ${index + 1}: ${question.text.substring(0, 50)}${question.text.length > 50 ? "..." : ""}</span>
          </button>
        </h2>
        <div id="question-result-${index}" class="accordion-collapse collapse" data-bs-parent="#resultsAccordion">
          <div class="accordion-body">
            <p class="mb-2"><strong>Question:</strong> ${question.text}</p>
            <p class="mb-2"><strong>Votre réponse:</strong> ${userAnswer?.skipped ? "Passée" : userAnswer?.selectedAnswer !== null ? question.options[userAnswer.selectedAnswer] : "Temps écoulé"}</p>
            <p class="mb-0 text-success"><strong>Réponse correcte:</strong> ${question.options[question.correctAnswers[0]]}</p>
          </div>
        </div>
      </div>
    `
  })

  detailsHTML += `
      </div>
    </div>
  `

  // Find the card in results section and append details
  const resultsCard = resultsSection.querySelector(".card-elevated")
  if (resultsCard) {
    resultsCard.insertAdjacentHTML("beforeend", detailsHTML)
  }
}

// Restart quiz
function restartQuiz() {
  // Reset state
  currentQuiz = null
  currentQuestionIndex = 0
  userAnswers = []
  score = 0
  startTime = null

  // Show join section
  document.getElementById("results-section").classList.add("d-none")
  document.getElementById("quiz-active").classList.add("d-none")
  document.getElementById("waiting-room").classList.add("d-none")
  document.getElementById("join-section").classList.remove("d-none")

  // Clear form
  document.getElementById("quiz-code").value = ""
  document.getElementById("participant-name").value = localStorage.getItem("participant_name") || ""
}

// Show error message
function showError(message) {
  // Remove existing error
  document.querySelector(".error-alert")?.remove()

  const alertHTML = `
    <div class="alert alert-danger error-alert mt-3">
      <i class="bi bi-exclamation-triangle me-2"></i>${message}
    </div>
  `

  document.getElementById("join-form").insertAdjacentHTML("beforeend", alertHTML)

  setTimeout(() => {
    document.querySelector(".error-alert")?.remove()
  }, 5000)
}
