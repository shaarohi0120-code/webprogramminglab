const subjectForm = document.getElementById('subject-form');
const subjectsGrid = document.getElementById('subjects-grid');
const emptyMsg = document.getElementById('empty-msg');
const targetInput = document.getElementById('target-percent');
const overallPercentEl = document.getElementById('overall-percent');
const overallClassesEl = document.getElementById('overall-classes');
const overallStatusEl = document.getElementById('overall-status');

let subjects = JSON.parse(localStorage.getItem('attendanceData')) || [];

// Add new subject
subjectForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('sub-name').value.trim();
  const attended = parseInt(document.getElementById('sub-attended').value);
  const total = parseInt(document.getElementById('sub-total').value);

  if (attended > total) {
    alert('Attended classes cannot be greater than total classes held!');
    return;
  }

  subjects.push({
    id: Date.now(),
    name,
    attended,
    total
  });

  saveAndRender();
  subjectForm.reset();
});

// Mark Attended (+1 Attended, +1 Total)
function markAttended(id) {
  const sub = subjects.find(s => s.id === id);
  if (sub) {
    sub.attended += 1;
    sub.total += 1;
    saveAndRender();
  }
}

// Mark Missed (+0 Attended, +1 Total)
function markMissed(id) {
  const sub = subjects.find(s => s.id === id);
  if (sub) {
    sub.total += 1;
    saveAndRender();
  }
}

// Delete subject
function deleteSubject(id) {
  subjects = subjects.filter(s => s.id !== id);
  saveAndRender();
}

// Calculate exact bunk or recovery classes
function getAttendanceAdvice(attended, total, targetPercent) {
  const target = targetPercent / 100;
  const currentPercent = total > 0 ? (attended / total) * 100 : 0;

  if (currentPercent >= targetPercent) {
    // Formula: (attended / (total + x)) >= target  =>  x = floor((attended / target) - total)
    const safeBunks = Math.floor((attended / target) - total);
    return {
      isSafe: true,
      message: safeBunks > 0
        ? `✅ Safe! You can bunk ${safeBunks} next class${safeBunks > 1 ? 'es' : ''}.`
        : `⚠️ On the edge! Don't miss the next class.`
    };
  } else {
    // Formula: ((attended + x) / (total + x)) >= target  =>  x = ceil((target * total - attended) / (1 - target))
    if (target >= 1) return { isSafe: false, message: '❌ Cannot reach 100% now.' };
    const needed = Math.ceil(((target * total) - attended) / (1 - target));
    return {
      isSafe: false,
      message: `🚨 Attend next ${needed} class${needed > 1 ? 'es' : ''} in a row to hit ${targetPercent}%.`
    };
  }
}

function saveAndRender() {
  localStorage.setItem('attendanceData', JSON.stringify(subjects));
  render();
}

function render() {
  const target = parseFloat(targetInput.value) || 75;
  subjectsGrid.innerHTML = '';

  if (subjects.length === 0) {
    emptyMsg.style.display = 'block';
    overallPercentEl.textContent = '0.0%';
    overallClassesEl.textContent = '0 / 0';
    overallStatusEl.textContent = 'No Data';
    overallStatusEl.className = 'status-badge neutral';
    return;
  }

  emptyMsg.style.display = 'none';

  let totalAttended = 0;
  let totalHeld = 0;

  subjects.forEach(sub => {
    totalAttended += sub.attended;
    totalHeld += sub.total;

    const percent = ((sub.attended / sub.total) * 100).toFixed(1);
    const advice = getAttendanceAdvice(sub.attended, sub.total, target);

    const card = document.createElement('div');
    card.className = 'sub-card';
    card.innerHTML = `
      <div>
        <div class="sub-header">
          <span class="sub-title">${sub.name}</span>
          <button class="delete-btn" onclick="deleteSubject(${sub.id})" title="Delete">✕</button>
        </div>
        <div class="sub-stats">
          <span class="big-percent ${advice.isSafe ? 'text-safe' : 'text-danger'}">${percent}%</span>
          <span><strong>${sub.attended}</strong> / ${sub.total} classes</span>
        </div>
        <div class="status-badge ${advice.isSafe ? 'badge-safe' : 'badge-danger'}">
          ${advice.message}
        </div>
      </div>
      <div class="quick-actions">
        <button class="btn-attend" onclick="markAttended(${sub.id})">+ Attended</button>
        <button class="btn-miss" onclick="markMissed(${sub.id})">+ Missed</button>
      </div>
    `;
    subjectsGrid.appendChild(card);
  });

  // Update overall summary
  const overallPercent = ((totalAttended / totalHeld) * 100).toFixed(1);
  overallPercentEl.textContent = `${overallPercent}%`;
  overallClassesEl.textContent = `${totalAttended} / ${totalHeld}`;

  if (parseFloat(overallPercent) >= target) {
    overallStatusEl.textContent = `Above ${target}% Target`;
    overallStatusEl.className = 'status-badge badge-safe';
  } else {
    overallStatusEl.textContent = `Below ${target}% Target`;
    overallStatusEl.className = 'status-badge badge-danger';
  }
}

targetInput.addEventListener('input', render);
render();