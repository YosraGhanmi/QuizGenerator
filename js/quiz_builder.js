// Quiz Builder JavaScript

// Store questions
let questions = []
let questionCounter = 0

// Import Bootstrap Modal
const bootstrap = window.bootstrap

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  // Bind button events
  const previewBtn = document.getElementById("preview-quiz-btn")
  const publishBtn = document.getElementById("publish-quiz-btn")
  const saveDraftBtn = document.getElementById("save-draft-btn")
  const aiAssistantBtn = document.getElementById("ai-assistant-btn")

  if (previewBtn) {
    previewBtn.addEventListener("click", previewQuiz)
  }
  if (publishBtn) {
    publishBtn.addEventListener("click", publishQuiz)
  }
  if (saveDraftBtn) {
    saveDraftBtn.addEventListener("click", saveDraft)
  }
  if (aiAssistantBtn) {
    aiAssistantBtn.addEventListener("click", openAIAssistant)
  }

  // Bind template buttons
  document.querySelectorAll("[data-template]").forEach((btn) => {
    btn.addEventListener("click", function () {
      const template = this.getAttribute("data-template")
      addQuestion(template)
    })
  })

  // Auto-save simulation
  setInterval(updateLastSaveTime, 30000)
})

function generateQuizCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let code = ""
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

function getStoredQuizzes() {
  const quizzes = localStorage.getItem("quizcraft_quizzes")
  return quizzes ? JSON.parse(quizzes) : []
}

function saveQuizToStorage(quiz) {
  const quizzes = getStoredQuizzes()
  quizzes.push(quiz)
  localStorage.setItem("quizcraft_quizzes", JSON.stringify(quizzes))
}

function collectQuizData() {
  const quizData = {
    id: Date.now().toString(),
    code: generateQuizCode(),
    title: document.getElementById("quiz-title").value || "Quiz sans titre",
    description: document.getElementById("quiz-description")?.value || "",
    category: document.getElementById("quiz-category")?.value || "general",
    difficulty: document.getElementById("quiz-difficulty")?.value || "beginner",
    duration: document.getElementById("quiz-duration")?.value || "15",
    isPrivate: document.getElementById("quiz-private")?.checked || false,
    questions: [],
    createdAt: new Date().toISOString(),
    participants: 0,
    averageScore: 0,
  }

  // Collect questions from DOM
  document.querySelectorAll("#questions-container .card").forEach((card, index) => {
    const questionText = card.querySelector("textarea")?.value || ""
    const pointsInput = card.querySelector('input[type="number"]')
    const points = pointsInput ? Number.parseInt(pointsInput.value) || 1 : 1

    // Determine question type
    const templateBadge = card.querySelector(".card-header .small")?.textContent || ""
    let type = "multiple-choice"
    if (templateBadge.includes("Vrai ou Faux")) type = "true-false"
    else if (templateBadge.includes("Sélection multiple")) type = "multiple-select"
    else if (templateBadge.includes("Réponse courte")) type = "short-answer"

    const questionData = {
      id: index + 1,
      text: questionText,
      type: type,
      points: points,
      options: [],
      correctAnswers: [],
    }

    // Collect options and correct answers
    if (type === "true-false") {
      questionData.options = ["Vrai", "Faux"]
      const checkedRadio = card.querySelector('input[type="radio"]:checked')
      if (checkedRadio) {
        questionData.correctAnswers = [checkedRadio.value === "true" ? 0 : 1]
      }
    } else if (type === "short-answer") {
      const answerInput = card.querySelector('.mb-3:last-of-type input[type="text"]')
      if (answerInput) {
        questionData.correctAnswers = [answerInput.value.toLowerCase().trim()]
      }
    } else {
      // Multiple choice or multiple select
      const inputGroups = card.querySelectorAll(".input-group")
      inputGroups.forEach((group, optIndex) => {
        const optionInput = group.querySelector('input[type="text"]')
        const correctInput = group.querySelector('input[type="radio"], input[type="checkbox"]')

        if (optionInput && optionInput.value) {
          questionData.options.push(optionInput.value)
          if (correctInput && correctInput.checked) {
            questionData.correctAnswers.push(optIndex)
          }
        }
      })
    }

    if (questionText) {
      quizData.questions.push(questionData)
    }
  })

  return quizData
}

// Add a new question
function addQuestion(template = "multiple-choice") {
  questionCounter++
  const container = document.getElementById("questions-container")

  // Remove empty state if present
  const emptyState = container.querySelector(".text-center.py-5")
  if (emptyState) {
    emptyState.remove()
  }

  const questionId = `question-${questionCounter}`
  const questionHTML = createQuestionHTML(questionId, questionCounter, template)

  container.insertAdjacentHTML("beforeend", questionHTML)

  // Store question data
  questions.push({
    id: questionId,
    number: questionCounter,
    template: template,
    text: "",
    options: [],
    correctAnswer: null,
  })

  updateLastSaveTime()
}

// Create question HTML based on template
function createQuestionHTML(id, number, template) {
  let optionsHTML = ""
  let templateLabel = ""

  switch (template) {
    case "true-false":
      templateLabel = "Vrai ou Faux"
      optionsHTML = `
                <div class="mb-3">
                    <div class="form-check mb-2">
                        <input class="form-check-input" type="radio" name="${id}-answer" id="${id}-true" value="true">
                        <label class="form-check-label" for="${id}-true">Vrai</label>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="radio" name="${id}-answer" id="${id}-false" value="false">
                        <label class="form-check-label" for="${id}-false">Faux</label>
                    </div>
                </div>
            `
      break
    case "multiple-select":
      templateLabel = "Sélection multiple"
      optionsHTML = createOptionsHTML(id, "checkbox", 4)
      break
    case "short-answer":
      templateLabel = "Réponse courte"
      optionsHTML = `
                <div class="mb-3">
                    <label class="form-label small fw-medium">Réponse attendue</label>
                    <input type="text" class="form-control" placeholder="Entrez la réponse correcte">
                </div>
            `
      break
    default: // multiple-choice
      templateLabel = "Choix multiples"
      optionsHTML = createOptionsHTML(id, "radio", 4)
  }

  return `
        <div class="card mb-3 border" id="${id}">
            <div class="card-header bg-white d-flex justify-content-between align-items-center">
                <div class="d-flex align-items-center gap-3">
                    <span class="badge bg-primary rounded-pill">${number}</span>
                    <span class="small text-text-secondary">${templateLabel}</span>
                </div>
                <div class="d-flex gap-2">
                    <button class="btn btn-sm btn-outline-secondary" onclick="duplicateQuestion('${id}')">
                        <i class="bi bi-copy"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteQuestion('${id}')">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>
            <div class="card-body">
                <div class="mb-3">
                    <label class="form-label small fw-medium">Question *</label>
                    <textarea class="form-control" rows="2" placeholder="Entrez votre question ici..."></textarea>
                </div>
                ${optionsHTML}
                <div class="d-flex justify-content-between align-items-center pt-3 border-top">
                    <div class="d-flex align-items-center gap-2">
                        <label class="small fw-medium mb-0">Points:</label>
                        <input type="number" class="form-control form-control-sm" style="width: 70px;" value="1" min="1">
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" id="${id}-required" checked>
                        <label class="form-check-label small" for="${id}-required">Obligatoire</label>
                    </div>
                </div>
            </div>
        </div>
    `
}

// Create options HTML for multiple choice questions
function createOptionsHTML(id, inputType, count) {
  let html = '<div class="mb-3"><label class="form-label small fw-medium">Options de réponse</label>'

  for (let i = 1; i <= count; i++) {
    const optionId = `${id}-option-${i}`
    html += `
            <div class="input-group mb-2">
                <div class="input-group-text">
                    <input class="${inputType === "radio" ? "form-check-input" : "form-check-input"}" 
                           type="${inputType}" 
                           name="${id}-correct" 
                           id="${optionId}-correct"
                           title="Marquer comme correcte">
                </div>
                <input type="text" class="form-control" placeholder="Option ${i}" id="${optionId}">
                <button class="btn btn-outline-danger" type="button" onclick="removeOption(this)">
                    <i class="bi bi-x"></i>
                </button>
            </div>
        `
  }

  html += `
        <button class="btn btn-sm btn-outline-primary mt-2" onclick="addOption('${id}', '${inputType}')">
            <i class="bi bi-plus me-1"></i>Ajouter une option
        </button>
    </div>`

  return html
}

// Add option to a question
function addOption(questionId, inputType) {
  const question = document.getElementById(questionId)
  const optionsContainer = question.querySelector(".mb-3:has(.input-group)")
  const addButton = optionsContainer.querySelector(".btn-outline-primary")
  const optionCount = optionsContainer.querySelectorAll(".input-group").length + 1
  const optionId = `${questionId}-option-${optionCount}`

  const optionHTML = `
        <div class="input-group mb-2">
            <div class="input-group-text">
                <input class="form-check-input" 
                       type="${inputType}" 
                       name="${questionId}-correct" 
                       id="${optionId}-correct"
                       title="Marquer comme correcte">
            </div>
            <input type="text" class="form-control" placeholder="Option ${optionCount}" id="${optionId}">
            <button class="btn btn-outline-danger" type="button" onclick="removeOption(this)">
                <i class="bi bi-x"></i>
            </button>
        </div>
    `

  addButton.insertAdjacentHTML("beforebegin", optionHTML)
}

// Remove option from a question
function removeOption(button) {
  const inputGroup = button.closest(".input-group")
  inputGroup.remove()
}

// Delete a question
function deleteQuestion(id) {
  const question = document.getElementById(id)
  if (question) {
    question.remove()
    questions = questions.filter((q) => q.id !== id)

    // Show empty state if no questions left
    if (questions.length === 0) {
      showEmptyState()
    }

    updateLastSaveTime()
  }
}

// Duplicate a question
function duplicateQuestion(id) {
  const originalQuestion = document.getElementById(id)
  if (originalQuestion) {
    const questionData = questions.find((q) => q.id === id)
    if (questionData) {
      addQuestion(questionData.template)
    }
  }
}

// Show empty state
function showEmptyState() {
  const container = document.getElementById("questions-container")
  container.innerHTML = `
        <div class="text-center py-5">
            <div class="gradient-bg rounded-circle d-flex align-items-center justify-content-center mx-auto mb-4" style="width: 80px; height: 80px;">
                <i class="bi bi-plus-lg text-white fs-2"></i>
            </div>
            <h5 class="fw-semibold text-text-primary mb-2">Aucune question</h5>
            <p class="text-text-secondary mb-4">Commencez par ajouter une question à votre quiz</p>
            <button class="btn btn-primary text-white" onclick="addQuestion()">
                <i class="bi bi-plus-lg me-2"></i>
                Ajouter une question
            </button>
        </div>
    `
}

// Preview quiz
function previewQuiz() {
  const title = document.getElementById("quiz-title").value || "Quiz sans titre"

  if (questions.length === 0) {
    showToast("Ajoutez au moins une question avant de prévisualiser", "warning")
    return
  }

  // Create preview modal
  const modalHTML = `
        <div class="modal fade" id="previewModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Aperçu: ${title}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div class="alert alert-info">
                            <i class="bi bi-info-circle me-2"></i>
                            Ceci est un aperçu de votre quiz. ${questions.length} question(s) ajoutée(s).
                        </div>
                        <div id="preview-questions"></div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Fermer</button>
                        <button type="button" class="btn btn-primary text-white" onclick="publishQuiz()">Publier</button>
                    </div>
                </div>
            </div>
        </div>
    `

  // Remove existing modal if any
  const existingModal = document.getElementById("previewModal")
  if (existingModal) {
    existingModal.remove()
  }

  document.body.insertAdjacentHTML("beforeend", modalHTML)

  // Populate preview
  const previewContainer = document.getElementById("preview-questions")
  document.querySelectorAll("#questions-container .card").forEach((card, index) => {
    const questionText = card.querySelector("textarea").value || `Question ${index + 1}`
    previewContainer.innerHTML += `
            <div class="card mb-3">
                <div class="card-body">
                    <h6 class="card-title">${index + 1}. ${questionText}</h6>
                </div>
            </div>
        `
  })

  const modal = new bootstrap.Modal(document.getElementById("previewModal"))
  modal.show()
}

function publishQuiz() {
  const title = document.getElementById("quiz-title").value

  if (!title) {
    showToast("Veuillez entrer un titre pour votre quiz", "warning")
    document.getElementById("quiz-title").focus()
    return
  }

  if (questions.length === 0) {
    showToast("Ajoutez au moins une question avant de publier", "warning")
    return
  }

  // Collect all quiz data
  const quizData = collectQuizData()

  // Check if any question has a correct answer set
  const hasCorrectAnswers = quizData.questions.some((q) => q.correctAnswers.length > 0)
  if (!hasCorrectAnswers) {
    showToast("Veuillez marquer au moins une réponse correcte pour chaque question", "warning")
    return
  }

  // Close preview modal if open
  const previewModal = document.getElementById("previewModal")
  if (previewModal) {
    bootstrap.Modal.getInstance(previewModal)?.hide()
  }

  // Save to localStorage
  saveQuizToStorage(quizData)

  // Show success modal with access code
  const successModalHTML = `
        <div class="modal fade" id="successModal" tabindex="-1" data-bs-backdrop="static">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-body text-center py-5">
                        <div class="gradient-bg rounded-circle d-flex align-items-center justify-content-center mx-auto mb-4" style="width: 80px; height: 80px;">
                            <i class="bi bi-check-lg text-white fs-1"></i>
                        </div>
                        <h4 class="fw-bold text-text-primary mb-2">Quiz publié avec succès!</h4>
                        <p class="text-text-secondary mb-4">Partagez ce code avec vos étudiants</p>
                        
                        <div class="bg-light rounded-3 p-4 mb-4">
                            <div class="small text-text-secondary mb-2">Code d'accès</div>
                            <div class="display-4 fw-bold text-primary font-monospace" style="letter-spacing: 0.2em;">${quizData.code}</div>
                        </div>
                        
                        <div class="d-flex gap-2 justify-content-center">
                            <button class="btn btn-outline-primary" onclick="copyQuizCode('${quizData.code}')">
                                <i class="bi bi-clipboard me-2"></i>Copier le code
                            </button>
                            <a href="creator_dashboard.html" class="btn btn-primary text-white">
                                <i class="bi bi-grid me-2"></i>Tableau de bord
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `

  const existingSuccessModal = document.getElementById("successModal")
  if (existingSuccessModal) {
    existingSuccessModal.remove()
  }

  document.body.insertAdjacentHTML("beforeend", successModalHTML)
  const successModal = new bootstrap.Modal(document.getElementById("successModal"))
  successModal.show()
}

function copyQuizCode(code) {
  navigator.clipboard
    .writeText(code)
    .then(() => {
      showToast("Code copié dans le presse-papiers!", "success")
    })
    .catch(() => {
      showToast("Impossible de copier le code", "danger")
    })
}

// Save draft
function saveDraft() {
  const title = document.getElementById("quiz-title").value || "Quiz sans titre"

  // Collect quiz data as draft
  const quizData = collectQuizData()
  quizData.isDraft = true
  quizData.code = "DRAFT-" + quizData.code

  // Check if draft already exists
  const quizzes = getStoredQuizzes()
  const existingDraftIndex = quizzes.findIndex((q) => q.isDraft && q.title === quizData.title)

  if (existingDraftIndex >= 0) {
    quizzes[existingDraftIndex] = quizData
  } else {
    quizzes.push(quizData)
  }

  localStorage.setItem("quizcraft_quizzes", JSON.stringify(quizzes))

  showToast(`Brouillon "${title}" sauvegardé`, "success")
  updateLastSaveTime()
}

// Open AI Assistant
function openAIAssistant() {
  const modalHTML = `
        <div class="modal fade" id="aiModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header gradient-bg">
                        <h5 class="modal-title text-white">
                            <i class="bi bi-lightbulb me-2"></i>Assistant IA
                        </h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <p class="text-text-secondary mb-3">Décrivez le sujet de votre quiz et l'IA générera des suggestions de questions.</p>
                        <div class="mb-3">
                            <label class="form-label">Sujet du quiz</label>
                            <textarea class="form-control" id="ai-topic" rows="3" placeholder="Ex: Histoire de France, les rois de la Renaissance"></textarea>
                        </div>
                        <div class="mb-3">
                            <label class="form-label">Nombre de questions</label>
                            <select class="form-select" id="ai-count">
                                <option value="3">3 questions</option>
                                <option value="5" selected>5 questions</option>
                                <option value="10">10 questions</option>
                            </select>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Annuler</button>
                        <button type="button" class="btn btn-primary text-white" onclick="generateAIQuestions()">
                            <i class="bi bi-magic me-2"></i>Générer
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `

  const existingModal = document.getElementById("aiModal")
  if (existingModal) {
    existingModal.remove()
  }

  document.body.insertAdjacentHTML("beforeend", modalHTML)

  const modal = new bootstrap.Modal(document.getElementById("aiModal"))
  modal.show()
}

// Generate AI questions (simulation)
function generateAIQuestions() {
  const topic = document.getElementById("ai-topic").value
  const count = Number.parseInt(document.getElementById("ai-count").value)

  if (!topic) {
    showToast("Veuillez entrer un sujet", "warning")
    return
  }

  // Close modal
  bootstrap.Modal.getInstance(document.getElementById("aiModal")).hide()

  showToast(`Génération de ${count} questions sur "${topic}"...`, "info")

  // Simulate AI generation
  setTimeout(() => {
    for (let i = 0; i < count; i++) {
      addQuestion("multiple-choice")
    }
    showToast(`${count} questions générées avec succès!`, "success")
  }, 1500)
}

// Update last save time
function updateLastSaveTime() {
  const element = document.getElementById("last-save-time")
  if (element) {
    element.textContent = "Il y a quelques secondes"
  }
}

// Show toast notification
function showToast(message, type = "info") {
  // Remove existing toasts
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
                <div class="toast-body">
                    ${message}
                </div>
            </div>
        </div>
    `

  document.body.insertAdjacentHTML("beforeend", toastHTML)

  // Auto-remove after 4 seconds
  setTimeout(() => {
    document.querySelectorAll(".toast-container").forEach((el) => el.remove())
  }, 4000)
}
