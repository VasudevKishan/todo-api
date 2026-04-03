import { UserType } from '../models/User.js';

export interface getAllUsersResponse {
  users: UserType[];
}
// export type getAllUsersResponse = getAllUsersResBody;

// -----------------------------------------------------------------------------

export interface createNewUserReqBody {
  username: string;
  email: string;
  password: string;
}
export type createNewUserResBody = { message: string };

// -----------------------------------------------------------------------------

export type UpdateUserParams = {
  userId: string;
};
export interface UpdateUserReqBody {
  id: string;
  username: string;
  email: string;
  password?: string;
  // roles: string;
  roles: ('User' | 'Admin')[];
}

export type UpdateUserResBody = { message: string };

// -----------------------------------------------------------------------------

export interface DeleteUserReqBody {
  userId: string;
}

export type DeleteUserResBody = { message: string };
