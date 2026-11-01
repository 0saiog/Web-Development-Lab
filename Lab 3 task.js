(function () {
    "use strict";

    var MAX_DIGITS = 12;
    var ERROR_TEXT = "Error";

    var displayEl = document.getElementById("display");
    var keypadEl = document.getElementById("keypad");

    var state = {
        current: "0",
        previous: null,
        operator: null,
        waitingForOperand: false
    };

    function parse(value) {
        return Number.parseFloat(value);
    }

    function round(value) {
        return Math.round((value + Number.EPSILON) * 1e10) / 1e10;
    }

    function toDisplay(value) {
        if (!Number.isFinite(value)) {
            return ERROR_TEXT;
        }
        return String(round(value));
    }

    function digitCount(value) {
        return value.replace(/[^0-9]/g, "").length;
    }

    function render() {
        displayEl.textContent = state.current;
        displayEl.classList.toggle("is-error", state.current === ERROR_TEXT);

        var operatorKeys = document.querySelectorAll(".key--operator[data-operator]");
        Array.prototype.forEach.call(operatorKeys, function (key) {
            var selected = state.waitingForOperand && key.dataset.operator === state.operator;
            key.classList.toggle("is-selected", selected);
        });
    }

    function resetState() {
        state.current = "0";
        state.previous = null;
        state.operator = null;
        state.waitingForOperand = false;
    }

    function showError() {
        state.current = ERROR_TEXT;
        state.previous = null;
        state.operator = null;
        state.waitingForOperand = true;
    }

    function inputDigit(digit) {
        if (state.current === ERROR_TEXT) {
            resetState();
        }

        if (state.waitingForOperand) {
            state.current = digit;
            state.waitingForOperand = false;
            return;
        }

        if (state.current === "0") {
            state.current = digit === "0" ? "0" : digit;
            return;
        }

        if (digitCount(state.current) >= MAX_DIGITS) {
            return;
        }

        state.current += digit;
    }

    function inputDoubleZero() {
        if (state.current === ERROR_TEXT) {
            resetState();
        }

        if (state.waitingForOperand) {
            state.current = "0";
            state.waitingForOperand = false;
            return;
        }

        if (state.current === "0") {
            return;
        }

        if (digitCount(state.current) + 2 > MAX_DIGITS) {
            return;
        }

        state.current += "00";
    }

    function inputDecimal() {
        if (state.current === ERROR_TEXT) {
            resetState();
        }

        if (state.waitingForOperand) {
            state.current = "0.";
            state.waitingForOperand = false;
            return;
        }

        if (state.current.indexOf(".") === -1) {
            state.current += ".";
        }
    }

    function backspace() {
        if (state.current === ERROR_TEXT) {
            resetState();
            return;
        }

        if (state.waitingForOperand) {
            return;
        }

        var next = state.current.slice(0, -1);

        if (next === "" || next === "-") {
            next = "0";
        }

        state.current = next;
    }

    function percent() {
        if (state.current === ERROR_TEXT) {
            return;
        }

        var value = parse(state.current) / 100;

        if (state.operator === "add" || state.operator === "subtract") {
            if (state.previous !== null) {
                value = state.previous * (parse(state.current) / 100);
            }
        }

        state.current = toDisplay(value);
    }

    function compute(left, operator, right) {
        switch (operator) {
            case "add":
                return left + right;
            case "subtract":
                return left - right;
            case "multiply":
                return left * right;
            case "divide":
                return right === 0 ? Number.NaN : left / right;
            default:
                return right;
        }
    }

    function chooseOperator(operator) {
        if (state.current === ERROR_TEXT) {
            resetState();
        }

        var input = parse(state.current);

        if (state.operator !== null && state.waitingForOperand) {
            state.operator = operator;
            return;
        }

        if (state.previous === null) {
            state.previous = input;
        } else if (state.operator !== null) {
            var result = compute(state.previous, state.operator, input);

            if (!Number.isFinite(result)) {
                showError();
                return;
            }

            state.previous = round(result);
            state.current = toDisplay(result);
        }

        state.operator = operator;
        state.waitingForOperand = true;
    }

    function equals() {
        if (state.current === ERROR_TEXT) {
            return;
        }

        if (state.operator === null || state.previous === null) {
            state.waitingForOperand = true;
            return;
        }

        var result = compute(state.previous, state.operator, parse(state.current));

        if (!Number.isFinite(result)) {
            showError();
            return;
        }

        state.current = toDisplay(result);
        state.previous = null;
        state.operator = null;
        state.waitingForOperand = true;
    }

    function clearAll() {
        resetState();
    }

    function handleAction(action) {
        switch (action) {
            case "clear":
                clearAll();
                return;
            case "double-zero":
                inputDoubleZero();
                return;
            case "percent":
                percent();
                return;
            case "decimal":
                inputDecimal();
                return;
            case "equals":
                equals();
                return;
            default:
                return;
        }
    }

    keypadEl.addEventListener("click", function (event) {
        var key = event.target.closest("button.key");

        if (!key) {
            return;
        }

        if (key.dataset.digit !== undefined) {
            inputDigit(key.dataset.digit);
        } else if (key.dataset.operator) {
            chooseOperator(key.dataset.operator);
        } else {
            handleAction(key.dataset.action);
        }

        render();
    });

    var keyboardMap = {
        "+": "add",
        "-": "subtract",
        "*": "multiply",
        "x": "multiply",
        "/": "divide"
    };

    document.addEventListener("keydown", function (event) {
        var key = event.key;

        if (/^[0-9]$/.test(key)) {
            inputDigit(key);
        } else if (key === "." || key === ",") {
            inputDecimal();
        } else if (keyboardMap[key]) {
            chooseOperator(keyboardMap[key]);
        } else if (key === "Enter" || key === "=") {
            event.preventDefault();
            equals();
        } else if (key === "Escape" || key === "Delete") {
            clearAll();
        } else if (key === "Backspace") {
            backspace();
        } else if (key === "%") {
            percent();
        } else {
            return;
        }

        render();
    });

    render();
})();
