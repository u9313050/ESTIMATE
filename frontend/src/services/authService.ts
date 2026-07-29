import { postJson } from "./apiClient";

export type LoginRequest = {
  loginId: string;
  password: string;
};

export type LoginUser = {
  loginId: string;
  userName: string;
  roleCode: string;
  token: string;
  passwordResetRequired: boolean;
};

export type SignupRequest = {
  loginId: string;
  password: string;
  userName: string;
  email: string;
};

export type RequiredPasswordChangeRequest = {
  loginId: string;
  currentPassword: string;
  newPassword: string;
};

export async function login(request: LoginRequest): Promise<LoginUser> {
  try {
    const response = await postJson<LoginUser, LoginRequest>("/auth/login", request);
    return response.data;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "아이디 또는 비밀번호가 올바르지 않습니다.");
  }
}

export async function signup(request: SignupRequest): Promise<void> {
  await postJson<void, SignupRequest>("/auth/signup", request);
}

export async function changeRequiredPassword(request: RequiredPasswordChangeRequest): Promise<LoginUser> {
  const response = await postJson<LoginUser, RequiredPasswordChangeRequest>("/auth/password/change-required", request);
  return response.data;
}
