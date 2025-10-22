class Todo {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem("tasks")) || [
            { text: "Nauczyć się Grać", deadline: "2025-10-25T10:00" },
            { text: "Zrobić laboratorium JS", deadline: "2025-10-27T23:59" },
        ];

        this.term = "";

        this.taskList = document.getElementById("task-list");
        this.newTaskInput = document.getElementById("new-task");
        this.newDateInput = document.getElementById("new-date");
        this.addButton = document.getElementById("add-btn");
        this.searchInput = document.getElementById("search");

        this.addButton.addEventListener("click", () => this.addTask());
        this.searchInput.addEventListener("input", (e) => {
            this.term = e.target.value.trim().toLowerCase();
            this.draw();
        });

        this.draw();
    }

    saveToLocalStorage() {
        localStorage.setItem("tasks", JSON.stringify(this.tasks));
    }

    get filteredTasks() {
        if (this.term.length < 2) return this.tasks;
        return this.tasks.filter(task =>
            task.text.toLowerCase().includes(this.term)
        );
    }

    draw() {
        this.taskList.innerHTML = "";

        this.filteredTasks.forEach((task, index) => {
            const li = document.createElement("li");

            const span = document.createElement("span");
            span.classList.add("task");

            if (this.term && this.term.length >= 2) {
                const regex = new RegExp(`(${this.escapeRegex(this.term)})`, "gi");
                span.innerHTML = task.text.replace(regex, "<mark>$1</mark>");
            } else {
                span.textContent = task.text;
            }

            span.addEventListener("dblclick", () => this.editTask(index, span));

            const small = document.createElement("small");
            small.textContent = task.deadline ? `Termin: ${task.deadline}` : "";

            const delBtn = document.createElement("button");
            delBtn.textContent = "🗑️";
            delBtn.addEventListener("click", () => this.removeTask(index));

            li.appendChild(span);
            li.appendChild(small);
            li.appendChild(delBtn);

            this.taskList.appendChild(li);
        });
    }

    escapeRegex(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    addTask() {
        const text = this.newTaskInput.value.trim();
        const deadline = this.newDateInput.value;

        if (text.length < 3 || text.length > 255) {
            alert("Zadanie musi mieć od 3 do 255 znaków!");
            return;
        }
        if (deadline && new Date(deadline) < new Date()) {
            alert("Data musi być w przyszłości!");
            return;
        }

        this.tasks.push({ text, deadline });
        this.newTaskInput.value = "";
        this.newDateInput.value = "";

        this.saveToLocalStorage();
        this.draw();
    }

    removeTask(index) {
        this.tasks.splice(index, 1);
        this.saveToLocalStorage();
        this.draw();
    }

    editTask(index, spanElement) {
        const currentText = this.tasks[index].text;

        const input = document.createElement("input");
        input.type = "text";
        input.value = currentText;
        input.style.width = "90%";

        spanElement.replaceWith(input);
        input.focus();

        const save = () => {
            const newText = input.value.trim();
            if (newText.length < 3 || newText.length > 255) {
                alert("Zadanie musi mieć od 3 do 255 znaków!");
                return;
            }
            this.tasks[index].text = newText;
            document.removeEventListener("click", handleClickOutside);
            this.saveToLocalStorage();
            this.draw();
        };

        const handleClickOutside = (event) => {
            if (event.target !== input) save();
        };

        document.addEventListener("click", handleClickOutside);
        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") save();
        });
    }
}

const todo = new Todo();
