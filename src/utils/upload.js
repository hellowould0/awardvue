import { fileClient } from './api';

const uploadAttachment = (file, type = '其他') => {
  const formData = new FormData();
  formData.append('files', file);
  return fileClient.post('/api/rest/attachment/multipartFile', formData, {
    headers: {
      Authorization: 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIxMjM0IiwiaWF0IjoxNzU4OTc3NjI5LCJleHAiOjE3NTkwNjQwMjl9.9IVTY3KR9CedN4ALWBi8efbFP9u6ospHDOeqk5eKExptCXXILM2Je3FXyGDmWKyxC4NU5WDoXNXndauSXS70KA'
    },
    params: { type }
  });
};

export default uploadAttachment;