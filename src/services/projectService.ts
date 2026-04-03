import Project from '../models/Project.js';

export const findAllProjectsOfUser = async (userId: string) => {
  return await Project.find().where('userId').equals(userId).exec();
};
