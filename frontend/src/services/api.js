import axios from "axios";

const resolveApiBaseUrl = () => {
  const fromEnv = import.meta.env.VITE_API_BASE_URL;
  if (fromEnv && String(fromEnv).trim()) {
    return String(fromEnv).trim().replace(/\/$/, "");
  }

  if (import.meta.env.DEV) {
    return "/api";
  }

  const currentProtocol = window.location.protocol;
  const rawHostname = window.location.hostname || "localhost";
  const hostname = rawHostname === "0.0.0.0" || rawHostname === "::" ? "localhost" : rawHostname;

  const isIpV4 = /^\d+\.\d+\.\d+\.\d+$/.test(hostname);
  const protocol = isIpV4 || hostname === "localhost" ? "http:" : currentProtocol === "https:" ? "https:" : "http:";

  return `${protocol}//${hostname}:5000/api`;
};

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

const directApiFallbackBase = "http://127.0.0.1:5000/api";

const getWithFallback = async (path, config = {}) => {
  try {
    return await api.get(path, config);
  } catch (error) {
    if (import.meta.env.DEV) {
      return axios.get(`${directApiFallbackBase}${path}`, config);
    }
    throw error;
  }
};

const authConfig = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

export const getCourses = async () => {
  const response = await getWithFallback("/courses");
  return response.data;
};

export const searchCourses = async (params) => {
  const response = await getWithFallback("/courses/search", { params });
  return response.data;
};

export const getCourseById = async (courseId) => {
  const response = await api.get(`/courses/${courseId}`);
  return response.data;
};

export const getCourseLearningContent = async (courseId) => {
  const response = await api.get(`/courses/${courseId}/content`);
  return response.data;
};

export const createOrder = async (courseId, token) => {
  const response = await api.post("/orders", { courseId }, authConfig(token));

  return response.data;
};

export const createPayment = async (courseId, token) => {
  const response = await api.post("/payment/create", { courseId }, authConfig(token));
  return response.data;
};

export const getPaymentStatus = async (paymentId, token) => {
  const response = await api.get(`/payment/${paymentId}`, authConfig(token));
  return response.data;
};

export const checkPayment = async (payload) => {
  const response = await api.post("/payment/check", payload);
  return response.data;
};

export const enrollCourse = async (courseId, token) => {
  const response = await api.post("/enrollments", { course_id: courseId }, authConfig(token));

  return response.data;
};

export const getMyCourses = async (token) => {
  const response = await api.get("/enrollments/my", authConfig(token));

  return response.data;
};

export const getLearnByCourse = async (courseId, token) => {
  const response = await api.get(`/learn/${courseId}`, authConfig(token));

  return response.data;
};

export const getVideoDetail = async (videoId, token) => {
  const response = await api.get(`/video/${videoId}`, authConfig(token));

  return response.data;
};

export const getExerciseById = async (exerciseId, token) => {
  const response = await api.get(`/exercises/${exerciseId}`, authConfig(token));
  return response.data;
};

export const submitExercise = async (exerciseId, answers, token) => {
  const response = await api.post("/exercises/submit", { exerciseId, answers }, authConfig(token));
  return response.data;
};

export const updateLearningProgress = async (courseId, videoId, token) => {
  const response = await api.post("/progress", { courseId, videoId }, authConfig(token));

  return response.data;
};

export const getAdminStats = async (token) => {
  const response = await api.get("/admin/stats", authConfig(token));
  return response.data;
};

export const getAdminCourses = async (token) => {
  const response = await api.get("/admin/courses", authConfig(token));
  return response.data;
};

export const createAdminCourse = async (payload, token) => {
  const response = await api.post("/admin/courses", payload, authConfig(token));
  return response.data;
};

export const updateAdminCourse = async (id, payload, token) => {
  const response = await api.put(`/admin/courses/${id}`, payload, authConfig(token));
  return response.data;
};

export const deleteAdminCourse = async (id, token) => {
  const response = await api.delete(`/admin/courses/${id}`, authConfig(token));
  return response.data;
};

export const getAdminChaptersByCourse = async (courseId, token) => {
  const response = await api.get(`/admin/courses/${courseId}/chapters`, authConfig(token));
  return response.data;
};

export const createAdminChapter = async (courseId, payload, token) => {
  const response = await api.post(`/admin/courses/${courseId}/chapters`, payload, authConfig(token));
  return response.data;
};

export const updateAdminChapter = async (id, payload, token) => {
  const response = await api.put(`/admin/chapters/${id}`, payload, authConfig(token));
  return response.data;
};

export const deleteAdminChapter = async (id, token) => {
  const response = await api.delete(`/admin/chapters/${id}`, authConfig(token));
  return response.data;
};

export const getAdminVideosByChapter = async (chapterId, token) => {
  const response = await api.get(`/admin/chapters/${chapterId}/videos`, authConfig(token));
  return response.data;
};

export const getAdminExercisesByChapter = async (chapterId, token) => {
  const response = await api.get(`/admin/chapters/${chapterId}/exercises`, authConfig(token));
  return response.data;
};

export const createAdminExercise = async (chapterId, payload, token) => {
  const response = await api.post(`/admin/chapters/${chapterId}/exercises`, payload, authConfig(token));
  return response.data;
};

export const updateAdminExercise = async (id, payload, token) => {
  const response = await api.put(`/admin/exercises/${id}`, payload, authConfig(token));
  return response.data;
};

export const deleteAdminExercise = async (id, token) => {
  const response = await api.delete(`/admin/exercises/${id}`, authConfig(token));
  return response.data;
};

export const getFlashcardTopics = async (token) => {
  const response = await api.get("/flashcard-topics", authConfig(token));
  return response.data;
};

export const getFlashcardsByTopic = async (topicId, token) => {
  const response = await api.get(`/flashcards/${topicId}`, authConfig(token));
  return response.data;
};

export const createFlashcardTopic = async (title, token, options = {}) => {
  const response = await api.post(
    "/flashcard-topics",
    { title, ...(options.isPublic !== undefined ? { isPublic: options.isPublic } : {}) },
    authConfig(token)
  );
  return response.data;
};

export const createFlashcard = async (payload, token) => {
  const response = await api.post("/flashcards", payload, authConfig(token));
  return response.data;
};

export const updateFlashcard = async (id, payload, token) => {
  const response = await api.put(`/flashcards/${id}`, payload, authConfig(token));
  return response.data;
};

export const deleteFlashcard = async (id, token) => {
  const response = await api.delete(`/flashcards/${id}`, authConfig(token));
  return response.data;
};

export const saveLearnSession = async (payload, token) => {
  const response = await api.post("/learn-session", payload, authConfig(token));
  return response.data;
};

export const saveMatchResult = async (payload, token) => {
  const response = await api.post("/match-result", payload, authConfig(token));
  return response.data;
};

export const getMyProfile = async (token) => {
  const response = await api.get("/users/me", authConfig(token));
  return response.data;
};

export const updateMyProfile = async (payload, token) => {
  const response = await api.put("/users/me", payload, authConfig(token));
  return response.data;
};

export const changeMyPassword = async (payload, token) => {
  const response = await api.put("/users/change-password", payload, authConfig(token));
  return response.data;
};

export const getMyProfileCourses = async (token) => {
  const response = await api.get("/users/my-courses", authConfig(token));
  return response.data;
};

export const getMessagesByCourse = async (courseId, token) => {
  const response = await api.get(`/messages/${courseId}`, authConfig(token));
  return response.data;
};

export const getAIHistory = async (language, token) => {
  const response = await api.get("/ai/history", {
    ...authConfig(token),
    params: { language },
  });
  return response.data;
};

export const clearAIHistory = async (language, token) => {
  const response = await api.delete("/ai/history", {
    ...authConfig(token),
    params: { language },
  });
  return response.data;
};

export const createAdminVideo = async (chapterId, payload, token) => {
  const response = await api.post(`/admin/chapters/${chapterId}/videos`, payload, authConfig(token));
  return response.data;
};

export const updateAdminVideo = async (id, payload, token) => {
  const response = await api.put(`/admin/videos/${id}`, payload, authConfig(token));
  return response.data;
};

export const deleteAdminVideo = async (id, token) => {
  const response = await api.delete(`/admin/videos/${id}`, authConfig(token));
  return response.data;
};

export const getPosts = async (token) => {
  const response = await api.get("/posts", authConfig(token));
  return response.data;
};

export const getPostById = async (id, token) => {
  const response = await api.get(`/posts/${id}`, authConfig(token));
  return response.data;
};

export const createPost = async (payload, token) => {
  const response = await api.post("/posts", payload, authConfig(token));
  return response.data;
};

export const updatePost = async (id, payload, token) => {
  const response = await api.put(`/posts/${id}`, payload, authConfig(token));
  return response.data;
};

export const deletePost = async (id, token) => {
  const response = await api.delete(`/posts/${id}`, authConfig(token));
  return response.data;
};

export const getAdminRevenueStats = async (params, token) => {
  const response = await api.get("/admin/statistics/revenue", {
    ...authConfig(token),
    params,
  });
  return response.data;
};

export const getAdminTopCourses = async (params, token) => {
  const response = await api.get("/admin/statistics/top-courses", {
    ...authConfig(token),
    params,
  });
  return response.data;
};

export const getAdminDashboardStats = async (params, token) => {
  const response = await api.get("/admin/statistics/dashboard", {
    ...authConfig(token),
    params,
  });
  return response.data;
};

export default api;
