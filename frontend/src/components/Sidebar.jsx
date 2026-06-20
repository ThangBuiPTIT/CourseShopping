const Sidebar = ({ chapters = [], activeVideoId, onSelectVideo }) => {
  return (
    <aside className="h-[calc(100vh-64px)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="mb-3 text-base font-semibold text-slate-900">Nội dung khóa học</h2>

      <div className="space-y-3">
        {chapters.map((chapter, chapterIndex) => (
          <section key={chapter._id} className="rounded-lg border border-slate-200">
            <div className="border-b border-slate-100 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800">
              Chương {chapterIndex + 1}: {chapter.title}
            </div>

            <div className="divide-y divide-slate-100">
              {(chapter.videos || []).map((video, videoIndex) => {
                const isActive = String(video._id) === String(activeVideoId);

                return (
                  <button
                    key={video._id}
                    onClick={() => onSelectVideo(video._id)}
                    className={`w-full px-3 py-2 text-left text-sm transition ${
                      isActive ? "bg-green-100 text-green-900" : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <p className="font-medium">
                      Bài {videoIndex + 1}: {video.title}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
