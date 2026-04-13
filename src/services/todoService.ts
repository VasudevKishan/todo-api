import Todo from '../models/Todo.js';
import { createNewTodoReqType, UpdateTodoReqType } from '../types/todoTypes.js';
import { findProjectById } from './projectService.js';

export const findTodosByProject = async (projectId: string) => {
  return await Todo.find().where('projectId').equals(projectId).exec();
};

export const isValidTodoTitle = (title: string) => {
  return title.length >= 3 && title.length <= 40;
};
export const isValidTodoDescription = (description: string) => {
  return description.length <= 200;
};

export const getTodosByUserIdAndFilter = async (
  userId: string,
  filter?: string,
  filterValue?: string,
) => {
  let query = Todo.find().where('userId').equals(userId);

  if (filter && filterValue) {
    switch (filter) {
      case 'project':
        query = query.where('projectId').equals(filterValue);
        break;
      case 'starred':
        if (filterValue !== 'true' && filterValue !== 'false') {
          return null;
        }
        query = query.where('starred').equals(filterValue === 'true');
        break;
      default:
        return null;
    }
  }

  return await query.lean().exec();
};

export const findTodoById = async (todoId: string) => {
  return await Todo.findById(todoId);
};

export const createTodo = async (
  { projectId, title, description, starred, dueAt }: createNewTodoReqType,
  userId: string,
) => {
  let parsedDate: Date | undefined = undefined;
  let newTodoObj: Object = {
    title,
    description,
    starred,
    completed: false,
    projectId,
    userId,
  };
  if (dueAt) {
    parsedDate = new Date(dueAt);
    if (isNaN(parsedDate.getTime())) {
      return null;
    }
    newTodoObj = {
      ...newTodoObj,
      dueAt: parsedDate,
    };
  }

  return await Todo.create(newTodoObj);
};

export const update_Todo = async (
  todoId: string,
  updateTodoReq: UpdateTodoReqType,
  userId: string,
) => {
  const { title, description, starred, dueAt, projectId, completed } =
    updateTodoReq;
  const todo = await findTodoById(todoId);
  if (todo) {
    if (title !== undefined) todo.title = title;
    if (description !== undefined) todo.description = description;
    if (starred !== undefined) todo.starred = starred;
    if (dueAt !== undefined) {
      const parsedDate = new Date(dueAt);
      todo.dueAt = parsedDate;
    }

    if (projectId !== undefined) {
      const project = await findProjectById(projectId);
      if (!project) return null;

      todo.projectId = project._id;
    }
    if (completed !== undefined) todo.completed = completed;

    const updatedTodo = await todo.save();
    return updatedTodo;
  }
};

export const delete_todo = async (todoId: string) => {
  return await Todo.findByIdAndDelete(todoId);
};
