import axios from 'axios'

// 创建 axios 实例
const apiClient = axios.create({
  baseURL: 'http://localhost:8081', // 你的后端地址
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIxMjM0IiwiaWF0IjoxNzU5ODI1MTc5LCJleHAiOjE3NTk5MTE1Nzl9.f8BEgCEY_CB8zgMeOG--_F3Ckeop622axkW2-atzep4k7O05d0xwXoqxJmLxY0TQXgI_96ezn_5mpKrmnBVhgQ'
  }
})

// 文件上传专用客户端（不设 Content-Type）
export const fileClient = axios.create({
  baseURL: 'http://localhost:8081',
  timeout: 5000,
  headers: {
    Authorization: 'Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiIxMjM0IiwiaWF0IjoxNzU5ODI1MTc5LCJleHAiOjE3NTk5MTE1Nzl9.f8BEgCEY_CB8zgMeOG--_F3Ckeop622axkW2-atzep4k7O05d0xwXoqxJmLxY0TQXgI_96ezn_5mpKrmnBVhgQ'
  }
  
});

export default apiClient;