import express from "express";


const port = 3000;
const app = express();

app.use(express.json());

type Todo = {
  id: number;
  title: string;
  done: boolean;
};

const todos: Todo[] = [];
let nextId = 1;

app.post("/todos", async (req, res) => {
  const { title, done } = req.body;

  const createdTask: Todo = {
    id: nextId,
    title,
    done,
  };

  todos.push(createdTask);
  ++nextId;

  return res.status(201).json(createdTask);
});

app.get("/todos", (req, res) => {
  return res.json(todos);
});

app.delete("/todos/:id", (req, res) => {
  const id = Number(req.params.id);

  const deleteElement = (array: Todo[], id: number) => {
    const index = search(array, id);

    if (index === -1) {
      return false;
    }

    array.splice(index, 1);

    return true;
  };

  const search = (array: Todo[], id: number) => {
    for (let index = 0; index < array.length; index++) {
      const todo = array[index];

      if (todo && id === todo.id) {
        return index;
      }
    }

    return -1;
  };

  const deleted = deleteElement(todos, id);

  if (!deleted) {
    return res.status(404).json({ message: "Tarefa não encontrada" });
  }

  return res.status(200).json({ message: "Tarefa removida com sucesso" });
});

app.listen(port, () => {
  console.log(`Servidor em execução na porta ${port}`);
});
