(function () {
    "use strict";

    var STORAGE_KEY = "cse343-lab4-todos";
    var SEED_TODOS = ["See Lecture", "Solve assignment"];
    var FILTERS = ["all", "active", "completed"];
    var idCounter = 0;

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, function (character) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[character];
        });
    }

    class Todo {
        constructor({ text, completed = false } = {}) {
            idCounter += 1;
            this.id = "todo-" + Date.now() + "-" + idCounter;
            this.text = text;
            this.completed = completed;
        }

        get text() {
            return this._text;
        }

        set text(value) {
            const clean = String(value || "").trim();
            if (clean) {
                this._text = clean;
            }
        }

        toggle() {
            this.completed = !this.completed;
        }

        toJSON() {
            const { text, completed } = this;
            return { text, completed };
        }
    }

    class TodoApp {
        constructor(refs) {
            this.form = refs.form;
            this.input = refs.input;
            this.list = refs.list;
            this.emptyState = refs.emptyState;
            this.itemsLeft = refs.itemsLeft;
            this.clearCompletedBtn = refs.clearCompletedBtn;
            this.clearAllBtn = refs.clearAllBtn;
            this.filterButtons = refs.filterButtons;

            this.todos = this.load();
            this.filter = "all";

            this.bindEvents();
            this.render();
        }

        readStorage() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw === null) {
                    return null;
                }
                const parsed = JSON.parse(raw);
                return Array.isArray(parsed) ? parsed : [];
            } catch (error) {
                return [];
            }
        }

        load() {
            const saved = this.readStorage();

            if (saved === null) {
                return SEED_TODOS.map((text) => new Todo({ text }));
            }

            return saved
                .filter((item) => item && typeof item.text === "string")
                .map(({ text, completed }) => new Todo({ text, completed: Boolean(completed) }));
        }

        save() {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(this.todos));
            } catch (error) {
                /* Storage may be unavailable (private mode / quota). */
            }
        }

        get remainingCount() {
            return this.todos.filter(({ completed }) => !completed).length;
        }

        get visibleTodos() {
            const { todos, filter } = this;

            switch (filter) {
                case "active":
                    return todos.filter(({ completed }) => !completed);
                case "completed":
                    return todos.filter(({ completed }) => completed);
                default:
                    return todos;
            }
        }

        commit() {
            this.save();
            this.render();
        }

        add(text) {
            const clean = String(text || "").trim();

            if (!clean) {
                return false;
            }

            this.todos = [...this.todos, new Todo({ text: clean })];
            this.filter = "all";
            this.commit();
            return true;
        }

        remove(id) {
            this.todos = this.todos.filter((todo) => todo.id !== id);
            this.commit();
        }

        toggle(id) {
            const todo = this.todos.find((item) => item.id === id);

            if (!todo) {
                return;
            }

            todo.toggle();
            this.commit();
        }

        rename(id, text) {
            const todo = this.todos.find((item) => item.id === id);
            const clean = String(text || "").trim();

            if (!todo || !clean || clean === todo.text) {
                this.render();
                return;
            }

            todo.text = clean;
            this.commit();
        }

        clearCompleted() {
            this.todos = this.todos.filter(({ completed }) => !completed);
            this.commit();
        }

        clearAll() {
            this.todos = [];
            this.commit();
        }

        setFilter(filter) {
            if (!FILTERS.includes(filter)) {
                return;
            }

            this.filter = filter;
            this.render();
        }

        itemIdFrom(element) {
            const item = element.closest("[data-id]");
            return item ? item.dataset.id : null;
        }

        bindEvents() {
            this.form.addEventListener("submit", (event) => {
                event.preventDefault();

                if (this.add(this.input.value)) {
                    this.input.value = "";
                }

                this.input.focus();
            });

            this.list.addEventListener("change", (event) => {
                if (!event.target.matches(".todo__checkbox")) {
                    return;
                }

                const id = this.itemIdFrom(event.target);

                if (id) {
                    this.toggle(id);
                }
            });

            this.list.addEventListener("click", (event) => {
                const deleteBtn = event.target.closest(".todo__delete");

                if (!deleteBtn) {
                    return;
                }

                const id = this.itemIdFrom(deleteBtn);

                if (id) {
                    this.remove(id);
                }
            });

            this.list.addEventListener("dblclick", (event) => {
                const textEl = event.target.closest(".todo__text");

                if (textEl) {
                    this.startEdit(textEl);
                }
            });

            this.filterButtons.forEach((button) => {
                button.addEventListener("click", () => this.setFilter(button.dataset.filter));
            });

            this.clearCompletedBtn.addEventListener("click", () => this.clearCompleted());
            this.clearAllBtn.addEventListener("click", () => this.clearAll());
        }

        startEdit(textEl) {
            const item = textEl.closest(".todo__item");

            if (!item || item.querySelector(".todo__edit")) {
                return;
            }

            const id = item.dataset.id;
            const todo = this.todos.find((entry) => entry.id === id);

            if (!todo) {
                return;
            }

            const editor = document.createElement("input");
            editor.type = "text";
            editor.className = "todo__edit";
            editor.value = todo.text;
            editor.maxLength = 120;
            editor.setAttribute("aria-label", "Edit todo");

            let finished = false;

            const finish = (shouldSave) => {
                if (finished) {
                    return;
                }

                finished = true;

                if (shouldSave) {
                    this.rename(id, editor.value);
                } else {
                    this.render();
                }
            };

            editor.addEventListener("keydown", (event) => {
                if (event.key === "Enter") {
                    event.preventDefault();
                    finish(true);
                } else if (event.key === "Escape") {
                    event.preventDefault();
                    finish(false);
                }
            });

            editor.addEventListener("blur", () => finish(true));

            textEl.replaceWith(editor);
            editor.focus();
            editor.select();
        }

        template(todo) {
            const { id, completed } = todo;
            const label = escapeHtml(todo.text);
            const stateLabel = completed ? "not completed" : "completed";

            return `
                <li class="todo__item${completed ? " is-done" : ""}" data-id="${id}">
                    <input type="checkbox" class="todo__checkbox"${completed ? " checked" : ""}
                        aria-label="Mark &quot;${label}&quot; as ${stateLabel}">
                    <span class="todo__text" title="Double-click to edit">${label}</span>
                    <button type="button" class="todo__delete" aria-label="Delete &quot;${label}&quot;">
                        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
                            <path d="M4 7h16M10 4h4M6 7l1 13h10l1-13M10 11v6M14 11v6"
                                fill="none" stroke="currentColor" stroke-width="1.6"
                                stroke-linecap="round" stroke-linejoin="round"></path>
                        </svg>
                    </button>
                </li>`;
        }

        render() {
            const visible = this.visibleTodos;

            this.list.innerHTML = visible.map((todo) => this.template(todo)).join("");
            this.emptyState.hidden = visible.length > 0;

            const count = this.remainingCount;
            this.itemsLeft.textContent = `${count} ${count === 1 ? "item" : "items"} left`;

            this.filterButtons.forEach((button) => {
                const active = button.dataset.filter === this.filter;
                button.classList.toggle("is-active", active);
                button.setAttribute("aria-pressed", String(active));
            });
        }
    }

    new TodoApp({
        form: document.getElementById("todo-form"),
        input: document.getElementById("new-todo"),
        list: document.getElementById("todo-list"),
        emptyState: document.getElementById("empty-state"),
        itemsLeft: document.getElementById("items-left"),
        clearCompletedBtn: document.getElementById("clear-completed"),
        clearAllBtn: document.getElementById("clear-all"),
        filterButtons: Array.from(document.querySelectorAll(".filters__btn"))
    });
})();
