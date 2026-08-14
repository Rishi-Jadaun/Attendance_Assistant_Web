const attendanceForm = document.getElementById("attendanceForm");
const resetBtn = document.getElementById("resetBtn");
const plannerBtn = document.getElementById("plannerBtn");
const plannerModal = document.getElementById("plannerModal");
const closePlanner = document.getElementById("closePlanner");
const plannerForm = document.getElementById("plannerForm");

const result = document.getElementById("result");
const status = document.getElementById("status");
const resultText = document.getElementById("resultText");
const plannerResult = document.getElementById("plannerResult");
const toast = document.getElementById("toast");

function showToast(message) {
    toast.textContent = message;
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 2500);
}

function getNumber(id) {
    return Number(document.getElementById(id).value);
}

function validateBasic(total, attended, required) {
    if (!Number.isFinite(total) || total <= 0)
        return "Total classes must be greater than 0.";

    if (!Number.isInteger(total))
        return "Total classes must be a whole number.";

    if (!Number.isFinite(attended) || attended < 0 || attended > total)
        return "Attended classes must be between 0 and total classes.";

    if (!Number.isInteger(attended))
        return "Attended classes must be a whole number.";

    if (!Number.isFinite(required) || required <= 0 || required > 100)
        return "Required attendance must be between 0 and 100.";

    return null;
}

attendanceForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const total = getNumber("total");
    const attended = getNumber("attended");
    const required = getNumber("required");

    const error = validateBasic(total, attended, required);
    if (error) {
        showToast(error);
        return;
    }

    const attendance = (attended / total) * 100;

    result.classList.remove("hidden");

    if (attendance >= required) {
        let bunkable = 0;

        if (required !== 100) {
            bunkable = Math.floor((attended * 100 / required) - total);
        }

        status.textContent = "SAFE ✓";
        status.className = "status safe";

        resultText.innerHTML =
            `Current Attendance<br><strong>${attendance.toFixed(2)}%</strong><br><br>` +
            `Required Attendance<br><strong>${required.toFixed(2)}%</strong><br><br>` +
            `You can bunk approximately<br><strong>${bunkable} classes.</strong>`;
    } else {
        const requiredClasses = Math.ceil(
            (required * total - 100 * attended) / (100 - required)
        );

        status.textContent = "LOW ⚠";
        status.className = "status low";

        resultText.innerHTML =
            `Current Attendance<br><strong>${attendance.toFixed(2)}%</strong><br><br>` +
            `Required Attendance<br><strong>${required.toFixed(2)}%</strong><br><br>` +
            `You need to attend the next<br><strong>${requiredClasses} classes continuously.</strong>`;
    }
});

resetBtn.addEventListener("click", () => {
    attendanceForm.reset();
    document.getElementById("required").value = 75;
    result.classList.add("hidden");
    status.textContent = "";
    resultText.innerHTML = "";
    document.getElementById("total").focus();
});

plannerBtn.addEventListener("click", () => {
    plannerModal.classList.remove("hidden");
    document.getElementById("pTotal").focus();
});

closePlanner.addEventListener("click", () => {
    plannerModal.classList.add("hidden");
});

plannerModal.addEventListener("click", (event) => {
    if (event.target === plannerModal) {
        plannerModal.classList.add("hidden");
    }
});

plannerForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const total = getNumber("pTotal");
    const attended = getNumber("pAttended");
    const required = getNumber("pRequired");
    const upcoming = getNumber("upcoming");
    const willAttend = getNumber("willAttend");

    const basicError = validateBasic(total, attended, required);
    if (basicError) {
        showToast(basicError);
        return;
    }

    if (!Number.isInteger(upcoming) || upcoming < 0) {
        showToast("Upcoming classes must be 0 or greater.");
        return;
    }

    if (!Number.isInteger(willAttend) || willAttend < 0 || willAttend > upcoming) {
        showToast("Classes you attend cannot exceed upcoming classes.");
        return;
    }

    const newTotal = total + upcoming;
    const newAttended = attended + willAttend;
    const predicted = (newAttended / newTotal) * 100;

    plannerResult.classList.remove("hidden");

    const plannerStatus = predicted >= required ? "SAFE ✓" : "LOW ⚠";
    const statusClass = predicted >= required ? "safe" : "low";

    plannerResult.innerHTML =
        `<div class="status ${statusClass}">Predicted Status: ${plannerStatus}</div>` +
        `Predicted Attendance<br><strong>${predicted.toFixed(2)}%</strong><br><br>` +
        `Required Attendance<br><strong>${required.toFixed(2)}%</strong>`;
});

// Main keyboard navigation
document.getElementById("total").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        document.getElementById("attended").focus();
    }
});

document.getElementById("attended").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        document.getElementById("required").focus();
    }
});

document.getElementById("required").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        attendanceForm.requestSubmit();
    }
});

// Smart Planner keyboard navigation
const plannerFields = ["pTotal", "pAttended", "pRequired", "upcoming", "willAttend"];

plannerFields.forEach((id, index) => {
    document.getElementById(id).addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();

            if (index < plannerFields.length - 1) {
                document.getElementById(plannerFields[index + 1]).focus();
            } else {
                plannerForm.requestSubmit();
            }
        }
    });
});
