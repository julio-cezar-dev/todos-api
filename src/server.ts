import "dotenv/config";
import express from "express";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const port = 3000;
const app = express();

app.use(express.json());

app.get("/todos", async (req, res) => {
  try {
    const todoList = await prisma.todo.findMany();

    return res.status(200).json(todoList);
  } catch (error) {
    console.error("Erro ao listar tarefas:", error);

    return res.status(500).json({
      message: "Erro interno ao listar tarefas",
    });
  }
});

app.post("/todos", async (req, res) => {
  const { title, done } = req.body;


  if (typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({
      message: "O título é obrigatório e deve ser uma string válida",
    });
  }

  if (typeof done !== "boolean") {
    return res.status(400).json({
      message: "O campo done deve ser um booleano",
    });
  }

  try {
    const todo = await prisma.todo.create({
      data: {
        title: title.trim(),
        done,
      },
    });

    return res.status(201).json(todo);
  } catch (error) {
    console.error("Erro ao cadastrar tarefa:", error);

    return res.status(500).json({
      message: "Erro interno ao cadastrar nova tarefa",
    });
  }
});

app.delete("/todos/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "O ID informado é inválido",
    });
  }

  try {
    await prisma.todo.delete({
      where: {
        id,
      },
    });

    return res.status(200).json({
      message: "Tarefa removida com sucesso",
    });
  } catch (error) {
    console.error("Erro ao deletar tarefa:", error);

   
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2025"
    ) {
      return res.status(404).json({
        message: "Tarefa não encontrada",
      });
    }

    return res.status(500).json({
      message: "Erro interno ao deletar tarefa",
    });
  }
});

app.listen(port, () => {
  console.log(`Servidor em execução na porta ${port}`);
});
