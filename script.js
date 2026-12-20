// ====================================================================
// Starter Script: Workshop TCAS Study Planner (ฉบับกระชับสำหรับมือใหม่)
// เป้าหมาย: ทำทีละด่าน (ด่าน 1 -> 5) เซฟแล้วรีเฟรชดูผลทุกด่าน!
// ====================================================================
console.log("TCAS Study Planner เชื่อมติดแล้ว!");

// ชื่อ Key สำหรับเก็บข้อมูลใน LocalStorage
const STORAGE_KEY = "tcas_planner_lite";

// --------------------------------------------------------------------
// จับคู่ Element จากหน้า HTML มารอไว้ให้พร้อมเขียน Logic ทันที
// --------------------------------------------------------------------
const themeBtn = document.querySelector("#themeBtn");

const summaryCard = document.querySelector("#summaryCard");
const statusBadge = document.querySelector("#statusBadge");
const progressFill = document.querySelector("#progressFill");
const doneCountEl = document.querySelector("#doneCount");
const totalCountEl = document.querySelector("#totalCount");
const progressPercentEl = document.querySelector("#progressPercent");
const statusMsg = document.querySelector("#statusMsg");

const planForm = document.querySelector("#planForm");
const planInput = document.querySelector("#planInput");
const errorMsg = document.querySelector("#errorMsg");

const clearAllBtn = document.querySelector("#clearAllBtn");
const planList = document.querySelector("#planList");

// ข้อมูลเริ่มต้นจะแสดงเมื่อยังไม่มีข้อมูลที่บันทึกไว้
let plans = [
  { title: "ทบทวน TGAT ภาษาอังกฤษ", done: true },
  { title: "ฝึกทำโจทย์ A-Level คณิต บทที่ 1", done: false }
];

// โหลดข้อมูลเก่าจาก LocalStorage ถ้ามี
try {
  const savedPlans = localStorage.getItem(STORAGE_KEY);
  if (savedPlans !== null) {
    const parsedPlans = JSON.parse(savedPlans);
    if (Array.isArray(parsedPlans)) {
      plans = [];
      parsedPlans.forEach((item) => {
        if (item && typeof item.title === "string") {
          plans.push({
            title: item.title,
            done: item.done === true
          });
        }
      });
    }
  }
} catch (error) {
  console.log("อ่านแผนที่บันทึกไว้ไม่ได้ ใช้แผนตัวอย่างแทน", error);
}

function savePlans() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
  } catch (error) {
    console.log("เบราว์เซอร์บันทึกแผนนี้ไม่ได้", error);
  }
}

// ====================================================================
// ด่าน 1 (10 นาที): ปุ่มสลับโหมดสี (Dark Mode)
// โจทย์: พอกดปุ่ม themeBtn ให้สลับคลาส "dark-mode" บน document.body
// ====================================================================
themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");

  if (document.body.classList.contains("dark-mode")) {
    themeBtn.textContent = "☀️ โหมดสว่าง";
    themeBtn.setAttribute("aria-pressed", "true");
  } else {
    themeBtn.textContent = "🌙 โหมดมืด";
    themeBtn.setAttribute("aria-pressed", "false");
  }
});


// ====================================================================
// ด่าน 2 (20 นาที): วาดรายการ + นับจำนวนบทที่อ่านจบ + คำนวณ %
// และ ด่าน 3 (15 นาที): ใส่ if / else if / else เปลี่ยนสีการ์ดสรุปตาม %
// ====================================================================
function renderList() {
  planList.innerHTML = "";
  let doneCount = 0;

  if (plans.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-state";
    emptyItem.textContent = "ยังไม่มีแผนอ่านหนังสือ — ลองเพิ่มหัวข้อแรกด้านบนได้เลย!";
    planList.appendChild(emptyItem);
  }

  // วนลูปวาดทีละรายการ + นับจำนวนบทที่อ่านจบแล้ว
  plans.forEach((item, index) => {
    if (item.done) {
      doneCount = doneCount + 1;
    }

    const li = document.createElement("li");
    li.className = item.done ? "plan-item is-done" : "plan-item";
    li.innerHTML = `
      <label class="plan-left">
        <input type="checkbox" ${item.done ? "checked" : ""} />
        <span class="plan-title"></span>
      </label>
      <button type="button" class="btn-brutal danger small">ลบ</button>
    `;

    const checkbox = li.querySelector('input[type="checkbox"]');
    const deleteButton = li.querySelector("button");
    li.querySelector(".plan-title").textContent = item.title;
    checkbox.setAttribute("aria-label", `ทำเครื่องหมายว่าอ่าน ${item.title} จบแล้ว`);
    deleteButton.setAttribute("aria-label", `ลบแผน ${item.title}`);

    checkbox.addEventListener("change", () => {
      togglePlan(index);
    });
    deleteButton.addEventListener("click", () => {
      deletePlan(index);
    });

    planList.appendChild(li);
  });

  const total = plans.length;
  let percent = 0;
  if (total > 0) {
    percent = Math.round((doneCount / total) * 100);
  }

  doneCountEl.textContent = doneCount;
  totalCountEl.textContent = total;
  progressPercentEl.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
  progressFill.parentElement.setAttribute("aria-valuenow", percent);

  if (total === 0) {
    summaryCard.className = "card summary-card status-start";
    statusBadge.textContent = "📚 เริ่มวางแผนเลย!";
    statusMsg.textContent = "เพิ่มหัวข้อแรกที่ต้องอ่านด้านบนได้เลย";
  } else if (percent === 100) {
    summaryCard.className = "card summary-card status-done";
    statusBadge.textContent = "🎉 อ่านครบแล้ว!";
    statusMsg.textContent = "ยอดเยี่ยม อ่านครบทุกหัวข้อแล้ว!";
  } else if (percent >= 50) {
    summaryCard.className = "card summary-card status-mid";
    statusBadge.textContent = "💪 เกินครึ่งทางแล้ว!";
    statusMsg.textContent = "ทำต่ออีกนิด ใกล้ครบทุกหัวข้อแล้ว!";
  } else {
    summaryCard.className = "card summary-card status-start";
    statusBadge.textContent = "🚀 กำลังสะสมพลัง";
    statusMsg.textContent = "ติ๊กหัวข้อที่อ่านจบแล้วเพื่ออัปเดตความคืบหน้า";
  }
}



// ====================================================================
// ด่าน 4 (25 นาที): ฟอร์มเพิ่มแผน (submit + ดักช่องว่าง), ติ๊กจบ & ลบ
// ====================================================================
planForm.addEventListener("submit", (e) => {
  e.preventDefault();
  errorMsg.textContent = "";

  const title = planInput.value.trim();
  if (title === "") {
    errorMsg.textContent = "กรุณาพิมพ์หัวข้อที่ต้องอ่านก่อน";
    planInput.focus();
    return;
  }

  plans.push({ title: title, done: false });
  savePlans();
  renderList();
  planInput.value = "";
  planInput.focus();
});

planInput.addEventListener("input", () => {
  errorMsg.textContent = "";
});

function togglePlan(index) {
  plans[index].done = !plans[index].done;
  savePlans();
  renderList();
}

function deletePlan(index) {
  plans.splice(index, 1);
  savePlans();
  renderList();
}


// ====================================================================
// ด่าน 5 (15 นาที): ใส่พลัง LocalStorage + JSON & ปุ่มล้างทั้งหมด!
// ====================================================================
clearAllBtn.addEventListener("click", () => {
  plans = [];
  savePlans();
  renderList();
});


// renderList();คือการเรียกแสดงผลครั้งแรกตอนเปิดหน้าเว็บ
renderList();
