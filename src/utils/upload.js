import { fileClient } from './api';

const uploadAttachment = (file, type = '其他') => {
  const formData = new FormData();
  formData.append('files', file);
  return fileClient.post('/api/rest/attachment/multipartFile', formData, {
    headers: {
      Authorization: 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIxMjM0IiwiaWF0IjoxNzYxMDA2MzgyLCJleHAiOjE3NjEwOTI3ODJ9._t6sr9qkX454NhVFLA2HW7kSZxMU7KYrVaOV47P5ig5D7PQY7QGXEbNd7jiT7SXuL8xQnXy24pzM1tFws1UWOw'
    },
    params: { type }
  });
};

export default uploadAttachment;