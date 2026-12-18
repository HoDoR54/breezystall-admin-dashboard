import { api } from "@/lib/api";
import type { ApiResponse, PageParams, PageResponse } from "@/lib/types";

export interface UserRoleRef {
  id: string;
  name: string;
}

export interface PlatformUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRoleRef;
  enabled: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  roleId: string;
}

export interface UpdateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  roleId: string;
  enabled?: boolean;
}

export const usersApi = {
  getAll: (params: PageParams) =>
    api
      .get<PageResponse<PlatformUser>>("/platform/users", { params })
      .then((res) => res.data),

  getById: (id: string) =>
    api
      .get<ApiResponse<PlatformUser>>(`/platform/users/${id}`)
      .then((res) => res.data.data),

  create: (body: CreateUserRequest) =>
    api
      .post<ApiResponse<PlatformUser>>("/platform/users", body)
      .then((res) => res.data.data),

  update: (id: string, body: UpdateUserRequest) =>
    api
      .put<ApiResponse<PlatformUser>>(`/platform/users/${id}`, body)
      .then((res) => res.data.data),

  remove: (id: string) => api.delete(`/platform/users/${id}`),
};
