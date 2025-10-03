import { fileClient } from './api';

const uploadAttachment = (file, type = '其他') => {
  const formData = new FormData();
  formData.append('files', file);
  return fileClient.post('/api/rest/attachment/multipartFile', formData, {
    headers: {
      Authorization: 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIxMjM0IiwiaWF0IjoxNzU5NDY5MjgzLCJleHAiOjE3NTk1NTU2ODN9.60pmFvWelyT9ZYbD9VI4O3lgvtkP9geyri4rmvlB_RBad-lyO8DNWOFoTwC7Ka_aT7vkaxQCFNDzoNEDE2OP-A'
    },
    params: { type }
  });
};

export default uploadAttachment;