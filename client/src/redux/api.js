import axios from "axios";
import { API_BASE } from "../../config/api";

const API = axios.create({ baseURL: API_BASE });

API.interceptors.request.use((req) => {
  // if (localStorage.getItem("profile")) {
  //   req.headers.Authorization = `Bearer ${
  //     JSON.parse(localStorage.getItem("profile")).token
  //   }`;
  // }
  const token= localStorage.getItem("token");
  if(token){
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export const test = (payload) => API.post("/test/start", payload);
export const signIn = (formData) => API.post("/users/signin", formData);
export const signUp = (formData) => API.post("/users/signup", formData);

export const getUserDetail = () => API.get("/users/me");
export const uploadProfilePicture = (formData) =>
  API.patch("/users/profile-picture", formData);
export const submitTest = (responseData) =>
  API.post("/test/submit", responseData);
export const getTestResult = (testId) => API.get(`/test/${testId}/result`);
export const getAllTestResults = (userId) =>
  API.get(`/test/${userId}/all-tests`);

export const getAnalytics = (userId) =>
  API.get(`/test/${userId}/alltests`).then((response) => response.data);

export const addNotification = (payload) =>
  API.post("/notification/add", payload);
export const getUnreadNotifications = (userId) =>
  API.get(`/notification/${userId}/unread`);
export const markNotificationsAsRead = (userId) =>
  API.put(`/notification/${userId}/markAsRead`);

export const sendMessage = (message) => API.post("/messages", message);
export const fetchMessages = () => API.get("/messages");





