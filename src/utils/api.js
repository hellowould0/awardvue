import axios from 'axios'

// 创建 axios 实例
const apiClient = axios.create({
  baseURL: 'http://localhost:8081', // 你的后端地址
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIxMjM0IiwiaWF0IjoxNzU5MTM4NjMwLCJleHAiOjE3NTkyMjUwMzB9.RH1JTMRtM0B5h6W5o2HYkD2tsvDxDNHSQ5a95b99QhN9LQBiGtjSPcSpZdKdWVEMVURm-MFTlJepCNFQPtHfTA'
  }
})

// 文件上传专用客户端（不设 Content-Type）
export const fileClient = axios.create({
  baseURL: 'http://localhost:8081',
  timeout: 5000
  // 注意：没有 headers.Content-Type
});

export default apiClient;