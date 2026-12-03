const STORAGE_KEY = "clinic_appointments";

function loadAppointments() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveAppointments(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

const form = document.getElementById("appointment-form");
if (form) {
  const doctorSelect = document.getElementById("doctor-select");
  const timeSelect = document.getElementById("time-select");
  const dateInput = document.getElementById("date-input");
  const resultBox = document.getElementById("form-result");

  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString().split("T")[0];

  doctorSelect.insertAdjacentHTML("beforeend",
    DOCTORS.map(d => `<option value="${d.id}">${d.name} — ${d.spec}</option>`).join(""));

  dateInput.min = today;

  function getBusySlots(doctorId, date) {
    return loadAppointments()
      .filter(a => a.doctorId === doctorId && a.date === date)
      .map(a => a.time);
  }

  function fillSlots(keepSelection) {
    const chosen = keepSelection ? timeSelect.value : "";
    const doctorId = doctorSelect.value;
    const date = dateInput.value;

    if (!doctorId || !date) {
      const hint = !doctorId ? "Сначала выберите врача" : "Сначала выберите дату";
      timeSelect.innerHTML = `<option value="">${hint}</option>`;
      return;
    }

    const busy = getBusySlots(doctorId, date);
    timeSelect.innerHTML = `<option value="">Выберите время</option>` +
      TIME_SLOTS.map(t =>
        busy.includes(t)
          ? `<option value="${t}" disabled>${t} — занято</option>`
          : `<option value="${t}"${t === chosen ? " selected" : ""}>${t}</option>`
      ).join("");
  }

  doctorSelect.addEventListener("change", () => fillSlots(true));
  dateInput.addEventListener("change", () => fillSlots(true));
  fillSlots(false); 

  form.addEventListener("submit", e => {
    e.preventDefault();

    if (!form.reportValidity()) return;

    const data = Object.fromEntries(new FormData(form));
    const doctor = DOCTORS.find(d => d.id === Number(data.doctor));

    if (!doctor) {
      resultBox.innerHTML = `<p class="error">Выберите врача.</p>`;
      return;
    }
    if (!data.date) {
      resultBox.innerHTML = `<p class="error">Выберите дату приёма.</p>`;
      return;
    }
    if (!data.time) {
      resultBox.innerHTML = `<p class="error">Выберите время приёма.</p>`;
      return;
    }

    const appointments = loadAppointments();
    appointments.push({
      id: Date.now(),
      name: data.name,
      phone: data.phone,
      doctorId: data.doctor,
      doctorName: doctor.name,
      date: data.date,
      time: data.time,
      comment: data.comment || ""
    });
    saveAppointments(appointments);

    resultBox.innerHTML = `
      <div class="success">
        <strong>Заявка отправлена!</strong><br>
        ${data.name}, вы записаны к врачу ${doctor.name} на ${data.date} в ${data.time}.
        Администратор перезвонит на ${data.phone}.
      </div>`;
    form.reset();
    fillSlots(false);
    renderList();
  });

  function renderList() {
    const box = document.getElementById("appointments-list");
    const list = loadAppointments();
    if (!list.length) {
      box.innerHTML = `<p class="muted">Пока записей нет.</p>`;
      return;
    }
    box.innerHTML = list.map(a => `
      <div class="card appointment-row">
        <strong>${a.date} в ${a.time}</strong> — ${a.doctorName}
        <p class="muted">${a.name}, ${a.phone}</p>
        <button class="btn btn--small btn--danger js-cancel" data-id="${a.id}">Отменить</button>
      </div>
    `).join("");
  }

  document.getElementById("appointments-list").addEventListener("click", e => {
    const btn = e.target.closest(".js-cancel");
    if (!btn) return;
    saveAppointments(loadAppointments().filter(a => a.id !== Number(btn.dataset.id)));
    renderList();
    fillSlots(false);
  });

  document.getElementById("clear-appointments").addEventListener("click", () => {
    saveAppointments([]);
    renderList();
  });

  renderList();
}
