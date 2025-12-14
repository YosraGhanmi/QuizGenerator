// Dashboard JavaScript - Quiz Management

document.addEventListener("DOMContentLoaded", () => {
  loadDashboardStats()
  loadQuizGrid()
})

// Get all quizzes from localStorage
function getStoredQuizzes() {
  const quizzes = localStorage.getItem("quizcraft_quizzes")
  return quizzes ? JSON.parse(quizzes) : []
}

// Load dashboard statistics
function loadDashboardStats() {
  const quizzes = getStoredQuizzes().filter((q) => !q.isDraft)

  // Total quizzes
  const totalQuizzesEl = document.getElementById("total-quizzes-count")
  if (totalQuizzesEl) {
    totalQuizzesEl.textContent = quizzes.length
  }

  // Total participants
  const participantsEl = document.getElementById("participants-rate")
  if (participantsEl) {
    const totalParticipants = quizzes.reduce((sum, q) => sum + (q.participants || 0), 0)
    participantsEl.textContent = totalParticipants
  }

  // Average score
  const avgScoreEl = document.getElementById("average-score")
  if (avgScoreEl) {
    const quizzesWithScore = quizzes.filter((q) => q.averageScore > 0)
    const avgScore =
      quizzesWithScore.length > 0
        ? Math.round(quizzesWithScore.reduce((sum, q) => sum + q.averageScore, 0) / quizzesWithScore.length)
        : 0
    avgScoreEl.textContent = avgScore + "%"
  }
}

// Load quiz grid
function loadQuizGrid() {
  const quizzes = getStoredQuizzes()
  const quizGrid = document.getElementById("quiz-grid")

  if (!quizGrid) return

  // Clear existing content
  quizGrid.innerHTML = ""

  if (quizzes.length === 0) {
    // Show empty state
    quizGrid.innerHTML = `
      <div class="col-12">
        <div class="card-elevated text-center py-5">
          <div class="gradient-bg rounded-circle d-flex align-items-center justify-content-center mx-auto mb-4" style="width: 80px; height: 80px;">
            <i class="bi bi-file-earmark-plus text-white fs-2"></i>
          </div>
          <h5 class="fw-semibold text-text-primary mb-2">Aucun quiz créé</h5>
          <p class="text-text-secondary mb-4">Commencez à créer votre premier quiz interactif</p>
          <a href="quiz_builder.html" class="btn btn-primary text-white">
            <i class="bi bi-plus-lg me-2"></i>
            Créer un quiz
          </a>
        </div>
      </div>
    `
    return
  }

  // Display quizzes
  quizzes.forEach((quiz) => {
    const statusBadge = quiz.isDraft
      ? '<span class="badge bg-warning">Brouillon</span>'
      : '<span class="badge bg-success">Publié</span>'

    const categoryLabels = {
      general: "Général",
      history: "Histoire",
      science: "Sciences",
      math: "Mathématiques",
      geography: "Géographie",
      literature: "Littérature",
      sports: "Sports",
      culture: "Culture générale",
    }

    const difficultyLabels = {
      beginner: "Débutant",
      intermediate: "Intermédiaire",
      advanced: "Avancé",
      expert: "Expert",
    }

    const createdDate = new Date(quiz.createdAt).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })

    const quizCard = `
      <div class="col-md-6 col-lg-4">
        <div class="card-elevated h-100">
          <div class="d-flex justify-content-between align-items-start mb-3">
            <div>
              ${statusBadge}
              <span class="badge bg-light text-dark ms-1">${categoryLabels[quiz.category] || quiz.category}</span>
            </div>
            <div class="dropdown">
              <button class="btn btn-link p-0 text-text-secondary" data-bs-toggle="dropdown">
                <i class="bi bi-three-dots-vertical"></i>
              </button>
              <ul class="dropdown-menu dropdown-menu-end">
                <li><a class="dropdown-item" href="quiz_builder.html?edit=${quiz.id}"><i class="bi bi-pencil me-2"></i>Modifier</a></li>
                <li><a class="dropdown-item" href="#" onclick="duplicateQuiz('${quiz.id}')"><i class="bi bi-copy me-2"></i>Dupliquer</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item text-danger" href="#" onclick="deleteQuiz('${quiz.id}')"><i class="bi bi-trash me-2"></i>Supprimer</a></li>
              </ul>
            </div>
          </div>
          
          <h5 class="fw-semibold text-text-primary mb-2">${quiz.title}</h5>
          <p class="text-text-secondary small mb-3">${quiz.description || "Aucune description"}</p>
          
          ${
            !quiz.isDraft
              ? `
          <div class="bg-light rounded-3 p-3 mb-3">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="small text-text-secondary">Code d'accès</div>
                <div class="h5 fw-bold text-primary font-monospace mb-0">${quiz.code}</div>
              </div>
              <button class="btn btn-sm btn-outline-primary" onclick="copyCode('${quiz.code}')">
                <i class="bi bi-clipboard"></i>
              </button>
            </div>
          </div>
          `
              : ""
          }
          
          <div class="d-flex gap-3 text-text-secondary small mb-3">
            <span><i class="bi bi-question-circle me-1"></i>${quiz.questions?.length || 0} questions</span>
            <span><i class="bi bi-clock me-1"></i>${quiz.duration} min</span>
            <span><i class="bi bi-speedometer2 me-1"></i>${difficultyLabels[quiz.difficulty] || quiz.difficulty}</span>
          </div>
          
          <div class="d-flex justify-content-between align-items-center pt-3 border-top">
            <div class="small text-text-secondary">
              <i class="bi bi-people me-1"></i>${quiz.participants || 0} participants
            </div>
            <div class="small text-text-secondary">
              Créé le ${createdDate}
            </div>
          </div>
          
          ${
            !quiz.isDraft
              ? `
          <div class="mt-3">
            <a href="quiz_participation_interface.html?code=${quiz.code}" class="btn btn-sm btn-primary text-white w-100">
              <i class="bi bi-play-fill me-1"></i>Tester le quiz
            </a>
          </div>
          `
              : `
          <div class="mt-3">
            <a href="quiz_builder.html?edit=${quiz.id}" class="btn btn-sm btn-warning w-100">
              <i class="bi bi-pencil me-1"></i>Continuer l'édition
            </a>
          </div>
          `
          }
        </div>
      </div>
    `

    quizGrid.insertAdjacentHTML("beforeend", quizCard)
  })
}

// Copy code to clipboard
function copyCode(code) {
  navigator.clipboard
    .writeText(code)
    .then(() => {
      showToast("Code copié!", "success")
    })
    .catch(() => {
      showToast("Impossible de copier le code", "danger")
    })
}

// Delete quiz
function deleteQuiz(quizId) {
  if (!confirm("Êtes-vous sûr de vouloir supprimer ce quiz?")) return

  const quizzes = getStoredQuizzes()
  const filteredQuizzes = quizzes.filter((q) => q.id !== quizId)
  localStorage.setItem("quizcraft_quizzes", JSON.stringify(filteredQuizzes))

  loadDashboardStats()
  loadQuizGrid()
  showToast("Quiz supprimé", "success")
}

// Duplicate quiz
function duplicateQuiz(quizId) {
  const quizzes = getStoredQuizzes()
  const quiz = quizzes.find((q) => q.id === quizId)

  if (quiz) {
    const newQuiz = {
      ...quiz,
      id: Date.now().toString(),
      title: quiz.title + " (copie)",
      code: generateNewCode(),
      createdAt: new Date().toISOString(),
      participants: 0,
      averageScore: 0,
    }
    quizzes.push(newQuiz)
    localStorage.setItem("quizcraft_quizzes", JSON.stringify(quizzes))

    loadDashboardStats()
    loadQuizGrid()
    showToast("Quiz dupliqué!", "success")
  }
}

// Generate new code
function generateNewCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let code = ""
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

// Show toast notification
function showToast(message, type = "info") {
  document.querySelectorAll(".toast-container").forEach((el) => el.remove())

  const bgClass =
    {
      success: "bg-success",
      warning: "bg-warning",
      danger: "bg-danger",
      info: "bg-primary",
    }[type] || "bg-primary"

  const toastHTML = `
    <div class="toast-container position-fixed bottom-0 end-0 p-3">
      <div class="toast show" role="alert">
        <div class="toast-header ${bgClass} text-white">
          <strong class="me-auto">QuizCraft</strong>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
        </div>
        <div class="toast-body">${message}</div>
      </div>
    </div>
  `

  document.body.insertAdjacentHTML("beforeend", toastHTML)
  setTimeout(() => {
    document.querySelectorAll(".toast-container").forEach((el) => el.remove())
  }, 3000)
}
