import apiClient from "@/utils/api";

export const beforeCustomize = async () => {
  try {
    const response = await apiClient.get(`/api/template/pdf/queryAll`);
    return response.data;
  } catch (error) {
    throw new Error('获取模板信息失败：' + error.message);
  }
};

export const generateCertificate = async (templateId, sendAwardIds, relations) => {

  const data = { templateId: templateId, sendAwardIds: [sendAwardIds], relations };

  try {
    const response = await apiClient.post(
      '/api/template/preview-pdf',
      data, 
      {
        responseType: 'blob'
      }
    );
    return response.data; 
  } catch (error) {
    // 错误处理
    if (error.response?.data instanceof Blob) {
      const errorText = await error.response.data.text();
      throw new Error('生成失败：' + errorText);
    }
    throw new Error('生成失败：' + (error.message || '未知错误'));
  }
};

export const downloadAwards = async (templateId, sendAwardIds, relations) => {

  const data = { templateId: templateId, sendAwardIds: sendAwardIds, relations };

  try {
    const response = await apiClient.post(
      '/api/template/multipdf',
      data, 
      {
        responseType: 'blob'
      }
    );
    return response.data; 
  } catch (error) {
    // 错误处理
    if (error.response?.data instanceof Blob) {
      const errorText = await error.response.data.text();
      throw new Error('下载失败：' + errorText);
    }
    throw new Error('下载失败：' + (error.message || '未知错误'));
  }
};

export const fetchAwardDetails = async (awardId) => {
  try {
    const response = await apiClient.get(`/api/award/${awardId}`);
    return response.data;
  } catch (error) {
    throw new Error('获取证书详情失败：' + error.message);
  }
};
