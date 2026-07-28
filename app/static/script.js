const firstNumberInput = document.getElementById("firstNumber");
const secondNumberInput = document.getElementById("secondNumber");

const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const messageDisplay = document.getElementById("message");
const historyList = document.getElementById("historyList");

const clearButton = document.getElementById("clearButton");
const exampleButton = document.getElementById("exampleButton");
const squareRootButton = document.getElementById("squareRootButton");
const percentageButton = document.getElementById("percentageButton");
const clearHistoryButton = document.getElementById("clearHistoryButton");

const operationButtons = document.querySelectorAll(".operation-button");

let calculationHistory = [];

operationButtons.forEach((button) => {
    button.addEventListener("click", () => {
        calculate(button.dataset.operation);
    });
});

async function calculate(operation) {
    clearMessage();

    const firstNumber = firstNumberInput.value;
    const secondNumber = secondNumberInput.value;

    if (firstNumber === "" || secondNumber === "") {
        showError("Please enter both numbers.");
        return;
    }

    try {
        const response = await fetch("/api/calculate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                firstNumber,
                secondNumber,
                operation
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Calculation failed");
        }

        const readableOperation = getReadableOperation(operation);

        expressionDisplay.textContent =
            `${firstNumber} ${readableOperation} ${secondNumber}`;

        resultDisplay.textContent = data.result;

        addToHistory(
            `${firstNumber} ${readableOperation} ${secondNumber}`,
            data.result
        );

        showSuccess("Calculation completed successfully.");
    } catch (error) {
        showError(error.message);
    }
}

async function calculateSquareRoot() {
    clearMessage();

    const number = firstNumberInput.value;

    if (number === "") {
        showError("Enter a value in the first number field.");
        return;
    }

    try {
        const response = await fetch("/api/square-root", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ number })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Square-root calculation failed");
        }

        expressionDisplay.textContent = `√${number}`;
        resultDisplay.textContent = data.result;

        addToHistory(`√${number}`, data.result);
        showSuccess("Square root calculated successfully.");
    } catch (error) {
        showError(error.message);
    }
}

async function calculatePercentage() {
    clearMessage();

    const percentage = firstNumberInput.value;
    const number = secondNumberInput.value;

    if (percentage === "" || number === "") {
        showError(
            "Enter the percentage in the first field and amount in the second."
        );
        return;
    }

    try {
        const response = await fetch("/api/percentage", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                percentage,
                number
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Percentage calculation failed");
        }

        const expression = `${percentage}% of ${number}`;

        expressionDisplay.textContent = expression;
        resultDisplay.textContent = data.result;

        addToHistory(expression, data.result);
        showSuccess("Percentage calculated successfully.");
    } catch (error) {
        showError(error.message);
    }
}

function addToHistory(expression, result) {
    calculationHistory.unshift({
        expression,
        result,
        time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        })
    });

    calculationHistory = calculationHistory.slice(0, 8);

    renderHistory();
}

function renderHistory() {
    if (calculationHistory.length === 0) {
        historyList.innerHTML = `
            <div class="empty-history">
                <div class="empty-icon">∑</div>
                <p>No calculations yet.</p>
                <span>Your recent results will appear here.</span>
            </div>
        `;

        return;
    }

    historyList.innerHTML = calculationHistory
        .map(
            (item) => `
                <div class="history-item">
                    <div class="history-expression">
                        ${escapeHtml(item.expression)}
                    </div>

                    <div class="history-result">
                        = ${escapeHtml(String(item.result))}
                    </div>

                    <div class="history-time">
                        ${escapeHtml(item.time)}
                    </div>
                </div>
            `
        )
        .join("");
}

function getReadableOperation(operation) {
    const symbols = {
        "+": "+",
        "-": "−",
        "*": "×",
        "/": "÷"
    };

    return symbols[operation] || operation;
}

function clearCalculator() {
    firstNumberInput.value = "";
    secondNumberInput.value = "";

    expressionDisplay.textContent = "Ready to calculate";
    resultDisplay.textContent = "0";

    clearMessage();
    firstNumberInput.focus();
}

function loadExample() {
    firstNumberInput.value = 2;
    secondNumberInput.value = 5;

    calculate("+");
}

function clearHistory() {
    calculationHistory = [];
    renderHistory();
    showSuccess("Calculation history cleared.");
}

function showError(message) {
    messageDisplay.textContent = message;
    messageDisplay.className = "message error";
}

function showSuccess(message) {
    messageDisplay.textContent = message;
    messageDisplay.className = "message success";
}

function clearMessage() {
    messageDisplay.textContent = "";
    messageDisplay.className = "message";
}

function escapeHtml(value) {
    return value.replace(
        /[&<>"']/g,
        (character) => {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        }
    );
}

squareRootButton.addEventListener("click", calculateSquareRoot);
percentageButton.addEventListener("click", calculatePercentage);
clearButton.addEventListener("click", clearCalculator);
exampleButton.addEventListener("click", loadExample);
clearHistoryButton.addEventListener("click", clearHistory);

document.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        calculate("+");
    }

    if (event.key === "Escape") {
        clearCalculator();
    }
});

firstNumberInput.focus();