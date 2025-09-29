import apiClient from "@/utils/api";

export const beforeCustomize = async () => {
  try {
    const response = await apiClient.get(`/api/template/pdf/queryAll`);
    return response.data;
  } catch (error) {
    throw new Error('获取模板信息失败：' + error.message);
  }
};

// api/pdf.js
export const generateCertificate = async (templateId, sendAwardId, relations) => {
  // 构造 data 对象：{ relations: { ... } }
  const data = { relations };

  try {
    const response = await apiClient.post(
      '/api/template/pdf',
      data, // Axios 会自动序列化为 JSON 字符串
      {
        params: {
          templateId: templateId,
          sendAwardId: sendAwardId // 注意：后端是 Long，前端传 number 即可
        },
        responseType: 'blob' // 必须！用于接收 PDF
      }
    );
    return response.data; // 返回 Blob
  } catch (error) {
    // 错误处理
    if (error.response?.data instanceof Blob) {
      const errorText = await error.response.data.text();
      throw new Error('生成失败：' + errorText);
    }
    throw new Error('生成失败：' + (error.message || '未知错误'));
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
