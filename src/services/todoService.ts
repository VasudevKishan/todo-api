import Todo from '../models/Todo.js';

export const findTodosByProject = async (projectId: string) => {
  return await Todo.find().where('projectId').equals(projectId).exec();
};
