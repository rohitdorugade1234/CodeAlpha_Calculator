
const exprEl = document.querySelector(".display p");
const resultEl = document.querySelector(".display output");
const themeBtn = document.querySelector(".theme-toggle");
const keypadButtons = document.querySelectorAll(".keypad-buttons button");

const MAX_DIGITS = 15;

const symbolMap = {
    "*": "×",
    "/": "÷",
    "-": "−",
    "+": "+"
};

let current = "0";
let previous = "";
let operator = null;
let resetNext = false;

// Remove trailing decimal
function cleanInput(val) {
    return val.endsWith(".") ? val.slice(0, -1) : val;
}

// Automatically adjust result font size
function fitResultFont(text) {
    if (!resultEl) return;

    const len = String(text).length;
    const isNarrow = window.innerWidth <= 360;

    if (len <= 8) {
        resultEl.style.fontSize = "";
    } else if (len <= 11) {
        resultEl.style.fontSize = isNarrow ? "28px" : "34px";
    } else if (len <= 14) {
        resultEl.style.fontSize = isNarrow ? "22px" : "26px";
    } else {
        resultEl.style.fontSize = isNarrow ? "17px" : "19px";
    }
}

// Format calculation result
function formatNumber(val) {
    const num = Number(val);

    if (!Number.isFinite(num)) {
        return "Error";
    }

    if (
        Math.abs(num) >= 1e15 ||
        (num !== 0 && Math.abs(num) < 1e-10)
    ) {
        return num.toExponential(6);
    }

    return String(Number(num.toPrecision(15)));
}

// Update calculator display
function updateDisplay() {
    if (!exprEl || !resultEl) return;

    resultEl.textContent = current;
    fitResultFont(current);

    exprEl.textContent = operator
        ? `${cleanInput(previous)} ${symbolMap[operator] || operator}`
        : "";
}

// Perform arithmetic operations
function compute(a, b, op) {
    const x = Number(cleanInput(a));
    const y = Number(cleanInput(b));

    if (!Number.isFinite(x) || !Number.isFinite(y)) {
        return "Error";
    }

    if (op === "+") return formatNumber(x + y);
    if (op === "-") return formatNumber(x - y);
    if (op === "*") return formatNumber(x * y);

    if (op === "/") {
        return y === 0 ? "Error" : formatNumber(x / y);
    }

    return "Error";
}

// Handle number and decimal input
function inputDigit(d) {
    if (
        resetNext ||
        current === "Error" ||
        current.includes("e")
    ) {
        current = d === "." ? "0." : d;
        resetNext = false;

    } else if (d === "." && current.includes(".")) {
        return;

    } else {
        const plainLen = current.replace(/[^0-9]/g, "").length;

        if (d !== "." && plainLen >= MAX_DIGITS) {
            return;
        }

        current = current === "0" && d !== "."
            ? d
            : current + d;
    }

    updateDisplay();
}

// Handle arithmetic operators
function inputOperator(op) {
    if (current === "Error") {
        clearAll();
        return;
    }

    const normalizedCurrent = cleanInput(current);

    // Perform continuous calculations
    if (operator && !resetNext) {
        const res = compute(
            previous,
            normalizedCurrent,
            operator
        );

        current = res;

        if (res === "Error") {
            previous = "";
            operator = null;
            resetNext = true;
            updateDisplay();
            return;
        }

        previous = res;

    } else {
        current = normalizedCurrent;
        previous = normalizedCurrent;
    }

    operator = op;
    resetNext = true;

    updateDisplay();
}

// Calculate final result
function calculateEquals() {
    if (!operator || resetNext || current === "Error") {
        return;
    }

    const normalizedCurrent = cleanInput(current);

    const res = compute(
        previous,
        normalizedCurrent,
        operator
    );

    if (exprEl && resultEl) {
        exprEl.textContent =
            `${cleanInput(previous)} ${symbolMap[operator] || operator} ${normalizedCurrent}`;

        resultEl.textContent = res;
        fitResultFont(res);
    }

    current = res;
    previous = "";
    operator = null;
    resetNext = true;
}

// Clear calculator
function clearAll() {
    current = "0";
    previous = "";
    operator = null;
    resetNext = false;

    updateDisplay();
}

// Delete last digit
function deleteLast() {
    if (current === "Error") {
        clearAll();
        return;
    }

    if (resetNext) return;

    if (current.includes("e")) {
        current = "0";
    } else {
        current = current.slice(0, -1);

        if (current === "" || current === "-") {
            current = "0";
        }
    }

    updateDisplay();
}

// Toggle positive and negative sign
function toggleSign() {
    if (current === "Error") return;

    if (operator && resetNext) {
        current = "0";
        resetNext = false;
    }

    if (Number(current) === 0) {
        updateDisplay();
        return;
    }

    current = current.startsWith("-")
        ? current.slice(1)
        : `-${current}`;

    updateDisplay();
}

// Convert number into percentage
function applyPercent() {
    if (current === "Error") return;

    if (operator && resetNext) return;

    current = formatNumber(
        Number(cleanInput(current)) / 100
    );

    updateDisplay();
}

// Handle calculator button clicks
keypadButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        const text = btn.textContent.trim();

        if (/^[0-9]$/.test(text) || text === ".") {
            inputDigit(text);

        } else if (text === "÷") {
            inputOperator("/");

        } else if (text === "×") {
            inputOperator("*");

        } else if (text === "−" || text === "-") {
            inputOperator("-");

        } else if (text === "+") {
            inputOperator("+");

        } else if (text === "=") {
            calculateEquals();

        } else if (text === "AC") {
            clearAll();

        } else if (text === "DEL") {
            deleteLast();

        } else if (text === "±" || text === "∓") {
            toggleSign();

        } else if (text === "%") {
            applyPercent();
        }
    });
});

// Handle keyboard input
document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (/^[0-9]$/.test(e.key) || e.key === ".") {
        inputDigit(e.key);

    } else if (["+", "-", "*", "/"].includes(e.key)) {
        inputOperator(e.key);

    } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        calculateEquals();

    } else if (e.key === "Backspace") {
        e.preventDefault();
        deleteLast();

    } else if (e.key === "Escape" || e.key === "Delete") {
        clearAll();

    } else if (e.key === "%") {
        applyPercent();

    } else if (e.key === "F9") {
        e.preventDefault();
        toggleSign();
    }
});

// Adjust result font on window resize
window.addEventListener("resize", () => {
    if (resultEl) {
        fitResultFont(resultEl.textContent || current);
    }
});

// Light and Dark theme
if (themeBtn) {
    const icon = themeBtn.querySelector("i");

    const syncThemeUI = () => {
        const isLight =
            document.body.classList.contains("light-mode");

        themeBtn.setAttribute(
            "aria-pressed",
            String(isLight)
        );

        themeBtn.setAttribute(
            "aria-label",
            isLight
                ? "Switch to dark mode"
                : "Switch to light mode"
        );

        if (icon) {
            icon.className = isLight
                ? "fa-regular fa-moon"
                : "fa-regular fa-sun";
        }
    };

    // Restore saved theme
    try {
        if (localStorage.getItem("calc-theme") === "light") {
            document.body.classList.add("light-mode");
        }
    } catch {
        // Calculator remains usable if storage is unavailable
    }

    syncThemeUI();

    // Toggle and save theme
    themeBtn.addEventListener("click", () => {
        document.body.classList.toggle("light-mode");

        try {
            localStorage.setItem(
                "calc-theme",
                document.body.classList.contains("light-mode")
                    ? "light"
                    : "dark"
            );
        } catch {
            // Theme still works without storage
        }

        syncThemeUI();
    });
}

// Initialize calculator
updateDisplay();
