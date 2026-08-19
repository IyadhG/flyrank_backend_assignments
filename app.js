const express = require('express');
const app = express();
app.use(express.json());
const port = 3000;


const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./openai.json');


const tasks = [
  { id: 1,title: "Task 1", done: false},
  { id: 2,title: "Task 2", done: true},
  { id: 3,title: "Task 3", done: false }
]


app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));


app.get('/', (req, res) => {
  res.send({ "name": "Task API", "version": "1.0", "endpoints": ["/tasks"] });
});

app.get('/tasks', (req, res) => {
  const { done, search  } = req.query;  

  if (done === undefined){
    if (search === undefined) {
    return res.send(tasks)
    // send all tasks because the filter wasnt provided
  }
 
  const filteredTasksSearch = tasks.filter(
    task => task.title.includes(search)
  );
  return res.send(filteredTasksSearch);
} 

  if (done !== 'true' && done !== 'false'){
    return res.status(400).send({ "error": "done must be T/F"})
  }

  const filteredTasksDone = tasks.filter(
  task => String(task.done) == done
  // convert task status "done" from bool to string, 
  // because req.query always gives a string
  ); 

  res.send(filteredTasksDone);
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


app.post('/tasks', (req, res) => {
  console.log(req.body);
  const title = req.body.title;

  if(!title || title.trim() === ""){
    return res.status(400).send({"error": "invalid or empty task"});
  }
  const newTask ={
    id: tasks.length +1,
    title : title,
    done : false
  }
  tasks.push(newTask);
  res.status(201).send("Created")
});




app.put('/tasks/:id', (req,res) => {
  const id = req.params.id;
  const title = req.body.title;
  const done = req.body.done;

  if(id > tasks.length){
  return res.status(404).send({ "error": `Task ${id} not found` });
  }

  if (!title || title.trim()==="" || done ===undefined ){
    return res.status(400).send("Empty/invalid body")
  }
    
    
  tasks[id-1].done = done;
  tasks[id-1].title = title;
  return res.send(tasks[id-1]); 
    
});


app.delete('/tasks/:id', (req,res) => {
  const id = req.params.id;

  if(id > tasks.length){
  return res.status(404).send({ "error": `Task ${id} not found` });
  } 

  tasks.splice(id - 1, 1);
  return res.sendStatus(204);
});




app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});