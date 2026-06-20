import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import CourseCard from "../components/CourseCard";
import ProfileSidebar from "../components/ProfileSidebar";
import ProfileTabs from "../components/ProfileTabs";
import { changeMyPassword, getMyProfile, getMyProfileCourses, updateMyProfile } from "../services/api";

const levels = ["Trung cấp", "Nâng cao", "Mọi cấp độ"];

const enrichCourses = (courses = []) =>
  courses.map((course, index) => ({
    ...course,
    _id: course.course_id,
    category: "Đã đăng ký",
    instructor: ["Trần Thu Hà", "Nguyễn An Khoa", "Đỗ Thái Mai", "Lê Văn Đức"][index % 4],
    level: levels[index % levels.length],
    rating: Number((4.7 + (index % 3) * 0.1).toFixed(1)),
    reviews: 620 + index * 130,
    students: 1900 + index * 300,
    durationWeeks: 6 + (index % 6),
    displayPrice: course.price,
    originalPrice: Math.round((course.price || 599000) * 1.25),
  }));

const ProfilePage = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: "", type: "error" });
  const [activeTab, setActiveTab] = useState("info");

  const [profile, setProfile] = useState(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [courses, setCourses] = useState([]);

  const showMessage = (text, type = "error") => setMessage({ text, type });

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const run = async () => {
      try {
        setLoading(true);
        const [profileData, courseData] = await Promise.all([getMyProfile(token), getMyProfileCourses(token)]);
        setProfile(profileData);
        setFirstName(profileData.first_name || "");
        setLastName(profileData.last_name || "");
        setAvatarUrl(profileData.avatar_url || "");
        setAvatarPreview(profileData.avatar_url || "");
        localStorage.setItem("profileAvatarUrl", profileData.avatar_url || "");
        window.dispatchEvent(new Event("profile-updated"));
        setCourses(courseData || []);
      } catch (error) {
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }
        showMessage(error.response?.data?.message || "Không thể tải trang profile");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [navigate, token]);

  const displayCourses = useMemo(() => enrichCourses(courses), [courses]);

  const handleAvatarUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = String(reader.result || "");
      setAvatarUrl(base64);
      setAvatarPreview(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateProfile = async () => {
    try {
      const response = await updateMyProfile(
        {
          first_name: firstName,
          last_name: lastName,
          avatar_url: avatarUrl,
        },
        token
      );

      setProfile(response.user);
      setAvatarPreview(response.user.avatar_url || "");
      localStorage.setItem("profileAvatarUrl", response.user.avatar_url || "");
      window.dispatchEvent(new Event("profile-updated"));
      showMessage(response.message || "Cập nhật thành công", "success");
    } catch (error) {
      showMessage(error.response?.data?.message || "Không thể cập nhật profile");
    }
  };

  const handleChangePassword = async () => {
    try {
      const response = await changeMyPassword({ oldPassword, newPassword }, token);
      showMessage(response.message || "Đổi mật khẩu thành công", "success");
      setOldPassword("");
      setNewPassword("");
    } catch (error) {
      showMessage(error.response?.data?.message || "Không thể đổi mật khẩu");
    }
  };

  if (loading) {
    return <main className="p-8 text-center text-slate-600">Đang tải profile...</main>;
  }

  return (
    <main className="min-h-[calc(100vh-64px)] bg-slate-100 p-4 sm:p-6">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 lg:flex-row">
        <ProfileSidebar
          profile={{
            ...profile,
            first_name: firstName,
            last_name: lastName,
            avatar_url: avatarPreview || avatarUrl || profile?.avatar_url,
          }}
        />

        <section className="w-full rounded-xl bg-white p-5 shadow lg:w-3/4 sm:p-6">
          <h1 className="text-2xl font-bold text-slate-900">Profile User</h1>

          {message.text && (
            <div
              className={`mt-3 rounded border px-3 py-2 text-sm ${
                message.type === "success"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {message.text}
            </div>
          )}

          <div className="mt-5">
            <ProfileTabs activeTab={activeTab} onChange={setActiveTab} />

            {activeTab === "info" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">First name</label>
                    <input
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                      placeholder="First name"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Last name</label>
                    <input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                      placeholder="Last name"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Avatar upload</label>
                  <div className="flex flex-wrap items-center gap-4">
                    <img
                      src={avatarPreview || "https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=300&q=80"}
                      alt="Avatar preview"
                      className="h-20 w-20 rounded-full border object-cover"
                    />
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="text-sm text-slate-600" />
                  </div>
                </div>

                <button
                  onClick={handleUpdateProfile}
                  className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Cập nhật
                </button>
              </div>
            )}

            {activeTab === "password" && (
              <div className="max-w-xl space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Mật khẩu cũ</label>
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Mật khẩu mới</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </div>

                <button
                  onClick={handleChangePassword}
                  className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Đổi mật khẩu
                </button>
              </div>
            )}

            {activeTab === "courses" && (
              <div>
                {displayCourses.length === 0 ? (
                  <p className="rounded border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                    Bạn chưa mua khóa học nào.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {displayCourses.map((course) => (
                      <CourseCard
                        key={course._id}
                        course={course}
                        onAction={() => navigate(`/course/${course._id}`)}
                        mode="my-course"
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

export default ProfilePage;
