import express from 'express';
import { addTask, editTask, deleteTask, getTasks } from '../controllers/taskController.js';
import { authMiddleware } from '../middlewares/auth.js';


const taskRouter = express.Router();

taskRouter.post("/add", authMiddleware, addTask);
taskRouter.put("/edit/:id", authMiddleware, editTask);
taskRouter.delete("/delete/:id", authMiddleware, deleteTask);
taskRouter.get("/get", authMiddleware, getTasks);


export default taskRouter;