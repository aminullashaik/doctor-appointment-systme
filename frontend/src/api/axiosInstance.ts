import axios from "axios";

//pointing to our backend & reusable 
const axiosInstance = axios.create({
    baseURL: 'http://localhost:4000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if(token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    // like try-catch method
    (error) => {
        return Promise.reject(error);
    }
);

//Response Interceptor & error handling
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        const isLoginRequest = error.config?.url?.includes("/auth/login");
        if(error.response?.status === 403) {
            console.error("403 Forbidden:", error.config?.url);
            return Promise.reject(error);
        }
        if(error.response?.status === 401 && !isLoginRequest) {
            localStorage.removeItem('token');
            localStorage.removeItem('role');
            localStorage.removeItem('email');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);
export default axiosInstance;
