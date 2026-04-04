import Project, { ProjectType } from '../models/Project.js';

export const isValidProjectName = (projectName: string) => {
  return projectName.length >= 3 && projectName.length <= 10;
};

export const findAllProjectsOfUser = async (userId: string) => {
  return await Project.find().where('userId').equals(userId).exec();
};

export const findDuplicateProjectByUserId = async (
  projectName: string,
  userId: string,
) => {
  return await Project.findOne({ projectName })
    .where('userId')
    .equals(userId)
    .collation({ locale: 'en', strength: 2 })
    .lean()
    .exec();
};

export const findProjectById = async (projectId: string) => {
  return await Project.findById(projectId).exec();
};
export const findProjectByIdAndUserId = async (
  projectId: string,
  userId: string,
) => {
  return await Project.findById(projectId)
    .where('userId')
    .equals(userId)
    .lean()
    .exec();
};

export const createProject = async (projectName: string, userId: string) => {
  const newProjectObj = {
    projectName,
    userId,
  };
  return await Project.create(newProjectObj);
};

export const deleteProject = async (projectId: string) => {
  return Project.findByIdAndDelete(projectId);
};
