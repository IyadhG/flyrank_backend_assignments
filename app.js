const express = require('express');
const app = express();
const port = 3000;

const tasks = [{ id: 1,title: "Task 1", done: false},
  { id: 2,title: "Task 2", done: true},
  { id: 3,title: "Task 3", done: false }
]

app.get('/', (req, res) => {
  res.send({ "name": "Task API", "version": "1.0", "endpoints": ["/tasks"] });
});

app.get('/tasks', (req, res) => {
  res.send(tasks);
});

app.get('/tasks/:id', (req, res) => {
  const id = req.params.id;
  if(id > tasks.length){
    res.status(404).send({ "error": `Task ${id} not found` });
  } else {
    res.send(tasks[id - 1]);
  }
});

app.get('/health', (req, res) => {
  res.send({ "status": "ok" });
});


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});