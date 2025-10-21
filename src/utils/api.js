import axios from 'axios'

// 创建 axios 实例
const apiClient = axios.create({
  baseURL: 'http://localhost:8081', // 你的后端地址
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIxMjM0IiwiaWF0IjoxNzYxMDA2MzgyLCJleHAiOjE3NjEwOTI3ODJ9._t6sr9qkX454NhVFLA2HW7kSZxMU7KYrVaOV47P5ig5D7PQY7QGXEbNd7jiT7SXuL8xQnXy24pzM1tFws1UWOw'
  }
})

// 文件上传专用客户端（不设 Content-Type）
export const fileClient = axios.create({
  baseURL: 'http://localhost:8081',
  timeout: 10000,
  headers: {
    Authorization: 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIxMjM0IiwiaWF0IjoxNzYxMDA2MzgyLCJleHAiOjE3NjEwOTI3ODJ9._t6sr9qkX454NhVFLA2HW7kSZxMU7KYrVaOV47P5ig5D7PQY7QGXEbNd7jiT7SXuL8xQnXy24pzM1tFws1UWOw'
  }
  
});

export default apiClient;