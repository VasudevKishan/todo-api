import User, { UserType } from '../models/User.js';
import {
  createNewUserReqBody,
  UpdateUserReqBody,
  DeleteUserReqBody,
} from '../types/userTypes.js';
import bcrypt from 'bcrypt';

export const isValidUsername = (username: string) => {
  return username.length >= 4 && username.length <= 15;
};

export const isValidEmail = (email: string) => {
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return regex.test(email);
};

export const isPasswordValid = (password: string) => {
  const regex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@.#$!%*?&])[A-Za-z\d@.#$!%*?&]{8,25}$/;

  return regex.test(password);
};

export const isDuplicateUsername = async (username: string) => {
  const duplicateUser = await User.findOne({ username })
    .collation({ locale: 'en', strength: 2 })
    .lean()
    .exec();

  return duplicateUser;
};

export const isDuplicateEmail = async (email: string) => {
  const duplicateUser = await User.findOne({ email })
    .collation({ locale: 'en', strength: 2 })
    .lean()
    .exec();

  return duplicateUser;
};

export const findAllUsers = async () => {
  return await User.find().select('-password').lean();
};

export const getUserById = async (id: string) => {
  return await User.findById(id).exec();
};

export const getUserByIdWithoutPassword = async (id: string) => {
  return await User.findById(id).select('-password').lean().exec();
};

export const createUser = async (newUserReqBody: createNewUserReqBody) => {
  // hash password
  const hashedPwd = await bcrypt.hash(newUserReqBody.password, 10);
  const userObj = {
    username: newUserReqBody.username,
    email: newUserReqBody.email,
    password: hashedPwd,
  };
  const createdUser: UserType = await User.create(userObj);
  return createdUser;
};

export const updateExistingUser = async (userReqBody: UpdateUserReqBody) => {
  const user = await User.findById(userReqBody.id);
  const { username, email, roles, password } = userReqBody;

  if (user) {
    user.username = username;
    user.email = email;
    user.roles = roles;
    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }
    await user.save();
  }
  return user;
};

export const deleteUserById = async (deleteUserReqBody: DeleteUserReqBody) => {
  const { userId } = deleteUserReqBody;
  return await User.findByIdAndDelete(userId);
};
