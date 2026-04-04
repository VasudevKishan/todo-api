import { RequestHandler } from 'express';
import {
  getMyProjectsRes,
  createNewProjectReqBody,
  createNewProjectRes,
  deleteMyProjectRes,
  updateMyProjectReqBody,
  updateMyProjectRes,
  updateMyProjectParams,
  deleteMyProjectParams,
} from '../types/projectTypes.js';
import {
  createProject,
  deleteProject,
  findAllProjectsOfUser,
  findDuplicateProjectByUserId,
  findProjectById,
  isValidProjectName,
} from '../services/projectService.js';
import { findTodosByProject } from '../services/todoService.js';

// @desc Get projects of a user
// @desc GET /myprojects
// access Private
const getMyProjects: RequestHandler<
  Record<string, never>,
  getMyProjectsRes,
  Record<string, never>,
  Record<string, never>
> = async (req, res) => {
  const userId = req.userId;

  if (!userId)
    return res.status(403).json({ message: 'Forbidden! please login!' });

  // TODO: check if user exists

  // const user = await User.findById(userId).exec();
  // if (!user)
  //   return res
  //     .status(400)
  //     .json({ message: `User with ID ${userId} does not exist!` });

  const myProjects = await findAllProjectsOfUser(userId);

  if (!myProjects)
    return res.status(500).json({ message: 'Error fetching projects' });

  res.json({ projects: myProjects });
};

// -----------------------------------------------------------------------------

// @desc create new project for a user
// @desc POST /myprojects
// access Private
const createNewProject: RequestHandler<
  Record<string, never>,
  createNewProjectRes,
  createNewProjectReqBody,
  Record<string, never>
> = async (req, res) => {
  const { projectName } = req.body;
  const userId = req.userId;

  if (!userId)
    return res.status(403).json({ message: 'Forbidden! please login!' });

  if (!projectName || !userId)
    return res.status(400).json({ message: 'All fields are required!' });

  if (!isValidProjectName(projectName)) {
    return res.status(400).json({ message: 'Invalid Project Name' });
  }

  const duplicate = await findDuplicateProjectByUserId(projectName, userId);

  if (duplicate) {
    return res.status(409).json({ message: 'Project Name already exist.' });
  }

  const newProject = await createProject(projectName, userId);

  if (newProject)
    res
      .status(201)
      .json({ message: `New Project - ${projectName} is created!` });
  else res.status(500).json({ message: 'Error creating project' });
};

// -----------------------------------------------------------------------------

// @desc Update project name for a user
// @desc PATCH /myprojects
// access Private
const updateMyProject: RequestHandler<
  updateMyProjectParams,
  updateMyProjectRes,
  updateMyProjectReqBody,
  Record<string, never>
> = async (req, res) => {
  const { projectName } = req.body;
  const { projectId } = req.params;
  const userId = req.userId;
  if (!userId)
    return res.status(403).json({ message: 'Forbidden! please login!' });

  if (!projectId || !projectName)
    return res.status(400).json({ message: 'All fields are required!' });

  if (!isValidProjectName(projectName)) {
    return res.status(400).json({ message: 'Invalid Project Name' });
  }

  const project = await findProjectById(projectId);

  if (!project) return res.status(400).json({ message: 'Project not found!' });

  if (project.userId.toString() !== userId)
    return res.status(403).json({ message: 'Unauthorized! Not your Todo' });

  const duplicate = await findDuplicateProjectByUserId(projectName, userId);

  if (duplicate)
    return res
      .status(409)
      .json({ message: `Project with name ${projectName} already exists!` });

  project.projectName = projectName;

  const updatedProject = await project.save();

  res.json({
    message: `Project name updated to ${updatedProject.projectName}`,
  });
};

// -----------------------------------------------------------------------------

// @desc Delete project for a user
// @desc DELETE /myprojects
// access Private
const deleteMyProject: RequestHandler<
  deleteMyProjectParams,
  deleteMyProjectRes,
  Record<string, never>,
  Record<string, never>
> = async (req, res) => {
  const { projectId } = req.params;
  const userId = req.userId;
  if (!projectId)
    return res.status(400).json({ message: 'All fields are required!' });

  const project = await findProjectById(projectId);
  if (!project) return res.status(404).json({ message: 'Project not found!' });
  if (project.userId.toString() !== userId)
    return res.status(403).json({ message: 'Unauthorized! Not your Project' });

  const foundTodos = await findTodosByProject(projectId);

  if (foundTodos.length !== 0)
    return res.status(400).json({
      message: 'Delete Todos under this project to delete the project',
    });

  const foundProject = await deleteProject(projectId);

  if (!foundProject)
    return res.status(500).json({ message: 'Error deleting project' });

  res.json({
    message: `Project ${foundProject.projectName} with ID ${foundProject._id} deleted`,
  });
};

export { getMyProjects, createNewProject, updateMyProject, deleteMyProject };
