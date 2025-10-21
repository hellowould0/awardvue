import apiClient from "@/utils/api";

export const queryAuthorities = async (id) => {
    const response = await apiClient.get(`/api/rest/user/authorities/${id}`);
    return response.data;
};

export const queryAllRoles = async () => {
    const response = await apiClient.get('/api/rest/role');
    return response.data;
}

export const queryAuthorityByRole = async (id) => {
    const response = await apiClient.get(`/api/rest/role/user/${id}`);
    return response.data;
}

export const assignRoleToUser = async (userId, roleId) => {
    const data = { userId, roleId };
    const response = await apiClient.post('/api/rest/role/user', data);
    return response.data;
}

export const updateRoleToUser = async (userId, roleIds) => {
    const data = { userId, roleIds };
    const response = await apiClient.patch('/api/rest/role/user', data);
    return response.data;
}

export const getAllPermissions = async () => {
    const response = await apiClient.get('/api/rest/permission');
    return response.data;
}

export const createRole = async (roleData) => {
    const response = await apiClient.post('/api/rest/role', roleData);
    return response.data;
}