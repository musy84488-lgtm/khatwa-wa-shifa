
// Mobile menu toggle
function toggleMenu() {
  document.querySelector('.nav-links').classList.toggle('open');
}

// FAQ accordion
function toggleFaq(el) {
  const item = el.parentElement;
  const isOpen = item.classList.contains('open');

  // Close all
  document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));

  // Open clicked if wasn't open
  if (!isOpen) {
    item.classList.add('open');
  }
}

// Toast notification
function showToast(message, type = 'success') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = 'toast ' + type;

  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// Form submission handler (sends to Formspree)
function handleFormSubmit(e, formId) {
  e.preventDefault();
  const form = e.target;
  const btn = form.querySelector('button[type="submit"]');
  const originalText = btn.innerHTML;

  btn.innerHTML = 'جاري الإرسال...';
  btn.disabled = true;

  const formData = new FormData(form);

  fetch(form.action, {
    method: 'POST',
    body: formData,
    headers: { 'Accept': 'application/json' }
  })
  .then(response => {
    if (response.ok) {
      showToast('تم إرسال الطلب بنجاح! سنتواصل معك قريباً', 'success');
      form.reset();
    } else {
      showToast('حدث خطأ، يرجى المحاولة مرة أخرى', 'error');
    }
  })
  .catch(() => {
    showToast('حدث خطأ في الاتصال، يرجى المحاولة لاحقاً', 'error');
  })
  .finally(() => {
    btn.innerHTML = originalText;
    btn.disabled = false;
  });

  return false;
}

// Active nav link
function setActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === current || (current === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

document.addEventListener('DOMContentLoaded', setActiveNav);


// ===== LOCAL STORAGE HELPERS =====
function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function loadData(key, defaultVal) {
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : defaultVal;
}

// ===== PATIENT PROFILE DATA =====
const defaultPatient = {
  name: "أحمد محمد",
  phone: "0938123456",
  province: "دمشق",
  area: "المزة",
  age: 45,
  gender: "ذكر",
  case: "آلام أسفل الظهر",
  specialty: "عظام وعمود فقري",
  registeredDate: "2026-05-15",
  appointments: [
    { id: 1, date: "2026-05-25", time: "10:00 ص", therapist: "د. خالد العلي", status: "confirmed", type: "جلسة علاجية" },
    { id: 2, date: "2026-05-28", time: "12:00 م", therapist: "د. خالد العلي", status: "pending", type: "متابعة" },
    { id: 3, date: "2026-05-20", time: "09:00 ص", therapist: "د. خالد العلي", status: "completed", type: "جلسة تقييم" }
  ],
  treatmentPlan: {
    diagnosis: "انزلاق غضروفي بسيط L4-L5 مع تشنج عضلي",
    startDate: "2026-05-20",
    duration: "4 أسابيع",
    progress: 35,
    exercises: [
      { name: "تمديد الظهر", reps: "10 مرات", sets: "3 مجموعات", daily: "3 مرات", visual: "back-extension" },
      { name: "تقوية عضلات البطن", reps: "15 مرة", sets: "3 مجموعات", daily: "2 مرة", visual: "core-strength" },
      { name: "تمارين القطنية", reps: "20 مرة", sets: "2 مجموعات", daily: "3 مرات", visual: "lumbar-rotation" }
    ],
    notes: "تجنب رفع الأثقال. نام على ظهرك مع وضع وسادة تحت ركبتك."
  }
};

// ===== THERAPIST PROFILE DATA =====
const defaultTherapist = {
  name: "د. خالد العلي",
  phone: "0938765432",
  province: "دمشق",
  area: "المزة - المalki",
  specialty: "عظام وعمود فقري",
  experience: 8,
  certificates: "بكالوريوس علاج طبيعي - جامعة دمشق",
  homeVisits: true,
  rating: 4.8,
  patientsCount: 124,
  registeredDate: "2025-03-10",
  appointments: [
    { id: 1, date: "2026-05-25", time: "10:00 ص", patient: "أحمد محمد", status: "confirmed", type: "جلسة علاجية" },
    { id: 2, date: "2026-05-25", time: "02:00 م", patient: "فاطمة علي", status: "confirmed", type: "جلسة علاجية" },
    { id: 3, date: "2026-05-26", time: "11:00 ص", patient: "محمود حسن", status: "pending", type: "جلسة أولى" },
    { id: 4, date: "2026-05-28", time: "12:00 م", patient: "أحمد محمد", status: "pending", type: "متابعة" }
  ],
  treatmentPlans: [
    { patient: "أحمد محمد", condition: "انزلاق غضروفي", date: "2026-05-20", status: "active" },
    { patient: "فاطمة علي", condition: "شلل أطفال", date: "2026-05-18", status: "active" }
  ]
};

// Initialize demo data if not exists
if (!localStorage.getItem('patientData')) {
  saveData('patientData', defaultPatient);
}
if (!localStorage.getItem('therapistData')) {
  saveData('therapistData', defaultTherapist);
}

// ===== RENDER APPOINTMENTS TABLE =====
function renderAppointments(tableId, appointments, isTherapist) {
  const tbody = document.querySelector(`#${tableId} tbody`);
  if (!tbody) return;

  tbody.innerHTML = appointments.map(appt => {
    const statusClass = {
      pending: 'status-pending',
      confirmed: 'status-confirmed',
      completed: 'status-completed',
      cancelled: 'status-cancelled'
    }[appt.status] || 'status-pending';

    const statusText = {
      pending: 'قيد الانتظار',
      confirmed: 'مؤكد',
      completed: 'مكتمل',
      cancelled: 'ملغي'
    }[appt.status] || appt.status;

    const person = isTherapist ? appt.patient : appt.therapist;

    return `
      <tr>
        <td>${appt.date}</td>
        <td>${appt.time}</td>
        <td>${person}</td>
        <td>${appt.type}</td>
        <td><span class="status-badge ${statusClass}">${statusText}</span></td>
        <td>
          ${appt.status === 'pending' ? 
            `<button class="btn btn-primary" style="padding:6px 14px;font-size:0.85rem;" onclick="confirmAppt(${appt.id})">تأكيد</button>` : 
            (appt.status === 'confirmed' ? 
              `<button class="btn btn-outline" style="padding:6px 14px;font-size:0.85rem;" onclick="completeAppt(${appt.id})">إكمال</button>` : '-')
          }
        </td>
      </tr>
    `;
  }).join('');
}

function confirmAppt(id) {
  const data = loadData('therapistData', defaultTherapist);
  const appt = data.appointments.find(a => a.id === id);
  if (appt) {
    appt.status = 'confirmed';
    saveData('therapistData', data);
    renderAppointments('therapist-appointments', data.appointments, true);
    showToast('تم تأكيد الموعد بنجاح', 'success');
  }
}

function completeAppt(id) {
  const data = loadData('therapistData', defaultTherapist);
  const appt = data.appointments.find(a => a.id === id);
  if (appt) {
    appt.status = 'completed';
    saveData('therapistData', data);
    renderAppointments('therapist-appointments', data.appointments, true);
    showToast('تم إكمال الموعد', 'success');
  }
}

// ===== RENDER PATIENT INFO =====
function renderPatientInfo() {
  const data = loadData('patientData', defaultPatient);

  const fields = ['name', 'phone', 'province', 'area', 'age', 'gender', 'case', 'specialty', 'registeredDate'];
  fields.forEach(field => {
    const el = document.getElementById(`p-${field}`);
    if (el) el.textContent = data[field] || '-';
  });

  // Progress
  const progressEl = document.getElementById('p-progress');
  const progressBar = document.getElementById('p-progress-bar');
  if (progressEl && progressBar) {
    progressEl.textContent = data.treatmentPlan.progress + '%';
    progressBar.style.width = data.treatmentPlan.progress + '%';
  }
}

// ===== RENDER THERAPIST INFO =====
function renderTherapistInfo() {
  const data = loadData('therapistData', defaultTherapist);

  const fields = ['name', 'phone', 'province', 'area', 'specialty', 'experience', 'certificates', 'rating', 'patientsCount', 'registeredDate'];
  fields.forEach(field => {
    const el = document.getElementById(`t-${field}`);
    if (el) el.textContent = data[field] || '-';
  });

  const homeVisitsEl = document.getElementById('t-homeVisits');
  if (homeVisitsEl) homeVisitsEl.textContent = data.homeVisits ? 'نعم' : 'لا';
}

// ===== RENDER TREATMENT PLAN (PATIENT) =====
function renderPatientPlan() {
  const data = loadData('patientData', defaultPatient);
  const plan = data.treatmentPlan;

  const diagnosisEl = document.getElementById('plan-diagnosis');
  if (diagnosisEl) diagnosisEl.textContent = plan.diagnosis;

  const durationEl = document.getElementById('plan-duration');
  if (durationEl) durationEl.textContent = plan.duration;

  const progressEl = document.getElementById('plan-progress-text');
  const progressBar = document.getElementById('plan-progress-bar');
  if (progressEl && progressBar) {
    progressEl.textContent = plan.progress + '%';
    progressBar.style.width = plan.progress + '%';
  }

  const notesEl = document.getElementById('plan-notes');
  if (notesEl) notesEl.textContent = plan.notes;

  // Render exercises with SVG visuals
  const container = document.getElementById('plan-exercises');
  if (container) {
    container.innerHTML = plan.exercises.map((ex, i) => `
      <div class="exercise-card">
        <div class="exercise-visual">
          ${getExerciseSVG(ex.visual)}
        </div>
        <div class="exercise-info">
          <h4>${i+1}. ${ex.name}</h4>
          <p>${getExerciseDesc(ex.visual)}</p>
          <div class="exercise-meta">
            <span class="meta-tag">🔁 ${ex.reps}</span>
            <span class="meta-tag">📊 ${ex.sets}</span>
            <span class="meta-tag">📅 ${ex.daily}</span>
          </div>
        </div>
      </div>
    `).join('');
  }
}

// ===== RENDER TREATMENT PLAN CREATOR (THERAPIST) =====
function renderTherapistPlans() {
  const data = loadData('therapistData', defaultTherapist);
  const container = document.getElementById('therapist-plans-list');
  if (container) {
    container.innerHTML = data.treatmentPlans.map(plan => `
      <div class="exercise-card" style="cursor:pointer;" onclick="showPlanDetail('${plan.patient}')">
        <div class="exercise-visual" style="font-size:2.5rem;">📋</div>
        <div class="exercise-info">
          <h4>${plan.patient}</h4>
          <p>التشخيص: ${plan.condition}</p>
          <div class="exercise-meta">
            <span class="meta-tag">📅 ${plan.date}</span>
            <span class="meta-tag" style="background:#d1fae5;color:#065f46;">${plan.status === 'active' ? 'نشط' : 'مكتمل'}</span>
          </div>
        </div>
      </div>
    `).join('');
  }
}

// ===== EXERCISE SVGs =====
function getExerciseSVG(type) {
  const svgs = {
    'back-extension': `<svg viewBox="0 0 100 100"><rect x="35" y="20" width="30" height="50" rx="5" fill="#0d9488" opacity="0.3"/><rect x="40" y="25" width="20" height="40" rx="3" fill="#0d9488"/><circle cx="50" cy="15" r="8" fill="#f59e0b"/><line x1="50" y1="23" x2="50" y2="35" stroke="#0d9488" stroke-width="3"/><path d="M35 40 Q50 30 65 40" stroke="#0d9488" stroke-width="3" fill="none"/><text x="50" y="85" text-anchor="middle" font-size="10" fill="#6b7280">تمديد</text></svg>`,
    'core-strength': `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="25" fill="none" stroke="#0d9488" stroke-width="4" stroke-dasharray="10,5"/><circle cx="50" cy="50" r="15" fill="#0d9488" opacity="0.3"/><circle cx="50" cy="50" r="8" fill="#0d9488"/><text x="50" y="85" text-anchor="middle" font-size="10" fill="#6b7280">تقوية</text></svg>`,
    'lumbar-rotation': `<svg viewBox="0 0 100 100"><rect x="30" y="30" width="40" height="40" rx="5" fill="none" stroke="#0d9488" stroke-width="3"/><path d="M50 30 Q70 50 50 70" stroke="#f59e0b" stroke-width="3" fill="none" stroke-dasharray="5,3"/><circle cx="50" cy="50" r="5" fill="#0d9488"/><text x="50" y="85" text-anchor="middle" font-size="10" fill="#6b7280">دوران</text></svg>`
  };
  return svgs[type] || svgs['back-extension'];
}

function getExerciseDesc(type) {
  const descs = {
    'back-extension': 'استلقِ على بطنك وارفع جذعك للأعلى ببطء. خلّي ظهرك مستقيم ولا ترفع راسك كتير.',
    'core-strength': 'استلقِ على ظهرك واثنِ ركبتك. شدّ عضلات بطنك وارفع جذعك شوي. تنفس بعمق.',
    'lumbar-rotation': 'استلقِ على ظهرك مع ثني ركبتك. حرّك ركبتك يمين وشمال ببطء بدون ما ترفع كتافك.'
  };
  return descs[type] || 'اتبع تعليمات المعالج بدقة';
}

// ===== MODAL =====
function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// ===== DAY SELECTOR =====
function selectDay(btn) {
  document.querySelectorAll('.day-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  showToast('تم اختيار: ' + btn.textContent, 'success');
}

// ===== INIT ON DOM READY =====
document.addEventListener('DOMContentLoaded', () => {
  renderPatientInfo();
  renderTherapistInfo();
  renderPatientPlan();
  renderTherapistPlans();

  const patientAppts = loadData('patientData', defaultPatient).appointments;
  renderAppointments('patient-appointments', patientAppts, false);

  const therapistAppts = loadData('therapistData', defaultTherapist).appointments;
  renderAppointments('therapist-appointments', therapistAppts, true);
});
