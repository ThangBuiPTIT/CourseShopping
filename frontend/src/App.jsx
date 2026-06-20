import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import Header from "./components/Header";
import ChatWidget from "./components/ChatWidget";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CourseList from "./pages/CourseList";
import MyCourses from "./pages/MyCourses";
import CheckoutQR from "./pages/CheckoutQR";
import CourseDetail from "./pages/CourseDetail";
import CourseSearchPage from "./pages/CourseSearchPage";
import LearnPage from "./pages/LearnPage";
import LearnMode from "./pages/LearnMode";
import ExercisePage from "./pages/ExercisePage";
import FlashcardPage from "./pages/FlashcardPage";
import MatchGame from "./pages/MatchGame";
import ProfilePage from "./pages/ProfilePage";
import ChatPage from "./pages/ChatPage";
import Dashboard from "./pages/admin/Dashboard";
import CourseManager from "./pages/admin/CourseManager";
import ChapterManager from "./pages/admin/ChapterManager";
import VideoManager from "./pages/admin/VideoManager";
import ExerciseManager from "./pages/admin/ExerciseManager";
import FlashcardAdmin from "./pages/admin/FlashcardAdmin";
import StatisticsPage from "./pages/admin/StatisticsPage";

const decodeTokenPayload = (token) => {
  try {
    const payloadBase64 = token.split(".")[1];
    if (!payloadBase64) return null;
    const normalized = payloadBase64.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(window.atob(normalized));
  } catch {
    return null;
  }
};

const getAuthState = () => {
  const token = localStorage.getItem("token");
  if (!token) return { isAuthenticated: false, role: null };

  const payload = decodeTokenPayload(token);
  return {
    isAuthenticated: Boolean(payload),
    role: payload?.role || null,
  };
};

const App = () => {
  const navigateRouter = useNavigate();
  const location = useLocation();
  const [authState, setAuthState] = useState(getAuthState);
  const currentPath = location.pathname;
  const isAuthenticated = authState.isAuthenticated;
  const userRole = authState.role;

  useEffect(() => {
    setAuthState(getAuthState());
  }, [location.pathname]);

  const navigate = (path) => {
    navigateRouter(path);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("profileAvatarUrl");
    setAuthState({ isAuthenticated: false, role: null });
    navigate("/login");
  };

  const authPage = (component) => (
    <main className="flex min-h-[calc(100vh-64px)] items-center justify-center px-4 py-8">{component}</main>
  );

  return (
    <>
      <Header
        isAuthenticated={isAuthenticated}
        userRole={userRole}
        currentPath={currentPath}
        onNavigate={(path) => {
          if ((path === "/my-courses" || path.startsWith("/admin")) && !isAuthenticated) {
            navigate("/login");
            return;
          }
          if (path.startsWith("/admin") && userRole !== "admin") {
            navigate("/courses");
            return;
          }
          navigate(path);
        }}
        onLogout={handleLogout}
      />
      <Routes>
        <Route
          path="/login"
          element={authPage(
            <Login
              onSwitch={() => navigate("/register")}
              onLoginSuccess={() => {
                setAuthState(getAuthState());
                navigate("/courses");
              }}
            />
          )}
        />
        <Route path="/register" element={authPage(<Register onSwitch={() => navigate("/login")} />)} />
        <Route
          path="/courses"
          element={<CourseList onRequireLogin={() => navigate("/login")} onCheckout={(courseId) => navigate(`/checkout/${courseId}`)} />}
        />
        <Route path="/courses/search" element={<CourseSearchPage />} />
        <Route
          path="/my-courses"
          element={
            isAuthenticated ? (
              <MyCourses onRequireLogin={() => navigate("/login")} onOpenCourse={(courseId) => navigate(`/course/${courseId}`)} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="/profile" element={isAuthenticated ? <ProfilePage /> : <Navigate to="/login" replace />} />
        <Route
          path="/checkout/:courseId"
          element={
            isAuthenticated ? (
              <CheckoutWrapper onRequireLogin={() => navigate("/login")} onPaymentSuccess={() => navigate("/my-courses")} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="/course/:courseId" element={<CourseDetailWrapper />} />
        <Route
          path="/flash-cards"
          element={isAuthenticated ? <FlashcardPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/flash-cards/learn/:topicId"
          element={isAuthenticated ? <LearnMode /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/flash-cards/learn/:topicId/:learnModeType"
          element={isAuthenticated ? <LearnMode /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/flash-cards/match/:topicId"
          element={isAuthenticated ? <MatchGame /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/learn/:courseId/:videoId"
          element={isAuthenticated ? <LearnPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/chat/:courseId"
          element={isAuthenticated ? <ChatPage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/exercises/:exerciseId"
          element={isAuthenticated ? <ExercisePage /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/admin"
          element={isAuthenticated && userRole === "admin" ? <Dashboard /> : <Navigate to="/courses" replace />}
        />
        <Route
          path="/admin/statistics"
          element={isAuthenticated && userRole === "admin" ? <StatisticsPage /> : <Navigate to="/courses" replace />}
        />
        <Route
          path="/admin/courses"
          element={isAuthenticated && userRole === "admin" ? <CourseManager /> : <Navigate to="/courses" replace />}
        />
        <Route
          path="/admin/chapters"
          element={isAuthenticated && userRole === "admin" ? <ChapterManager /> : <Navigate to="/courses" replace />}
        />
        <Route
          path="/admin/videos"
          element={isAuthenticated && userRole === "admin" ? <VideoManager /> : <Navigate to="/courses" replace />}
        />
        <Route
          path="/admin/exercises"
          element={isAuthenticated && userRole === "admin" ? <ExerciseManager /> : <Navigate to="/courses" replace />}
        />
        <Route
          path="/admin/flashcards"
          element={isAuthenticated && userRole === "admin" ? <FlashcardAdmin /> : <Navigate to="/courses" replace />}
        />
        <Route path="*" element={<Navigate to="/courses" replace />} />
      </Routes>

      {isAuthenticated && <ChatWidget />}
    </>
  );
};

const CheckoutWrapper = ({ onRequireLogin, onPaymentSuccess }) => {
  const { courseId } = useParams();
  return <CheckoutQR courseId={courseId} onRequireLogin={onRequireLogin} onPaymentSuccess={onPaymentSuccess} />;
};

const CourseDetailWrapper = () => {
  const { courseId } = useParams();
  return <CourseDetail courseId={courseId} />;
};

export default App;
