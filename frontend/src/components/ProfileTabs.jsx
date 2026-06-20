const tabs = [
  { key: "info", label: "Thông tin cá nhân" },
  { key: "password", label: "Đổi mật khẩu" },
  { key: "courses", label: "Khóa học của tôi" },
];

const ProfileTabs = ({ activeTab, onChange }) => {
  return (
    <div className="mb-5 border-b border-slate-200">
      <div className="flex flex-wrap gap-4">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => onChange(tab.key)}
              className={`-mb-px border-b-2 px-1 pb-3 text-sm font-semibold transition ${
                isActive ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ProfileTabs;
