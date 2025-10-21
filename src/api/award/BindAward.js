import apiClient from "@/utils/api";

export const getRelations = async () => {
  const response = await apiClient.get(`/api/template/pdf/queryRelations`);
  return response.data;
};

export const bindTemplate = async (templateId, awardIds) => {
  const response = await apiClient.post(`/api/template/pdf/userIds`, { templateId, awardIds });
  return response.data;
};

export const getConditions = async () => {
  const response = await apiClient.get(`/api/award/conditions`);
  return response.data;
};

export const postConditions = async (conditions) => {
  const response = await apiClient.post(`/api/award/conditions`, conditions);
  return response.data;
}