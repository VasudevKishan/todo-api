import { RequestHandler } from 'express';
import { UserType } from '../models/User.js';

import {
  createNewUserReqBody,
  createNewUserResBody,
  DeleteUserReqBody,
  DeleteUserResBody,
  getAllUsersResponse,
  UpdateUserReqBody,
  UpdateUserResBody,
} from '../types/userTypes.js';
import {
  isDuplicateUsername,
  isDuplicateEmail,
  createUser,
  getUserById,
  updateExistingUser,
  deleteUserById,
  findAllUsers,
  isValidEmail,
  isValidUsername,
  isPasswordValid,
} from '../services/userService.js';
import { findAllProjectsOfUser } from '../services/projectService.js';

// @desc Get all users
// @desc GET /users
// access Private
const getAllUsers: RequestHandler<
  Record<string, never>, // no params
  getAllUsersResponse, // response body
  Record<string, never>, // no request body
  Record<string, never> // no query params
> = async (req, res) => {
  const users: UserType[] = await findAllUsers();

  res.json({ users: users });
};

// -----------------------------------------------------------------------------

// @desc Create new user
// @desc POST /users
// access Private
const createNewUser: RequestHandler<
  Record<string, never>, // no params
  createNewUserResBody, // response body
  createNewUserReqBody // request body
> = async (req, res) => {
  const { username, email, password } = req.body;

  // data check
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'All fields are required!' });
  }

  if (
    !isValidUsername(username) ||
    !isValidEmail(email) ||
    !isPasswordValid(password)
  ) {
    return res
      .status(400)
      .json({ message: 'Invalid username or email format' });
  }

  // duplicate check
  if (await isDuplicateUsername(username)) {
    return res.status(409).json({ message: 'Username already exists!' });
  }

  if (await isDuplicateEmail(email)) {
    return res.status(409).json({ message: 'Email already exists!' });
  }

  // // hash password
  // const hashedPwd = await bcrypt.hash(password, 10);
  // const userObj = {
  //   username,
  //   email,
  //   password: hashedPwd,
  // };
  // const createdUser: UserType = await User.create(userObj);
  const createdUser: UserType = await createUser(req.body);

  if (createdUser)
    res
      .status(201)
      .json({ message: `New user ${createdUser.username} created!` });
  else res.status(500).json({ message: 'Error creating new user' });
};

// -----------------------------------------------------------------------------

// TODO: check logic for admin to update user details
// Currently only logged in user can update his details and cannot update others user details
// @desc update user
// @desc PATCH /users
// access Private
const updateUser: RequestHandler<
  Record<string, never>,
  UpdateUserResBody,
  UpdateUserReqBody,
  Record<string, never>
> = async (req, res) => {
  const id = req.userId;
  const { username, email, password, roles } = req.body;

  // check data
  if (!id || !username || !email || !Array.isArray(roles) || !roles.length) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  if (!isValidUsername(username) || !isValidEmail(email)) {
    return res
      .status(400)
      .json({ message: 'Invalid username or email format' });
  }

  if (id !== req.body.id) {
    return res
      .status(400)
      .json({ message: 'Cannot update other users details!' });
  }
  // find user
  const user = await getUserById(id);
  if (!user) {
    return res.status(404).json({ message: 'User not found!' });
  }

  // Duplicate check
  const duplicateUsername = await isDuplicateUsername(username);
  if (duplicateUsername) {
    // if we have a user that is not our user and has same email/username then its a duplicate
    const isUsernameDuplicate =
      duplicateUsername.username.toLowerCase() === username.toLowerCase() &&
      duplicateUsername._id.toString() !== id;

    if (isUsernameDuplicate) {
      return res
        .status(409)
        .json({ message: 'This username is owned by someone else!' });
    }
  }

  // Duplicate email
  const duplicateEmail = await isDuplicateEmail(email);
  if (duplicateEmail) {
    // if we have a user that is not our user and has same email/username then its a duplicate
    const isEmailDuplicate =
      duplicateEmail.email.toLowerCase() === email.toLowerCase() &&
      duplicateEmail._id.toString() !== user.id;

    if (isEmailDuplicate) {
      return res.status(409).json({ message: 'Email already exists!' });
    }
  }

  // user.username = username;
  // user.email = email;
  // user.roles = roles;
  // if (password) {
  //   user.password = await bcrypt.hash(password, 10);
  // }

  const updatedUser = await updateExistingUser(req.body);
  if (updatedUser)
    res.status(200).json({ message: `${updatedUser.username} is updated!` });
  else {
    res.status(500).json({ message: 'Error updating the user details' });
  }
};

// -----------------------------------------------------------------------------

// @desc delete user
// @desc DELETE /users
// access Private
const deleteUser: RequestHandler<
  Record<string, never>,
  DeleteUserResBody,
  DeleteUserReqBody,
  Record<string, never>
> = async (req, res) => {
  const { userId } = req.body;
  // check if id is passed in response
  if (!userId) {
    return res.status(400).json({ message: 'User ID required!' });
  }

  //TODO: check for notes and projects of this user

  const foundProjects = await findAllProjectsOfUser(userId);
  if (foundProjects.length !== 0)
    return res.status(400).json({
      message:
        'Delete Todos and Projects under of this user before deleting the user',
    });

  // check if user exist
  const user = await getUserById(userId);
  if (!user) {
    return res.status(400).json({ message: 'User not found!' });
  }

  // delete user
  const result = await deleteUserById(req.body);
  if (!result) {
    return res.status(500).json({ message: 'Error in deleting the User' });
  }
  res.json({
    message: `User ${result.username} with ID ${result._id} deleted`,
  });
};

export { createNewUser, getAllUsers, deleteUser, updateUser };
