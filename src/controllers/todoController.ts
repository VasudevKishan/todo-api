import { RequestHandler } from 'express';
import {
  createNewTodoReqType,
  createNewTodoResType,
  deleteTodoParams,
  deleteTodoResType,
  getMyTodosResBody,
  getTodoByIdParams,
  getTodoByIdResBody,
  updateTodoParams,
  UpdateTodoReqType,
  UpdateTodoResType,
} from '../types/todoTypes.js';
import {
  getUserById,
  getUserByIdWithoutPassword,
} from '../services/userService.js';
import {
  createTodo,
  delete_todo,
  findTodoById,
  getTodosByUserIdAndFilter,
  isValidTodoDescription,
  isValidTodoTitle,
  update_Todo,
} from '../services/todoService.js';
import { findProjectByIdAndUserId } from '../services/projectService.js';

// @desc Get all my todos
// @desc GET /mytodos
// access Private
// here we have option to add query params for filtering - filter by project Id or filter by starred value is true
const getMyTodos: RequestHandler<
  Record<string, never>,
  getMyTodosResBody | { message: string }
> = async (req, res) => {
  const userId = req.userId;

  if (!userId)
    return res.status(403).json({ message: 'Forbidden! please login!' });

  const user = await getUserById(userId);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  // let query = Todo.find().where('userId').equals(userId);

  // const filterBy =
  //   typeof req.query.filterBy === 'string' ? req.query.filterBy : undefined;

  // const value =
  //   typeof req.query.value === 'string' ? req.query.value : undefined;

  // if (filterBy && value) {
  //   switch (filterBy) {
  //     case 'project':
  //       query = query.where('projectId').equals(value);
  //       break;
  //     case 'starred':
  //       if (value !== 'true' && value !== 'false') {
  //         return res.status(400).json({
  //           message:
  //             'Invalid query params, starred can have only true or false',
  //         });
  //       }
  //       query = query.where('starred').equals(value === 'true');
  //       break;
  //     default:
  //       return res.status(400).json({ message: 'Invalid query params' });
  //   }
  // }

  // const todos = await query.lean().exec();

  // let query = Todo.find().where('userId').equals(userId);

  const filterBy =
    typeof req.query.filterBy === 'string' ? req.query.filterBy : undefined;

  const value =
    typeof req.query.value === 'string' ? req.query.value : undefined;

  const todos = await getTodosByUserIdAndFilter(userId, filterBy, value);

  if (!todos)
    return res
      .status(400)
      .json({ message: 'Invalid request or request params' });
  else if (todos.length == 0)
    return res.status(204).json({ message: 'No todos found!' });

  return res.json({ todos: todos });
};

// @desc Get all my todos
// @desc GET /mytodos/:id
// access Private

const getTodoById: RequestHandler<
  getTodoByIdParams,
  getTodoByIdResBody | { message: string }
> = async (req, res) => {
  const userId = req.userId;
  const { todoId } = req.params;

  if (!userId)
    return res.status(403).json({ message: 'Forbidden! please login!' });

  const todo = await findTodoById(todoId);

  if (!todo) return res.status(500).json({ message: 'Error fetching todo' });

  return res.json({ todo });
};

// -----------------------------------------------------------------------------

// @desc Create new Todo
// @desc POST /mytodos
// access Private
const createNewTodo: RequestHandler<
  Record<string, never>,
  createNewTodoResType,
  createNewTodoReqType,
  Record<string, never>
> = async (req, res) => {
  const { projectId, title, description, starred, dueAt } = req.body;
  // console.log(req.body);
  const userId = req.userId;
  if (
    !userId ||
    !projectId ||
    !title ||
    !description ||
    typeof starred !== 'boolean'
  ) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  if (!isValidTodoTitle(title) || !isValidTodoDescription(description)) {
    return res
      .status(400)
      .json({ message: 'Invalid Todo title or description' });
  }

  const user = await getUserByIdWithoutPassword(userId);

  const project = await findProjectByIdAndUserId(projectId, userId);

  if (!user) {
    return res.status(400).json({ message: 'Invalid User ID' });
  }
  if (!project) {
    return res.status(400).json({ message: 'Invalid Project ID' });
  }

  const createdTodo = await createTodo(req.body, userId);

  if (createdTodo)
    res
      .status(201)
      .json({ message: `New Todo with ID: ${createdTodo._id} created!` });
  else res.status(500).json({ message: 'Unable to create TODO' });
};

// -----------------------------------------------------------------------------

// @desc update Todo
// @desc patch /mytodos
// access Private
const updateTodo: RequestHandler<
  updateTodoParams,
  UpdateTodoResType,
  UpdateTodoReqType,
  Record<string, never>
> = async (req, res) => {
  // const { todoId } = req.params;
  // console.log('todo id:' + todoId);
  const { todoId } = req.params;
  const { title, description, starred, dueAt, projectId, completed } = req.body;

  if (!todoId)
    return res.status(400).json({ message: 'Todo Id is required to update!' });

  const todo = await findTodoById(todoId);
  if (!todo) return res.status(404).json({ message: 'Todo not found' });
  const userId = req.userId;
  if (todo.userId.toString() !== userId)
    return res.status(403).json({ message: 'Not your Todo!!!' });

  const updatedTodo = await update_Todo(todoId, req.body, userId);

  if (!updatedTodo)
    return res
      .status(400)
      .json({ message: `Invalid data, unable to update todo` });

  res.json({
    message: `Todo with Id ${updatedTodo._id} updated`,
  });
};

// -----------------------------------------------------------------------------

// @desc Delete Todo
// @desc DELETE /mytodos
// access Private
const deleteTodo: RequestHandler<
  deleteTodoParams,
  deleteTodoResType,
  Record<string, never>,
  Record<string, never>
> = async (req, res) => {
  const { todoId } = req.params;
  if (!todoId) return res.status(400).json({ message: 'Todo ID required' });

  const todo = await findTodoById(todoId);

  if (!todo)
    return res
      .status(404)
      .json({ message: `Todo with ID ${todoId} not found` });

  const userId = req.userId;
  if (todo.userId.toString() !== userId)
    return res
      .status(403)
      .json({ message: "Todo doesn't belong to the current user" });

  const deletedTodo = await delete_todo(todoId);

  if (!deletedTodo) {
    return res.status(500).json({ message: 'Error in deleting the TODO' });
  }
  res.json({
    message: `Todo ${deletedTodo.title} with ID ${deletedTodo._id} deleted`,
  });
};

export { getMyTodos, createNewTodo, getTodoById, updateTodo, deleteTodo };
