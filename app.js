process.on('uncaughtException', (err) => console.error('UNCAUGHT:', err));
process.on('unhandledRejection', (err) => console.error('REJECTED:', err));


const express = require('express');
const app = express();
app.use(express.json());
const port = 3000;


const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./openapi.json');


const db = require('./db');


app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));


app.get('/', (req, res) => {
  res.send({ "name": "Task API", "version": "1.0", "endpoints": ["/tasks"] });
});

app.get('/tasks', (req, res) => {
  const { done, search } = req.query;

  // load fresh from DB, normalize done to boolean for the response
  const tasks = db.prepare('SELECT * FROM tasks').all().map(task => ({
    ...task,
    done: Boolean(task.done)
  }));

  if (done === undefined) {
    if (search === undefined) {
      return res.send(tasks)
      // send all tasks because the filter wasnt provided
    }

    const filteredTasksSearch = tasks.filter(
      task => task.title.includes(search)
    );
    return res.send(filteredTasksSearch);
  }

  if (done !== 'true' && done !== 'false') {
    return res.status(400).send({ "error": "done must be T/F" })
  }

  const filteredTasksDone = tasks.filter(
    task => String(task.done) === done
    // convert task status "done" from bool to string, 
    // because req.query always gives a string
  );

  res.send(filteredTasksDone);
});

app.get('/tasks/:id', (req, res) => {
  const id = req.params.id;
  const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!task) {
    res.status(404).send({ "error": `Task ${id} not found` });
  } else {
    res.send({ ...task, done: Boolean(task.done) });
  }
});

app.get('/health', (req, res) => {
  res.send({ "status": "ok" });
});


app.post('/tasks', (req, res) => {
  console.log(req.body);
  const title = req.body.title;

  if (!title || title.trim() === "") {
    return res.status(400).send({ "error": "invalid or empty task" });
  }

  const result = db
    .prepare('INSERT INTO tasks (title, done) VALUES (?, ?)')
    .run(title, 0);

  const newTask = db
    .prepare('SELECT * FROM tasks WHERE id = ?')
    .get(result.lastInsertRowid);

  res.status(201).send({ ...newTask, done: Boolean(newTask.done) });
});


app.put('/tasks/:id', (req, res) => {
  const id = req.params.id;
  const title = req.body.title;
  const done = req.body.done;

  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);

  if (!existing) {
    return res.status(404).send({ "error": `Task ${id} not found` });
  }

  if (!title || title.trim() === "" || done === undefined) {
    return res.status(400).send("Empty/invalid body")
  }

  db.prepare('UPDATE tasks SET title = ?, done = ? WHERE id = ?')
    .run(title, done ? 1 : 0, id);

  const updated = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  return res.send({ ...updated, done: Boolean(updated.done) });
});


app.delete('/tasks/:id', (req, res) => {
  const id = req.params.id;

  const existing = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);

  if (!existing) {
    return res.status(404).send({ "error": `Task ${id} not found` });
  }

  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  return res.sendStatus(204);
});


console.log('About to listen...');

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});