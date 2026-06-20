const defaultAvatar =
  "https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=300&q=80";

const ProfileSidebar = ({ profile }) => {
  const fullName = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ").trim();

  return (
    <aside className="w-full rounded-xl bg-gray-100 p-5 lg:w-1/4">
      <div className="flex flex-col items-center text-center">
        <img
          src={profile?.avatar_url || defaultAvatar}
          alt={profile?.username || "avatar"}
          className="h-28 w-28 rounded-full border-4 border-white object-cover shadow"
        />
        <h2 className="mt-4 text-lg font-bold text-slate-900">{fullName || profile?.username || "User"}</h2>
        <p className="text-sm text-slate-600">@{profile?.username || "username"}</p>
        <p className="mt-1 text-sm text-slate-500">{profile?.email || ""}</p>
      </div>
    </aside>
  );
};

export default ProfileSidebar;
