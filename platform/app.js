// Core App Logic - Enhanced Version
const app = {
  currentUser: null,
  currentCourse: null,
  currentModule: null,
  courses: [],
  users: [],
  mockData: null,
  masterPassword: "hardwork",
  init() {
    this.loadData();
    this.loadMockData();
    this.setupEventListeners();
  },
  loadData() {
    fetch('./data/course.json')
      .then(res => res.json())
      .then(data => {
        this.courses = data.courses;
        this.users = data.users;
      })
      .catch(err => console.error('Failed to load course data:', err));
  },
  loadMockData() {
    fetch('./data/mock.json')
      .then(res => res.json())
      .then(data => {
        this.mockData = data.mockExam;
      })
      .catch(err => console.error('Failed to load mock data:', err));
  },
  setupEventListeners() {
    document.getElementById('loginBtn').addEventListener('click', () => this.handleLogin());
    document.getElementById('pinInput').addEventListener('keypress', e => {
      if (e.key === 'Enter') this.handleLogin();
    });
    document.getElementById('passwordInput').addEventListener('keypress', e => {
      if (e.key === 'Enter') this.handleLogin();
    });
    document.getElementById('logoutBtn').addEventListener('click', () => this.handleLogout());
    document.getElementById('startExamBtn').addEventListener('click', () => this.showExam());
    document.getElementById('closeExamBtn').addEventListener('click', () => this.hideExam());
    document.getElementById('submitExamBtn').addEventListener('click', () => this.submitExam());
    document.getElementById('pdfFullscreenBtn')?.addEventListener('click', () => this.togglePdfFullscreen());
    document.getElementById('mockExamBtn')?.addEventListener('click', () => this.showMock());
  },
  handleLogin() {
    const pin = document.getElementById('pinInput').value.trim();
    const password = document.getElementById('passwordInput').value.trim();

    if (!pin) {
      this.showError('Please enter your PIN.');
      return;
    }
    if (!password) {
      this.showError('Please enter the master password.');
      return;
    }

    const user = this.users.find(u => u.pin === pin);
    if (!user) {
      this.showError('Invalid PIN. Contact the administrator.');
      return;
    }

    if (password !== this.masterPassword) {
      this.showError('Invalid password. Please try again.');
      return;
    }

    this.currentUser = user;
    this.showLoginSuccess();
    this.renderCourseList();
    this.renderNewSection();
  },
  renderNewSection() {
    const section = document.getElementById('newSection');
    const list = document.getElementById('newList');
    if (!section || !list || !this.currentUser) return;

    const newCourses = this.courses.filter(course =>
      course.isNew && this.currentUser.accessibleCourses.includes(course.id)
    );

    if (newCourses.length === 0) {
      section.hidden = true;
      list.innerHTML = '';
      return;
    }

    section.hidden = false;
    list.innerHTML = newCourses.map(course => `
      <div class="new-card">
        <div>
          <h4>${course.title}</h4>
          <p>${course.description}</p>
        </div>
        <div class="meta-row">
          <span>${course.totalModules} modules</span>
          <button class="secondary" data-id="${course.id}">Open</button>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('button[data-id]').forEach(btn => {
      btn.addEventListener('click', () => this.selectCourse(btn.dataset.id));
    });
  },
  handleLogout() {
    this.currentUser = null;
    this.currentCourse = null;
    this.currentModule = null;
    document.getElementById('loginCard').hidden = false;
    document.getElementById('contentArea').hidden = true;
    document.getElementById('userChip').hidden = true;
    document.getElementById('pinInput').value = '';
    document.getElementById('passwordInput').value = '';
    document.getElementById('loginError').hidden = true;
  },
  showError(message) {
    const errorEl = document.getElementById('loginError');
    errorEl.textContent = message;
    errorEl.hidden = false;
  },
  showLoginSuccess() {
    document.getElementById('loginCard').hidden = true;
    document.getElementById('contentArea').hidden = false;
    document.getElementById('userChip').hidden = false;
    document.getElementById('userName').textContent = this.currentUser.name;
    document.getElementById('loginError').hidden = true;
  },
  renderCourseList() {
    const courseList = document.getElementById('courseList');
    courseList.innerHTML = '';
    const accessibleCourses = this.courses.filter(c =>
      this.currentUser.accessibleCourses.includes(c.id)
    );
    accessibleCourses.forEach(course => {
      const li = document.createElement('li');
      li.innerHTML = `
        <button class="course-btn" data-id="${course.id}">
          <strong>${course.title}</strong>
          <span class="muted" style="font-size: 0.9rem;">${course.totalModules} modules • ${course.exam.totalQuestions} questions</span>
        </button>
      `;
      li.querySelector('button').addEventListener('click', () => this.selectCourse(course.id));
      courseList.appendChild(li);
    });
  },
  selectCourse(courseId) {
    this.currentCourse = this.courses.find(c => c.id === courseId);
    this.currentModule = null;
    this.updateCourseButtons();
    this.showCourseOverview();
  },
  updateCourseButtons() {
    document.querySelectorAll('.course-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.dataset.id === this.currentCourse.id) {
        btn.classList.add('active');
      }
    });
  },
  showCourseOverview() {
    document.getElementById('moduleArea').hidden = true;
    document.getElementById('examArea').hidden = true;
    document.getElementById('mockArea').hidden = true;
    document.getElementById('courseOverview').hidden = false;

    document.getElementById('courseTitle').textContent = `📖 ${this.currentCourse.title}`;
    document.getElementById('courseDescription').textContent = this.currentCourse.description;

    const meta = document.getElementById('courseMeta');
    meta.innerHTML = `
      <div class="tag">📚 ${this.currentCourse.totalModules} Modules</div>
      <div class="tag">📄 ${this.currentCourse.pdfFile}</div>
      <div class="tag">✅ ${this.currentCourse.exam.totalQuestions} Questions</div>
      <div class="tag" style="cursor: pointer; background: linear-gradient(135deg, #667eea, #764ba2); color: white;" onclick="app.showFirstModule()">
        → Start Learning
      </div>
    `;
  },
  showFirstModule() {
    if (this.currentCourse.modules.length > 0) {
      this.selectModule(this.currentCourse.modules[0].id);
    }
  },
  selectModule(moduleId) {
    this.currentModule = this.currentCourse.modules.find(m => m.id === moduleId);
    this.renderModule();
  },
  renderModule() {
    document.getElementById('courseOverview').hidden = true;
    document.getElementById('examArea').hidden = true;
    document.getElementById('mockArea').hidden = true;
    document.getElementById('moduleArea').hidden = false;

    const mod = this.currentModule;
    document.getElementById('moduleTitle').textContent = `📚 ${mod.title}`;

    let levelIcon = '🟢';
    if (mod.level === 'Intermediate') levelIcon = '🟡';
    if (mod.level === 'Advanced') levelIcon = '🔴';
    document.getElementById('moduleLevel').textContent = `${levelIcon} ${mod.level}`;

    // Objectives
    const objectives = document.getElementById('moduleObjectives');
    objectives.innerHTML = mod.objectives.map(obj => `<li>✓ ${obj}</li>`).join('');

    // Key Concepts
    const concepts = document.getElementById('moduleConcepts');
    concepts.innerHTML = mod.concepts.map(concept => `<li><strong>• ${concept}</strong></li>`).join('');

    // Examples
    const examples = document.getElementById('moduleExamples');
    examples.innerHTML = mod.examples.map(ex => `<li>💡 ${ex}</li>`).join('');

    // Practice Tasks
    const practice = document.getElementById('modulePractice');
    practice.innerHTML = mod.practice.map(task => `<li>📋 ${task}</li>`).join('');

    // Scenario Questions
    const scenariosContainer = document.getElementById('moduleScenarios');
    if (scenariosContainer) {
      const scenarios = mod.scenarioQuestions || [];
      if (scenarios.length === 0) {
        scenariosContainer.innerHTML = '<p class="muted">No scenario questions yet.</p>';
      } else {
        scenariosContainer.innerHTML = scenarios
          .map((scenario, index) => `
            <div class="scenario-card">
              <div class="scenario-question">🧩 Scenario ${index + 1}: ${scenario.question}</div>
              <button class="ghost btn-small" data-scenario="${index}">Show Answer</button>
              <div class="scenario-answer" data-answer="${index}" hidden>${scenario.answer}</div>
            </div>
          `)
          .join('');

        scenariosContainer.querySelectorAll('button[data-scenario]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = btn.getAttribute('data-scenario');
            const answerEl = scenariosContainer.querySelector(`[data-answer="${idx}"]`);
            const isHidden = answerEl.hasAttribute('hidden');
            if (isHidden) {
              answerEl.removeAttribute('hidden');
              btn.textContent = 'Hide Answer';
            } else {
              answerEl.setAttribute('hidden', '');
              btn.textContent = 'Show Answer';
            }
          });
        });
      }
    }

    // Deep Notes
    const notes = document.getElementById('moduleNotes');
    notes.innerHTML = `<p>${mod.deepNotes}</p>`;

    // PDF Viewer
    const pdfPath = `./pdfs/${this.currentCourse.pdfFile}`;
    document.getElementById('pdfViewer').src = pdfPath;

    // Progress
    const moduleIndex = this.currentCourse.modules.findIndex(m => m.id === this.currentModule.id);
    const progressPercent = ((moduleIndex + 1) / this.currentCourse.modules.length * 100);
    document.getElementById('progressInfo').innerHTML = `
      <strong style="display: block; margin-bottom: 8px;">📊 Module ${moduleIndex + 1}/${this.currentCourse.modules.length}</strong>
      <div style="height: 8px; background: #e2e8f0; border-radius: 999px; overflow: hidden; margin-bottom: 8px;">
        <div style="height: 100%; width: ${progressPercent}%; background: linear-gradient(90deg, #667eea, #48bb78); border-radius: 999px; transition: width 0.3s ease;"></div>
      </div>
      <p style="margin: 0; font-size: 0.85rem; color: #718096;">${Math.round(progressPercent)}% Complete</p>
    `;

    // Module Navigation
    this.renderModuleNavigation();
  },
  togglePdfFullscreen() {
    const pdfViewer = document.getElementById('pdfViewer');
    if (!pdfViewer) return;

    if (!document.fullscreenElement) {
      pdfViewer.requestFullscreen().catch(err => {
        console.log('Fullscreen request failed:', err);
        alert('Fullscreen not available in your browser');
      });
    } else {
      document.exitFullscreen();
    }
  },
  renderModuleNavigation() {
    const moduleArea = document.getElementById('moduleArea');
    const modules = this.currentCourse.modules;
    const currentIndex = modules.findIndex(m => m.id === this.currentModule.id);

    let nav = '<div style="display: flex; gap: 12px; margin-top: 24px; border-top: 1px solid #e2e8f0; padding-top: 12px;">';

    if (currentIndex > 0) {
      nav += `<button class="ghost" onclick="app.selectModule('${modules[currentIndex - 1].id}')">← Previous Module</button>`;
    } else {
      nav += '<div></div>';
    }

    nav += '<div style="flex: 1;"></div>';

    if (currentIndex < modules.length - 1) {
      nav += `<button class="ghost" onclick="app.selectModule('${modules[currentIndex + 1].id}')">Next Module →</button>`;
    }

    nav += '</div>';

    let navDiv = moduleArea.querySelector('[data-nav]');
    if (!navDiv) {
      navDiv = document.createElement('div');
      navDiv.setAttribute('data-nav', 'true');
      moduleArea.appendChild(navDiv);
    }
    navDiv.innerHTML = nav;
  },
  // ========== MOCK EXAM SECTION ==========
  showMock() {
    if (!this.mockData) {
      alert('Mock data is still loading. Please try again.');
      return;
    }

    document.getElementById('courseOverview').hidden = true;
    document.getElementById('moduleArea').hidden = true;
    document.getElementById('examArea').hidden = true;
    document.getElementById('mockArea').hidden = false;

    const mock = this.mockData;
    document.getElementById('mockTitle').textContent = `📝 ${mock.title}`;
    document.getElementById('mockDescription').textContent = mock.description;

    document.getElementById('mockMeta').innerHTML = `
      <div class="tag" style="background:linear-gradient(135deg,#667eea,#764ba2);color:white;">⏱ ${mock.timeAllowed}</div>
      <div class="tag" style="background:linear-gradient(135deg,#f093fb,#f5576c);color:white;">📊 ${mock.totalMarks} Total Marks</div>
      <div class="tag" style="background:linear-gradient(135deg,#43e97b,#38f9d7);color:#1a202c;">📝 ${mock.questions.length} Questions</div>
      <div class="tag" style="background:linear-gradient(135deg,#fa709a,#fee140);color:#1a202c;">🎯 Step-by-Step Solutions</div>
    `;

    const container = document.getElementById('mockQuestions');
    container.innerHTML = mock.questions.map((q, qIdx) => `
      <div class="mock-question" style="margin-bottom:32px;border:2px solid #e2e8f0;border-radius:16px;overflow:hidden;">
        <!-- Question Header -->
        <div style="padding:20px 24px;background:linear-gradient(135deg,${this.getMockGradient(qIdx)});color:white;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <h3 style="margin:0;font-size:1.2rem;">${q.title}</h3>
            <span style="background:rgba(255,255,255,0.25);padding:4px 12px;border-radius:20px;font-size:0.85rem;font-weight:600;">${q.marks} marks</span>
          </div>
        </div>

        <!-- PDF Slides Gallery -->
        ${q.slides && q.slides.length > 0 ? `
          <div style="padding:16px 24px;background:#f7fafc;border-bottom:1px solid #e2e8f0;">
            <h4 style="margin:0 0 12px 0;color:#4a5568;font-size:0.9rem;">📄 Reference Slides from Class:</h4>
            <div class="mock-slides-gallery" style="display:flex;gap:12px;overflow-x:auto;padding-bottom:8px;">
              ${q.slides.map((slide, sIdx) => `
                <div style="flex-shrink:0;text-align:center;">
                  <img src="${slide.src}" alt="${slide.caption}" 
                    style="height:180px;border-radius:8px;border:2px solid #e2e8f0;cursor:pointer;transition:transform 0.2s,box-shadow 0.2s;"
                    onclick="this.style.height=this.style.height==='180px'?'500px':'180px'"
                    onmouseover="this.style.transform='scale(1.02)';this.style.boxShadow='0 4px 15px rgba(0,0,0,0.15)';"
                    onmouseout="this.style.transform='scale(1)';this.style.boxShadow='none';"
                  />
                  <p style="margin:6px 0 0;font-size:0.75rem;color:#718096;max-width:200px;">${slide.caption}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Question Parts -->
        <div style="padding:20px 24px;">
          ${q.parts.map((part, pIdx) => `
            <div class="mock-part" style="margin-bottom:24px;padding:20px;background:linear-gradient(135deg,#f7fafc,#edf2f7);border-left:4px solid ${this.getPartColor(qIdx)};border-radius:0 12px 12px 0;">
              <!-- Part Header -->
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;">
                <span style="background:${this.getPartColor(qIdx)};color:white;padding:3px 10px;border-radius:12px;font-size:0.8rem;font-weight:700;">Part ${part.part.toUpperCase()} • ${part.marks} marks</span>
              </div>

              <!-- Question Text -->
              <p style="margin:0 0 16px;font-size:1rem;color:#1a202c;line-height:1.6;font-weight:500;">${part.question}</p>

              <!-- Step-by-Step Solution (collapsible) -->
              <button class="mock-steps-btn" data-mock-steps="q${qIdx}p${pIdx}"
                style="width:100%;padding:10px 16px;background:linear-gradient(135deg,#667eea,#764ba2);color:white;border:none;border-radius:8px;cursor:pointer;font-weight:600;font-size:0.9rem;transition:all 0.2s;margin-bottom:8px;"
                onmouseover="this.style.transform='translateY(-1px)';this.style.boxShadow='0 4px 12px rgba(102,126,234,0.4)';"
                onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='none';">
                📋 Show Step-by-Step Solution
              </button>
              <div class="mock-steps" data-mock-answer="q${qIdx}p${pIdx}" hidden>
                <div style="background:white;border-radius:10px;padding:16px;margin-top:8px;border:1px solid #e2e8f0;">
                  ${part.steps.map((step, sIdx) => `
                    <div style="display:flex;gap:12px;padding:10px 0;${sIdx < part.steps.length-1 ? 'border-bottom:1px solid #f0f0f0;':''}">
                      <span style="flex-shrink:0;width:28px;height:28px;background:linear-gradient(135deg,#667eea,#764ba2);color:white;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:0.75rem;font-weight:700;">${sIdx+1}</span>
                      <div style="flex:1;color:#2d3748;font-size:0.92rem;line-height:1.6;">${step}</div>
                    </div>
                  `).join('')}
                </div>

                <!-- Final Answer -->
                <div style="margin-top:12px;padding:14px;background:linear-gradient(135deg,#ecfccb,#d9f99d);border-radius:10px;border-left:4px solid #22c55e;">
                  <strong style="color:#166534;display:block;margin-bottom:6px;">✅ Model Answer:</strong>
                  <p style="margin:0;color:#15803d;font-size:0.92rem;line-height:1.6;">${part.answer}</p>
                </div>

                <!-- Exam Tip -->
                <div style="margin-top:10px;padding:12px;background:linear-gradient(135deg,#fef3c7,#fde68a);border-radius:10px;border-left:4px solid #f59e0b;">
                  <p style="margin:0;color:#92400e;font-size:0.85rem;line-height:1.5;">${part.tip}</p>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');

    // Add click handlers for step toggles
    container.querySelectorAll('.mock-steps-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-mock-steps');
        const answerEl = container.querySelector(`[data-mock-answer="${key}"]`);
        const isHidden = answerEl.hasAttribute('hidden');
        if (isHidden) {
          answerEl.removeAttribute('hidden');
          btn.textContent = '🔽 Hide Solution';
          btn.style.background = 'linear-gradient(135deg, #48bb78, #38a169)';
        } else {
          answerEl.setAttribute('hidden', '');
          btn.textContent = '📋 Show Step-by-Step Solution';
          btn.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
        }
      });
    });

    // Update progress area
    document.getElementById('progressInfo').innerHTML = `
      <strong style="display: block; margin-bottom: 8px;">📝 Mock Exam Mode</strong>
      <p style="margin: 0; font-size: 0.85rem; color: #718096;">Practice with step-by-step solutions</p>
    `;
  },
  hideMock() {
    document.getElementById('mockArea').hidden = true;
    if (this.currentCourse) {
      this.showCourseOverview();
    } else {
      document.getElementById('courseOverview').hidden = false;
    }
  },
  getMockGradient(idx) {
    const gradients = [
      '#667eea, #764ba2',
      '#f093fb, #f5576c',
      '#43e97b, #38f9d7',
      '#fa709a, #fee140'
    ];
    return gradients[idx % gradients.length];
  },
  getPartColor(idx) {
    const colors = ['#667eea', '#f5576c', '#43e97b', '#fa709a'];
    return colors[idx % colors.length];
  },
  // ========== EXAM SECTION ==========
  showExam() {
    document.getElementById('courseOverview').hidden = true;
    document.getElementById('moduleArea').hidden = true;
    document.getElementById('mockArea').hidden = true;
    document.getElementById('examArea').hidden = false;

    const exam = this.currentCourse.exam;
    document.getElementById('examTitle').textContent = `📝 ${exam.title}`;
    document.getElementById('examIntro').textContent = `${exam.intro} (Passing Score: ${exam.passingScore}%)`;

    const form = document.getElementById('examForm');
    form.innerHTML = exam.questions.map((q, idx) => `
      <div class="question" style="margin-bottom: 24px; padding: 16px; background: linear-gradient(135deg, #f7fafc, #edf2f7); border-left: 4px solid #667eea; border-radius: 12px;">
        <h3 style="margin: 0 0 12px 0; font-size: 1rem; color: #1a202c;">Q${idx + 1}. ${q.question}</h3>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${q.options.map((opt, i) => `
            <label style="display: flex; align-items: center; gap: 10px; cursor: pointer; padding: 10px; background: white; border-radius: 8px; transition: all 0.2s;">
              <input type="radio" name="q${q.id}" value="${i}" style="width: 18px; height: 18px; cursor: pointer;" />
              <span style="flex: 1;">${opt}</span>
            </label>
          `).join('')}
        </div>
      </div>
    `).join('');

    document.getElementById('examResult').hidden = true;
  },
  hideExam() {
    this.renderModule();
  },
  submitExam() {
    const exam = this.currentCourse.exam;
    const form = document.getElementById('examForm');
    let correctCount = 0;
    const answers = [];

    exam.questions.forEach(q => {
      const selected = form.querySelector(`input[name="q${q.id}"]:checked`);
      if (selected) {
        const answerIndex = parseInt(selected.value);
        answers.push({ questionId: q.id, selected: answerIndex, correct: q.correct });
        if (answerIndex === q.correct) correctCount++;
      } else {
        answers.push({ questionId: q.id, selected: -1, correct: q.correct });
      }
    });

    const percentage = (correctCount / exam.questions.length) * 100;
    const passed = percentage >= exam.passingScore;

    const resultDiv = document.getElementById('examResult');
    resultDiv.innerHTML = `
      <div style="padding: 20px; background: ${passed ? 'linear-gradient(135deg, #ecfccb, #c6f6d5)' : 'linear-gradient(135deg, #fecaca, #fed7d7)'}; border-radius: 10px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 12px 0; font-size: 1.3rem; color: ${passed ? '#166534' : '#991b1b'};">
          ${passed ? '✅ PASSED!' : '❌ NOT PASSED'}
        </h3>
        <p style="margin: 0 0 12px 0; font-size: 1.2rem; color: ${passed ? '#15803d' : '#b91c1c'};">
          Score: <strong>${correctCount}/${exam.questions.length} (${Math.round(percentage)}%)</strong>
        </p>
        <p style="margin: 0; color: #666;">Passing Score Required: ${exam.passingScore}%</p>
      </div>
      <div style="margin-top: 20px; border-top: 2px solid #e2e8f0; padding-top: 20px;">
        <h3 style="margin: 20px 0 16px 0;">📋 Detailed Review</h3>
        ${answers.map(ans => {
          const q = exam.questions.find(x => x.id === ans.questionId);
          const isCorrect = ans.selected === ans.correct;
          const notAnswered = ans.selected === -1;
          return `
            <div style="margin-bottom: 20px; padding: 16px; background: ${isCorrect ? '#f0fdf4' : notAnswered ? '#fef3c7' : '#fef2f2'}; border-left: 4px solid ${isCorrect ? '#22c55e' : notAnswered ? '#eab308' : '#ef4444'}; border-radius: 8px;">
              <strong style="color: #1a202c; display: block; margin-bottom: 8px;">Q: ${q.question}</strong>
              <p style="margin: 8px 0; color: ${isCorrect ? '#16a34a' : notAnswered ? '#92400e' : '#dc2626'}; font-weight: 500;">
                Your answer: <span>${notAnswered ? '(Not answered)' : q.options[ans.selected]}</span>
              </p>
              <p style="margin: 8px 0; color: #15803d; font-weight: 500;">✓ Correct: ${q.options[ans.correct]}</p>
              <p style="margin: 12px 0 0 0; color: #666; font-size: 0.95rem; font-style: italic;">💡 ${q.explanation}</p>
            </div>
          `;
        }).join('')}
      </div>
    `;
    resultDiv.hidden = false;
  }
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => app.init());

