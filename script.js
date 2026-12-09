// ============================================
// TODO 1: اختيار جميع عناصر DOM
// ============================================
const taskInput = document.getElementById("taskInput");
const dueDateInput = document.getElementById("dueDateInput");
const dueDatePreview = document.getElementById("dueDatePreview");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const filterButtons = document.querySelectorAll("[data-filter]");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const activeCount = document.getElementById("activeCount");
const emptyState = document.getElementById("emptyState");

let currentFilter = "all";


// ============================================
// دوال التاريخ و localStorage
// ============================================
function getTodayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function formatDateDMY(isoDate) {
    const [year, month, day] = isoDate.split("-");
    return year && month && day ? `${day}/${month}/${year}` : isoDate;
}

function updateDueDateState(li) {
    const badge = li.querySelector(".task-due");
    if (!badge) return;

    const dueDate = li.dataset.dueDate || "";
    if (!dueDate) {
        badge.textContent = "";
        badge.classList.add("d-none");
        badge.classList.remove("overdue");
        return;
    }

    const isOverdue = dueDate < getTodayISO();
    const formattedDate = formatDateDMY(dueDate);
    badge.classList.remove("d-none");
    badge.classList.toggle("overdue", isOverdue);
    badge.textContent = isOverdue ? `متأخرة: ${formattedDate}` : `الاستحقاق: ${formattedDate}`;
}

function saveTodos() {
    const tasks = [];
    taskList.querySelectorAll(".task-item").forEach(li => {
        const textEl = li.querySelector(".task-text");
        const inputEl = li.querySelector(".task-text-input");
        const text = textEl ? textEl.textContent : (inputEl ? inputEl.value.trim() : "");
        if (!text) return;

        tasks.push({
            text,
            dueDate: li.dataset.dueDate || "",
            completed: li.classList.contains("completed")
        });
    });

    localStorage.setItem("todos", JSON.stringify(tasks));
}

function createTaskItem({ text, dueDate = "", completed = false }) {
    const li = document.createElement("li");
    li.className = "list-group-item task-item";
    if (completed) li.classList.add("completed");
    if (dueDate) li.dataset.dueDate = dueDate;

    li.innerHTML = `
        <div class="task-main">
            <input type="checkbox" class="form-check-input mt-0 task-checkbox" ${completed ? "checked" : ""}>
            <span class="task-text"></span>
        </div>
        <div class="task-meta">
            <span class="task-due d-none"></span>
            <button type="button" class="btn btn-sm btn-outline-danger delete-btn">حذف</button>
        </div>
    `;

    li.querySelector(".task-text").textContent = text;
    updateDueDateState(li);
    return li;
}

function loadTodos() {
    const tasks = JSON.parse(localStorage.getItem("todos"));
    if (!Array.isArray(tasks)) return;

    taskList.innerHTML = "";
    tasks.forEach(task => {
        if (task && task.text && task.text.trim()) {
            taskList.appendChild(createTaskItem({
                text: task.text.trim(),
                dueDate: task.dueDate || "",
                completed: Boolean(task.completed)
            }));
        }
    });
}

if (dueDateInput && dueDatePreview) {
    dueDateInput.addEventListener("change", function () {
        dueDatePreview.textContent = this.value ? formatDateDMY(this.value) : "";
    });
}


// ============================================
// TODO 2: دالة إضافة مهمة
// ============================================
function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    const dueDate = dueDateInput ? dueDateInput.value : "";
    taskList.appendChild(createTaskItem({ text, dueDate }));

    taskInput.value = "";
    if (dueDateInput) dueDateInput.value = "";
    if (dueDatePreview) dueDatePreview.textContent = "";
    taskInput.focus();

    saveTodos();
    updateCounter();
    updateEmptyState();
    applyFilter();
}

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
        e.preventDefault();
        addTask();
    }
});


// ============================================
// TODO 3: تبديل حالة الإكمال (باستخدام تفويض الأحداث)
// ============================================
taskList.addEventListener("click", function (e) {
    if (!e.target.classList.contains("task-checkbox")) return;
    const li = e.target.closest(".task-item");
    if (!li) return;

    li.classList.toggle("completed");
    updateDueDateState(li);
    saveTodos();
    updateCounter();
    applyFilter();
});


// ============================================
// TODO 4: حذف المهمة مع حركة (Animation)
// ============================================
taskList.addEventListener("click", function (e) {
    if (!e.target.classList.contains("delete-btn")) return;
    const li = e.target.closest(".task-item");
    if (!li) return;

    li.classList.add("removing");
    setTimeout(() => {
        li.remove();
        saveTodos();
        updateCounter();
        updateEmptyState();
    }, 300);
});


// ============================================
// TODO 5: تصفية المهام
// ============================================
filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
        currentFilter = btn.dataset.filter;
        filterButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        applyFilter();
    });
});

function applyFilter() {
    taskList.querySelectorAll(".task-item").forEach(item => {
        const isCompleted = item.classList.contains("completed");
        if (currentFilter === "all") {
            item.style.display = "flex";
        } else if (currentFilter === "active") {
            item.style.display = !isCompleted ? "flex" : "none";
        } else if (currentFilter === "completed") {
            item.style.display = isCompleted ? "flex" : "none";
        }
    });
}


// ============================================
// TODO 6: تعديل المهمة وتاريخ الاستحقاق بالنقر المزدوج
// ============================================
taskList.addEventListener("dblclick", function (e) {
    const li = e.target.closest(".task-item");
    if (!li) return;

    if (e.target.classList.contains("task-text")) {
        const span = e.target;
        const input = document.createElement("input");
        input.type = "text";
        input.className = "task-text-input";
        input.value = span.textContent;

        span.replaceWith(input);
        input.focus();
        input.select();

        let saved = false;
        function saveText() {
            if (saved) return;
            saved = true;

            const updatedText = input.value.trim();
            if (updatedText) {
                const newSpan = document.createElement("span");
                newSpan.className = "task-text";
                newSpan.textContent = updatedText;
                input.replaceWith(newSpan);
            } else {
                li.remove();
                updateCounter();
                updateEmptyState();
            }
            saveTodos();
        }

        input.addEventListener("blur", saveText);
        input.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                event.preventDefault();
                saveText();
            }
        });
    }

    if (e.target.classList.contains("task-due")) {
        const badge = e.target;
        const dateInput = document.createElement("input");
        dateInput.type = "date";
        dateInput.className = "task-date-input";
        dateInput.value = li.dataset.dueDate || "";

        badge.replaceWith(dateInput);
        dateInput.focus();

        let saved = false;
        function saveDate() {
            if (saved) return;
            saved = true;

            if (dateInput.value) {
                li.dataset.dueDate = dateInput.value;
            } else {
                delete li.dataset.dueDate;
            }

            const newBadge = document.createElement("span");
            newBadge.className = "task-due d-none";
            dateInput.replaceWith(newBadge);
            updateDueDateState(li);
            saveTodos();
        }

        dateInput.addEventListener("blur", saveDate);
        dateInput.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                event.preventDefault();
                saveDate();
            }
        });
    }
});


// ============================================
// TODO 7: تحديث عدّاد المهام
// ============================================
function updateCounter() {
    activeCount.textContent = taskList.querySelectorAll(".task-item:not(.completed)").length;
}


// ============================================
// TODO 8: حذف جميع المهام المكتملة
// ============================================
clearCompletedBtn.addEventListener("click", function () {
    const completedTasks = taskList.querySelectorAll(".task-item.completed");
    if (completedTasks.length === 0) return;

    completedTasks.forEach(item => item.classList.add("removing"));

    setTimeout(() => {
        completedTasks.forEach(item => item.remove());
        saveTodos();
        updateCounter();
        updateEmptyState();
    }, 300);
});


// ============================================
// دالة مساعدة: تحديث حالة القائمة الفارغة
// ============================================
function updateEmptyState() {
    const hasTasks = taskList.querySelectorAll(".task-item").length > 0;
    emptyState.style.display = hasTasks ? "none" : "block";
}

// التهيئة عند بدء التشغيل
loadTodos();
updateCounter();
updateEmptyState();
applyFilter();