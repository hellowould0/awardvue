import axios from 'axios'

// 创建 axios 实例
const apiClient = axios.create({
  baseURL: 'http://localhost:8081', // 你的后端地址
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIxMjM0IiwiaWF0IjoxNzU5NDY5MjgzLCJleHAiOjE3NTk1NTU2ODN9.60pmFvWelyT9ZYbD9VI4O3lgvtkP9geyri4rmvlB_RBad-lyO8DNWOFoTwC7Ka_aT7vkaxQCFNDzoNEDE2OP-A'
  }
})

// 文件上传专用客户端（不设 Content-Type）
export const fileClient = axios.create({
  baseURL: 'http://localhost:8081',
  timeout: 5000,
  headers: {
    Authorization: 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIxMjM0IiwiaWF0IjoxNzU5NDY5MjgzLCJleHAiOjE3NTk1NTU2ODN9.60pmFvWelyT9ZYbD9VI4O3lgvtkP9geyri4rmvlB_RBad-lyO8DNWOFoTwC7Ka_aT7vkaxQCFNDzoNEDE2OP-A'
  }
  
});

export default apiClient;