# Task API

A simple RESTful API built with Express.js for managing tasks. Supports full CRUD operations with an in-memory task store and Swagger documentation.

## Install & Run

```sh
npm install && node app.js
```

The server starts at `http://localhost:3000`. Swagger docs are available at `/docs`.

## Endpoints

| Method | Path           | Description            |
|--------|----------------|------------------------|
| GET    | `/`            | API info               |
| GET    | `/health`      | Health check           |
| GET    | `/tasks`       | List all tasks         |
| GET    | `/tasks/:id`   | Get a task by ID       |
| GET    | `/tasks?done=true/false`| Filter tasks by completion |
| GET    | `/tasks?search=<keyword>` | Search tasks by title |
| POST   | `/tasks`       | Create a task          |
| PUT    | `/tasks/:id`   | Update a task          |
| DELETE | `/tasks/:id`   | Delete a task          |


## Example: Create a New Task

Run the following command to create a new task:

```bash
curl -i -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy milk"}'
```

Example response:

```http
HTTP/1.1 201 Created
X-Powered-By: Express
Content-Type: text/html; charset=utf-8
Content-Length: 7
ETag: W/"7-rM9AyJuqT6iOan/xHh+AW+7K/T8"
Date: Thu, 30 Jul 2026 12:47:39 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```



## Screenshot from Swagger
![alt text](assets/swagger.png)





