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

app.get('/tasks', async (req, res) => {
  const { done, search } = req.query;

  // load fresh from DB, normalize done to boolean
  const dbTasks = (await db.getTasks()).map(task => ({
    ...task,
    done: Boolean(task.done)
  }));

  if (done === undefined) {
    if (search === undefined) {
      return res.send(dbTasks)
      // send all tasks because the filter wasnt provided
    }

    const filteredTasksSearch = dbTasks.filter(
      task => task.title.includes(search)
    );
    return res.send(filteredTasksSearch);
  }

  if (done !== 'true' && done !== 'false') {
    return res.status(400).send({ "error": "done must be T/F" })
  }

  const filteredTasksDone = dbTasks.filter(
    task => String(task.done) === done
    // convert task status "done" from bool to string, 
    // because req.query always gives a string
  );

  res.send(filteredTasksDone);
});

app.get('/tasks/:id', async (req, res) => {
  const id = req.params.id;
  const task = await db.getTask(id);

  if (!task) {
    return res.status(404).send({ "error": "Task not found" });
  }

  res.send({ ...task, done: Boolean(task.done) });
});

app.get('/health', (req, res) => {
  res.send({ "status": "ok" });
});


app.post('/tasks', async (req, res) => {
  const title = req.body.title;

  if (typeof title !== 'string' || title.trim() === "") {
    return res.status(400).send({ "error": "invalid or empty task" });
  }

  const newTask = await db.createTask(title);

  res.status(201).send({ ...newTask, done: Boolean(newTask.done) });
});


app.put('/tasks/:id', async (req, res) => {
  const id = req.params.id;
  const title = req.body.title;
  const done = req.body.done;

  const existing = await db.getTask(id);

  if (!existing) {
    return res.status(404).send({ "error": "Task not found" });
  }

  if (typeof title !== 'string' || title.trim() === "" || done === undefined) {
    return res.status(400).send({ "error": "invalid or empty body" });
  }


  const updated = await db.updateTask(id, title, done);

  if (!updated) {
    return res.status(404).send({ "error": "Task not found" });
  }

  return res.send({ ...updated, done: Boolean(updated.done) });

});


app.delete('/tasks/:id', async (req, res) => {
  const id = req.params.id;

  const existing = await db.getTask(id);

  if (!existing) {
    return res.status(404).send({ "error": "Task not found" });
  }

  await db.deleteTask(id);
  return res.sendStatus(204);
});


console.log('About to listen...');

db.init()
  .then(() => {
    app.listen(port, () => {
      console.log(`Example app listening on port ${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database', err);
    process.exit(1);
  });
