import uploadPdf from "@/utils/upload";

export const handleSubmit = async (file, type = '模版') => {
  if (!file) {
    throw new Error('文件不能为空');
  }
  try {
    const response = await uploadPdf(file, type);
    return response.data;
  } catch (error) {
    throw new Error('上传失败，请重试：' + error.message);
  }
};
