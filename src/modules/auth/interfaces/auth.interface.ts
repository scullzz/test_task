export interface ISignupDto {
  id: string;
  password: string;
}

export interface ISigninDto {
  id: string;
  password: string;
}

export interface IRefreshDto {
  refreshToken: string;
}

export interface ITokenPayload {
  userId: string;
  login: string;
  role: string;
  sessionId: string;
  tokenType: 'access' | 'refresh';
}

export interface ITokens {
  accessToken: string;
  refreshToken: string;
}

export interface IUserSession {
  id: string;
  userId: string;
  login: string;
  role: string;
  sessionId: string;
}
