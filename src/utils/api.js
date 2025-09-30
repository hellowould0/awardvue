import axios from 'axios'

// 创建 axios 实例
const apiClient = axios.create({
  baseURL: 'http://localhost:8081', // 你的后端地址
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIxMjM0IiwiaWF0IjoxNzU5MjA5MzQwLCJleHAiOjE3NTkyOTU3NDB9.CIhpcA2b9il0rVnpqClcgv6qlJbk4JT3_2X61296tmzWiU-86tDDBeUmHUHJO5J2DD2QiFn66F8a3WLu9SGb4A'
  }
})

// 文件上传专用客户端（不设 Content-Type）
export const fileClient = axios.create({
  baseURL: 'http://localhost:8081',
  timeout: 5000,
  headers: {
    Authorization: 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIxMjM0IiwiaWF0IjoxNzU5MjA5MzQwLCJleHAiOjE3NTkyOTU3NDB9.CIhpcA2b9il0rVnpqClcgv6qlJbk4JT3_2X61296tmzWiU-86tDDBeUmHUHJO5J2DD2QiFn66F8a3WLu9SGb4A'
  }
  
});

export default apiClient;