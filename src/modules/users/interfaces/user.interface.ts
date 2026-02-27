export interface IUser {
  id: string;
  login: string;
  password?: string;
  role?: string;
  createdAt?: Date;
  updatedAt?: Date;
  roles?: string[];
  permissions?: string[];
  blockedAt?: boolean;
}

export interface ICreateUserDto {
  login: string;
  password: string;
  role?: string;
}

export interface IUpdateUserDto {
  login?: string;
  password?: string;
  role?: string;
}
