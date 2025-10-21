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

export const downloadAwards = async (id) => {
  try {
    const response = await apiClient.get(`/api/template/pdf/${id}`, {
      responseType: 'blob'
    });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data instanceof Blob) {
      const text = await error.response.data.text();
      let msg = '未知错误';
      try {
        const json = JSON.parse(text);
        msg = json.msg || json.message || text;
      } catch {
        msg = text;
      }
      throw new Error(msg);
    }
    throw new Error(error.message || '网络请求失败');
  }
};

export const saveConfig = async (templateId, templateName, relations) => {
  try {
    const response = await apiClient.post('/api/template/pdf/config', {
      templateId,
      templateName,
      relations
    });
    return response.data;
  } catch (error) {
    throw new Error('保存配置失败：' + error.message);
  }
};

export const fetchAwardDetails = async () => {
  try {
    const response = await apiClient.get(`/api/award/random`);
    return response.data;
  } catch (error) {
    throw new Error('获取证书详情失败：' + error.message);
  }
};

export const queryAward = async (params) => {
  const response = await apiClient.get('/api/award', { params });
  return response.data;
};

export const deleteFieldTemplate = async (fieldTemplateIds) => {
  const response = await apiClient.delete('/api/template/field', { data: { fieldTemplateIds } });
  return response.data;
}

export const deleteRelationTemplate = async (relationTemplateIds) => {
  const response = await apiClient.delete('/api/template/relation', { data: { relationTemplateIds } });
  return response.data;
}