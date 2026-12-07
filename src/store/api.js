// src/api.js

import axios from "axios";
import {store} from "./index"; // Import the Redux store

// Create an Axios instance
const api = axios.create({
  baseURL: `${process.env.REACT_APP_REACT_APP_BASE_URL }/api`,
});

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const state = store?.getState();
  const token = state?.auth?.userToken; // Replace this with your auth slice token path

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
