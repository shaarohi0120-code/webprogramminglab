// DOM Elements
const subjectForm = document.getElementById('subject-form');
const subjectsBody = document.getElementById('subjects-body');
const emptyState = document.getElementById('empty-state');
const sgpaDisplay = document.getElementById('sgpa-display');
const creditsDisplay = document.getElementById('credits-display');
const percentageDisplay = document.getElementById('percentage-display');
const targetInput = document.getElementById('target-sgpa');
const progressFill = document.getElementById('progress-fill');
const goalStatus = document.getElementById('goal-status');
const clearAllBtn = document.getElementById('clear-all-btn');
const themeToggle = document.getElementById('theme-toggle');

// Grade label mapping
const gradeLabels = {
  10: 'O',
  9: 'A+',
  8: 'A',
  7: 'B+',
  6: 'B',
  5: 'C',
  4: 'P',
  0: 'F'
};

// Load saved subjects from localStorage
let subjects = JSON.parse(localStorage.getItem('sgpaSubjects')) || [];

// Initialize App
function init() {
  renderTable();
  updateMetrics();
}

// Add Subject Event
subjectForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('subject-name').value.trim();
  const credits = parseFloat(document.getElementById('subject-credits').value);
  const gradePoint = parseFloat(document.getElementById('subject-grade').value);

  const newSubject = {
    id: Date.now(),
    name,
    credits,
    gradePoint,
    gradeLetter: gradeLabels[gradePoint]
  };

  subjects.push(newSubject);
  saveAndRender();
  subjectForm.reset();
});

// Delete Single Subject
function deleteSubject(id) {
  subjects = subjects.filter(sub => sub.id !== id);
  saveAndRender();
}

// Clear All Subjects
clearAllBtn.addEventListener('click', () => {
  if (subjects.length > 0 && confirm('Clear all subjects from this semester?')) {
    subjects = [];
    saveAndRender();
  }
});

// Update Target Goal Live
targetInput.addEventListener('input', updateMetrics);

// Save to localStorage and refresh UI
function saveAndRender() {
  localStorage.setItem('sgpaSubjects', JSON.stringify(subjects));
  renderTable();
  updateMetrics();
}

// Render Table Rows
function renderTable() {
  subjectsBody.innerHTML = '';

  if (subjects.length === 0) {
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  subjects.forEach(sub => {
    const row = document.createElement('tr');
    const earnedPoints = sub.credits * sub.gradePoint;

    row.innerHTML = `
      <td><strong>${sub.name}</strong></td>
      <td>${sub.credits}</td>
      <td>${sub.gradeLetter} (${sub.gradePoint})</td>
      <td>${earnedPoints}</td>
      <td><button class="delete-btn" onclick="deleteSubject(${sub.id})">Remove</button></td>
    `;
    subjectsBody.appendChild(row);
  });
}

// Calculate SGPA, Credits, Percentage & Goal Progress
function updateMetrics() {
  const totalCredits = subjects.reduce((sum, sub) => sum + sub.credits, 0);
  const totalPoints = subjects.reduce((sum, sub) => sum + (sub.credits * sub.gradePoint), 0);

  const sgpa = totalCredits > 0 ? (totalPoints / totalCredits) : 0;
  // Standard 10-point CGPA/SGPA to percentage conversion
  const percentage = sgpa > 0 ? (sgpa * 9.5) : 0;

  sgpaDisplay.textContent = sgpa.toFixed(2);
  creditsDisplay.textContent = totalCredits;
  percentageDisplay.textContent = `${Math.min(percentage, 100).toFixed(1)}%`;

  // Update Target Progress Bar
  const target = parseFloat(targetInput.value) || 10;
  const progressPercent = totalCredits > 0 ? Math.min((sgpa / target) * 100, 100) : 0;
  progressFill.style.width = `${progressPercent}%`;

  if (totalCredits === 0) {
    goalStatus.textContent = 'Add subjects below to track your target progress.';
    progressFill.style.backgroundColor = 'var(--primary)';
  } else if (sgpa >= target) {
    goalStatus.textContent = `🎉 Goal reached! Your SGPA (${sgpa.toFixed(2)}) meets or beats your ${target} target.`;
    progressFill.style.backgroundColor = '#10b981'; // Green
  } else {
    const diff = (target - sgpa).toFixed(2);
    goalStatus.textContent = `You are ${diff} points away from your target SGPA of ${target}.`;
    progressFill.style.backgroundColor = 'var(--primary)';
  }
}

// Dark Mode Toggle
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  themeToggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
});

// Start app
init();