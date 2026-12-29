export interface AuthUser {
  idUsuario: number;
  nombre: string;
  correo: string;
}

export interface LoginRequest {
  correo: string;
  password: string;
}

export interface LoginData {
  token: string;
  tokenType: 'Bearer';
  expiresIn: number;
  usuario: AuthUser;
}

export interface VerifyData {
  idUsuario: number;
}
