import { fileClient } from './api';

const uploadAttachment = (file, type = '其他') => {
  const formData = new FormData();
  formData.append('files', file);
  return fileClient.post('/api/rest/attachment/multipartFile', formData, {
    headers: {
      Authorization: 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIxMjM0IiwiaWF0IjoxNzU5MjA5MzQwLCJleHAiOjE3NTkyOTU3NDB9.CIhpcA2b9il0rVnpqClcgv6qlJbk4JT3_2X61296tmzWiU-86tDDBeUmHUHJO5J2DD2QiFn66F8a3WLu9SGb4A'
    },
    params: { type }
  });
};

export default uploadAttachment;