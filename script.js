/* ===========================
   QUIZ MAKER - script.js
   =========================== */

// ===========================
// STATE
// ===========================
let currentUser = null;
let allQuizzes = [];
let currentQuiz = null;
let currentQuestionIndex = 0;
let userAnswers = [];
let timerInterval = null;
let timerSeconds = 0;
let questionCount = 0;

// ===========================
// INIT
// ===========================
window.onload = () => {
  loadData();
  checkSession();
  updateStats();
  renderListing();
};

function loadData() {
  const stored = localStorage.getItem('qm_quizzes');
  if (stored) {
    allQuizzes = JSON.parse(stored);
  } else {
    // Seed with sample quizzes
    allQuizzes = [
      {
        id: 'q1',
        title: 'General Knowledge Basics',
        description: 'Test your everyday general knowledge!',
        category: 'General',
        author: 'QuizMaker',
        createdAt: Date.now(),
        questions: [
          {
            text: 'What is the capital of France?',
            options: ['Berlin', 'Paris', 'Rome', 'Madrid'],
            correct: 1
          },
          {
            text: 'How many continents are there on Earth?',
            options: ['5', '6', '7', '8'],
            correct: 2
          },
          {
            text: 'What is the largest ocean on Earth?',
            options: ['Atlantic', 'Indian', 'Arctic', 'Pacific'],
            correct: 3
          }
        ]
      },
      {
        id: 'q2',
        title: 'Basic Science Quiz',
        description: 'Simple science questions for everyone!',
        category: 'Science',
        author: 'QuizMaker',
        createdAt: Date.now(),
        questions: [
          {
            text: 'What planet is known as the Red Planet?',
            options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
            correct: 1
          },
          {
            text: 'What gas do plants absorb from the air?',
            options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'],
            correct: 2
          },
          {
            text: 'What is H2O commonly known as?',
            options: ['Salt', 'Water', 'Sugar', 'Air'],
            correct: 1
          },
          {
            text: 'How many bones are in the adult human body?',
            options: ['196', '206', '216', '226'],
            correct: 1
          }
        ]
      },
      {
        id: 'q3',
        title: 'Sports Fun Quiz',
        description: 'How much do you know about sports?',
        category: 'Sports',
        author: 'QuizMaker',
        createdAt: Date.now(),
        questions: [
          {
            text: 'How many players are on a football (soccer) team?',
            options: ['9', '10', '11', '12'],
            correct: 2
          },
          {
            text: 'In which country did the Olympics originate?',
            options: ['Italy', 'Egypt', 'Greece', 'Rome'],
            correct: 2
          },
          {
            text: 'How many rings are on the Olympic flag?',
            options: ['4', '5', '6', '7'],
            correct: 1
          }
        ]
      }
    ];
    saveQuizzes();
  }
}

function saveQuizzes() {
  localStorage.setItem('qm_quizzes', JSON.stringify(allQuizzes));
}

function checkSession() {
  const user = localStorage.getItem('qm_currentUser');
  if (user) {
    currentUser = JSON.parse(user);
    updateAuthUI();
  }
}

function updateStats() {
  animateCounter('totalQuizzes', allQuizzes.length);
  const users = JSON.parse(localStorage.getItem('qm_users') || '[]');
  animateCounter('totalUsers', users.length);
}

function animateCounter(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let count = 0;
  const step = Math.ceil(target / 20);
  const interval = setInterval(() => {
    count += step;
    if (count >= target) { count = target; clearInterval(interval); }
    el.textContent = count;
  }, 50);
}

// ===========================
// NAVIGATION
// ===========================
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + name).classList.add('active');

  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  if (name === 'home')    document.querySelector('[onclick="showPage(\'home\')"]').classList.add('active');
  if (name === 'listing') { document.querySelector('[onclick="showPage(\'listing\')"]').classList.add('active'); renderListing(); }
  if (name === 'create') {
    if (!currentUser) { showToast('⚠️ Please login to create a quiz!', true); showPage('auth'); return; }
    document.querySelector('[onclick="showPage(\'create\')"]').classList.add('active');
    resetCreateForm();
  }
  if (name === 'auth')    document.getElementById('authBtn').classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===========================
// AUTH
// ===========================
function switchTab(tab) {
  document.getElementById('loginForm').classList.toggle('hidden', tab !== 'login');
  document.getElementById('registerForm').classList.toggle('hidden', tab !== 'register');
  document.getElementById('loginTab').classList.toggle('active', tab === 'login');
  document.getElementById('registerTab').classList.toggle('active', tab === 'register');
}

function handleRegister() {
  const name     = document.getElementById('regName').value.trim();
  const username = document.getElementById('regUsername').value.trim();
  const password = document.getElementById('regPassword').value.trim();
  const errEl    = document.getElementById('registerError');

  errEl.classList.add('hidden');

  if (!name || !username || !password) {
    showError(errEl, 'Please fill in all fields!'); return;
  }
  if (username.length < 3) {
    showError(errEl, 'Username must be at least 3 characters!'); return;
  }
  if (password.length < 4) {
    showError(errEl, 'Password must be at least 4 characters!'); return;
  }

  const users = JSON.parse(localStorage.getItem('qm_users') || '[]');
  if (users.find(u => u.username === username)) {
    showError(errEl, 'Username already taken!'); return;
  }

  const newUser = { id: Date.now(), name, username, password };
  users.push(newUser);
  localStorage.setItem('qm_users', JSON.stringify(users));

  currentUser = newUser;
  localStorage.setItem('qm_currentUser', JSON.stringify(newUser));
  updateAuthUI();
  updateStats();
  showToast('🎉 Account created! Welcome, ' + name + '!');
  showPage('home');
}

function handleLogin() {
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  const errEl    = document.getElementById('loginError');

  errEl.classList.add('hidden');

  if (!username || !password) {
    showError(errEl, 'Please enter username and password!'); return;
  }

  const users = JSON.parse(localStorage.getItem('qm_users') || '[]');
  const user  = users.find(u => u.username === username && u.password === password);

  if (!user) {
    showError(errEl, 'Invalid username or password!'); return;
  }

  currentUser = user;
  localStorage.setItem('qm_currentUser', JSON.stringify(user));
  updateAuthUI();
  showToast('👋 Welcome back, ' + user.name + '!');
  showPage('home');
}

function handleLogout() {
  currentUser = null;
  localStorage.removeItem('qm_currentUser');
  updateAuthUI();
  showToast('👋 Logged out! See you soon!');
  showPage('home');
}

function updateAuthUI() {
  const navUser = document.getElementById('navUser');
  const authBtn = document.getElementById('authBtn');

  if (currentUser) {
    navUser.classList.remove('hidden');
    navUser.textContent = '👤 ' + currentUser.name;
    authBtn.textContent = '🚪 Logout';
    authBtn.onclick     = handleLogout;
  } else {
    navUser.classList.add('hidden');
    authBtn.textContent = '🔐 Login';
    authBtn.onclick     = () => showPage('auth');
  }
}

// ===========================
// CREATE QUIZ
// ===========================
function resetCreateForm() {
  document.getElementById('quizTitle').value   = '';
  document.getElementById('quizDesc').value    = '';
  document.getElementById('quizCategory').value = 'General';
  document.getElementById('createError').classList.add('hidden');
  questionCount = 0;
  document.getElementById('questionsList').innerHTML = '';
  addQuestion();
}

function addQuestion() {
  questionCount++;
  const qid   = 'q-' + questionCount;
  const letters = ['A', 'B', 'C', 'D'];
  const html = `
    <div class="question-block" id="${qid}">
      <div class="question-block-header">
        <span>Question ${questionCount}</span>
        <button class="remove-q-btn" onclick="removeQuestion('${qid}')">✕</button>
      </div>
      <div class="input-group">
        <label>Question Text *</label>
        <input type="text" class="q-text" placeholder="Enter your question here..." />
      </div>
      <div class="options-area">
        ${letters.map((l, i) => `
          <div class="option-row">
            <span style="font-weight:800;color:#888;width:16px">${l}</span>
            <input type="text" class="q-option" placeholder="Option ${l}" />
            <input type="radio" name="correct-${qid}" value="${i}" class="correct-radio" />
            <span class="correct-label">✓ Correct</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  document.getElementById('questionsList').insertAdjacentHTML('beforeend', html);
  document.getElementById(qid).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function removeQuestion(qid) {
  const blocks = document.querySelectorAll('.question-block');
  if (blocks.length <= 1) {
    showToast('⚠️ You need at least 1 question!', true); return;
  }
  const el = document.getElementById(qid);
  el.style.opacity = '0';
  el.style.transform = 'scale(0.9)';
  el.style.transition = 'all 0.25s';
  setTimeout(() => el.remove(), 250);
}

function saveQuiz() {
  const title    = document.getElementById('quizTitle').value.trim();
  const desc     = document.getElementById('quizDesc').value.trim();
  const category = document.getElementById('quizCategory').value;
  const errEl    = document.getElementById('createError');

  errEl.classList.add('hidden');

  if (!title) { showError(errEl, 'Please enter a quiz title!'); return; }

  const blocks = document.querySelectorAll('.question-block');
  const questions = [];

  for (let block of blocks) {
    const qText   = block.querySelector('.q-text').value.trim();
    const options = Array.from(block.querySelectorAll('.q-option')).map(o => o.value.trim());
    const correct = block.querySelector('.correct-radio:checked');

    if (!qText)                         { showError(errEl, 'All question texts must be filled!'); return; }
    if (options.some(o => o === ''))    { showError(errEl, 'All option fields must be filled!'); return; }
    if (!correct)                       { showError(errEl, 'Please select the correct answer for each question!'); return; }

    questions.push({ text: qText, options, correct: parseInt(correct.value) });
  }

  const quiz = {
    id: 'qz' + Date.now(),
    title,
    description: desc || 'No description provided.',
    category,
    author: currentUser.name,
    authorId: currentUser.id,
    createdAt: Date.now(),
    questions
  };

  allQuizzes.unshift(quiz);
  saveQuizzes();
  updateStats();
  showToast('✅ Quiz "' + title + '" created!');
  showPage('listing');
}

// ===========================
// LISTING
// ===========================
function renderListing(filtered) {
  const grid  = document.getElementById('quizGrid');
  const list  = filtered !== undefined ? filtered : allQuizzes;
  grid.innerHTML = '';

  if (list.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">🔍</span>
        <p>No quizzes found. Try a different search or category!</p>
      </div>`;
    return;
  }

  list.forEach((quiz, i) => {
    const card = document.createElement('div');
    card.className = 'quiz-card';
    card.style.animationDelay = (i * 0.07) + 's';
    card.innerHTML = `
      <div class="quiz-card-cat">${categoryEmoji(quiz.category)} ${quiz.category}</div>
      <h3>${quiz.title}</h3>
      <p>${quiz.description}</p>
      <div class="quiz-card-meta">
        <span>📝 ${quiz.questions.length} Questions</span>
        <button class="take-btn" onclick="startQuiz('${quiz.id}')">Take Quiz →</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function filterQuizzes() {
  const search   = document.getElementById('searchInput').value.toLowerCase();
  const category = document.getElementById('filterCategory').value;
  const filtered = allQuizzes.filter(q => {
    const matchSearch   = q.title.toLowerCase().includes(search) || q.description.toLowerCase().includes(search);
    const matchCategory = !category || q.category === category;
    return matchSearch && matchCategory;
  });
  renderListing(filtered);
}

function categoryEmoji(cat) {
  const map = { General: '📚', Science: '🔬', Math: '➕', History: '🏛️', Sports: '⚽', Technology: '💻', Entertainment: '🎬' };
  return map[cat] || '📝';
}

// ===========================
// TAKING QUIZ
// ===========================
function startQuiz(quizId) {
  currentQuiz = allQuizzes.find(q => q.id === quizId);
  if (!currentQuiz) return;

  currentQuestionIndex = 0;
  userAnswers = new Array(currentQuiz.questions.length).fill(null);
  timerSeconds = 0;

  showPage('taking');
  renderQuestion();
  startTimer();
}

function renderQuestion() {
  const q   = currentQuiz.questions[currentQuestionIndex];
  const total = currentQuiz.questions.length;
  const pct = ((currentQuestionIndex + 1) / total) * 100;

  document.getElementById('progressFill').style.width = pct + '%';
  document.getElementById('progressText').textContent =
    `Question ${currentQuestionIndex + 1} of ${total}`;
  document.getElementById('questionNum').textContent  = `Question ${currentQuestionIndex + 1}`;
  document.getElementById('questionText').textContent = q.text;

  const optionsGrid = document.getElementById('optionsGrid');
  optionsGrid.innerHTML = '';

  const letters = ['A', 'B', 'C', 'D'];
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    if (userAnswers[currentQuestionIndex] === i) btn.classList.add('selected');
    btn.innerHTML = `<span class="option-letter">${letters[i]}</span>${opt}`;
    btn.onclick = () => selectAnswer(i);
    optionsGrid.appendChild(btn);
  });

  // Prev/Next button state
  document.getElementById('prevBtn').disabled = currentQuestionIndex === 0;
  document.getElementById('nextBtn').textContent =
    currentQuestionIndex === total - 1 ? 'Submit 🏁' : 'Next →';

  // Animate question card
  const card = document.getElementById('questionCard');
  card.style.animation = 'none';
  void card.offsetWidth; // reflow
  card.style.animation = 'fadeSlideIn 0.35s ease';
}

function selectAnswer(index) {
  userAnswers[currentQuestionIndex] = index;
  const btns = document.querySelectorAll('.option-btn');
  btns.forEach((btn, i) => {
    btn.classList.toggle('selected', i === index);
  });
}

function nextQuestion() {
  const total = currentQuiz.questions.length;
  if (currentQuestionIndex < total - 1) {
    currentQuestionIndex++;
    renderQuestion();
  } else {
    finishQuiz();
  }
}

function prevQuestion() {
  if (currentQuestionIndex > 0) {
    currentQuestionIndex--;
    renderQuestion();
  }
}

function startTimer() {
  clearInterval(timerInterval);
  timerSeconds = 0;
  timerInterval = setInterval(() => {
    timerSeconds++;
    const m = Math.floor(timerSeconds / 60);
    const s = timerSeconds % 60;
    document.getElementById('timerDisplay').textContent =
      m > 0 ? `⏱ ${m}m ${s}s` : `⏱ ${s}s`;
  }, 1000);
}

// ===========================
// RESULTS
// ===========================
function finishQuiz() {
  clearInterval(timerInterval);
  showPage('results');

  let score = 0;
  const total = currentQuiz.questions.length;
  const review = [];

  currentQuiz.questions.forEach((q, i) => {
    const isCorrect = userAnswers[i] === q.correct;
    if (isCorrect) score++;
    review.push({
      question: q.text,
      userAnswer: userAnswers[i] !== null ? q.options[userAnswers[i]] : 'No answer',
      correctAnswer: q.options[q.correct],
      isCorrect
    });
  });

  const pct = Math.round((score / total) * 100);

  // Emoji & title
  let emoji, msg;
  if (pct === 100) { emoji = '🏆'; msg = 'Perfect score! You\'re a genius!'; }
  else if (pct >= 70) { emoji = '🎉'; msg = 'Great job! You really know your stuff!'; }
  else if (pct >= 50) { emoji = '👍'; msg = 'Not bad! A bit more practice and you\'ll ace it!'; }
  else               { emoji = '😅'; msg = 'Keep learning! You\'ll do better next time!'; }

  document.getElementById('resultEmoji').textContent  = emoji;
  document.getElementById('resultTitle').textContent  = currentQuiz.title + ' – Done!';
  document.getElementById('scoreNum').textContent     = score;
  document.getElementById('scoreDenom').textContent   = '/' + total;
  document.getElementById('scoreMsg').textContent     = msg;

  // Animate score circle
  const circumference = 327;
  const offset = circumference - (pct / 100) * circumference;
  setTimeout(() => {
    document.getElementById('scoreCircle').style.strokeDashoffset = offset;
  }, 300);

  // Answer review
  const reviewEl = document.getElementById('answerReview');
  reviewEl.innerHTML = '<strong style="font-size:0.9rem;color:#555;">📋 Answer Review:</strong><br/><br/>';
  review.forEach((r, i) => {
    const item = document.createElement('div');
    item.className = 'review-item';
    item.innerHTML = `
      <div class="r-q">${i + 1}. ${r.question}</div>
      <div class="r-status ${r.isCorrect ? 'r-correct' : 'r-wrong'}">
        ${r.isCorrect ? '✅ Correct' : '❌ Wrong'}
        ${!r.isCorrect ? ` – You said: "${r.userAnswer}" | Correct: "${r.correctAnswer}"` : ''}
      </div>
    `;
    reviewEl.appendChild(item);
  });
}

function retakeQuiz() {
  if (currentQuiz) startQuiz(currentQuiz.id);
}

// ===========================
// UTILITIES
// ===========================
function showError(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = 'fadeSlideIn 0.3s ease';
}

function showToast(msg, isError = false) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = 'toast' + (isError ? ' error' : '');
  toast.classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3000);
}