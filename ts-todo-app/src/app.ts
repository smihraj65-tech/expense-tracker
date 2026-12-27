interface TodoTask {
  id: string;
  name: string;
  dueDate: string;
  completed: boolean;
}

const STORAGE_KEY = "ts_todo_tasks";

class TodoApp {
  private tasks: TodoTask[] = [];
  private form: HTMLFormElement;
  private nameInput: HTMLInputElement;
  private dateInput: HTMLInputElement;
  private listEl: HTMLUListElement;

  constructor() {
    this.form = document.getElementById("todo-form") as HTMLFormElement;
    this.nameInput = document.getElementById("task-name") as HTMLInputElement;
    this.dateInput = document.getElementById("task-date") as HTMLInputElement;
    this.listEl = document.getElementById("todo-list") as HTMLUListElement;

    this.loadTasks();
    this.bindEvents();
    this.render();
  }

  private loadTasks(): void {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        this.tasks = JSON.parse(raw) as TodoTask[];
      } catch {
        this.tasks = [];
      }
    }
  }

  private saveTasks(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.tasks));
  }

  private bindEvents(): void {
    this.form.addEventListener("submit", (e: Event) => {
      e.preventDefault();
      const name = this.nameInput.value.trim();
      const dueDate = this.dateInput.value;
      if (!name || !dueDate) return;

      this.addTask(name, dueDate);
      this.nameInput.value = "";
      this.dateInput.value = "";
    });
  }

  public addTask(name: string, dueDate: string): void {
    const newTask: TodoTask = {
      id: Date.now().toString(),
      name,
      dueDate,
      completed: false,
    };
    this.tasks.push(newTask);
    this.saveTasks();
    this.render();
  }

  public toggleTask(id: string): void {
    this.tasks = this.tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    this.saveTasks();
    this.render();
  }

  public deleteTask(id: string): void {
    this.tasks = this.tasks.filter((task) => task.id !== id);
    this.saveTasks();
    this.render();
  }

  private render(): void {
    this.listEl.innerHTML = "";
    for (const task of this.tasks) {
      const li = document.createElement("li");
      if (task.completed) li.classList.add("completed");

      const leftDiv = document.createElement("div");
      leftDiv.className = "task-left";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.completed;
      checkbox.addEventListener("change", () => this.toggleTask(task.id));

      const span = document.createElement("span");
      span.className = "task-text";
      span.textContent = task.name;

      const dateSpan = document.createElement("span");
      dateSpan.className = "task-date";
      dateSpan.textContent = `(Due: ${task.dueDate})`;

      leftDiv.appendChild(checkbox);
      leftDiv.appendChild(span);
      leftDiv.appendChild(dateSpan);

      const delBtn = document.createElement("button");
      delBtn.className = "delete-btn";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => this.deleteTask(task.id));

      li.appendChild(leftDiv);
      li.appendChild(delBtn);
      this.listEl.appendChild(li);
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new TodoApp();
});
