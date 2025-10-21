import uploadPdf from "@/utils/upload";

export const handleSubmit = async (file, type = '模版') => {
  if (!file) {
    throw new Error('文件不能为空');
  }
  const response = await uploadPdf(file, type);
  return response.data;
};