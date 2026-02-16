const http = require("http");
const fs = require("fs");
const url = require("url");

// File where tasks are stored
const DATA_FILE = "todo-data.json";
const port = 3000;
// Helper function: Read tasks from file
function readTasks() {
  try {
    const data = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

// Helper function: Write tasks to file
function writeTasks(tasks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

// Helper function: Generate unique ID
function generateId(tasks) {
  return tasks.length ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
}

// Create HTTP server
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const method = req.method;
  const pathname = parsedUrl.pathname;

  // Parse request body
  let body = "";
  req.on("data", chunk => {
    body += chunk;
  });

  req.on("end", () => {
    let tasks = readTasks();

    // --- GET /tasks ---
    if (method === "GET" && pathname === "/tasks") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(tasks));
    }

    // --- POST /tasks ---
    else if (method === "POST" && pathname === "/tasks") {
      try {
        const { title, completed } = JSON.parse(body);
        if (!title) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Title is required" }));
          return;
        }

        const newTask = {
          id: generateId(tasks),
          title,
          completed: completed || false,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        tasks.push(newTask);
        writeTasks(tasks);

        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify(newTask));
      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Invalid JSON" }));
      }
    }

    // --- PUT /tasks/:id ---
    else if (method === "PUT" && pathname.startsWith("/tasks/")) {
      const id = parseInt(pathname.split("/")[2]);
      const taskIndex = tasks.findIndex(t => t.id === id);

      if (taskIndex === -1) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Task not found" }));
        return;
      }

      try {
        const { title, completed } = JSON.parse(body);
        if (title !== undefined) tasks[taskIndex].title = title;
        if (completed !== undefined) tasks[taskIndex].completed = completed;
        tasks[taskIndex].updatedAt = new Date();

        writeTasks(tasks);
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(tasks[taskIndex]));
      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Invalid JSON" }));
      }
    }

    // --- DELETE /tasks/:id ---
    else if (method === "DELETE" && pathname.startsWith("/tasks/")) {
      const id = parseInt(pathname.split("/")[2]);
      const newTasks = tasks.filter(t => t.id !== id);

      if (newTasks.length === tasks.length) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Task not found" }));
        return;
      }

      writeTasks(newTasks);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "Task deleted" }));
    }

    // --- Unknown endpoint ---
    else {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Endpoint not found" }));
    }
  });
});

// Listen on port 3000
server.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});


