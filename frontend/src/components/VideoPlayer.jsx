const getYouTubeEmbedUrl = (url = "") => {
  const shortMatch = url.match(/youtu\.be\/([^?&]+)/);
  if (shortMatch?.[1]) return `https://www.youtube.com/embed/${shortMatch[1]}`;

  const normalMatch = url.match(/[?&]v=([^?&]+)/);
  if (normalMatch?.[1]) return `https://www.youtube.com/embed/${normalMatch[1]}`;

  if (url.includes("youtube.com/embed/")) return url;
  return null;
};

const VideoPlayer = ({ video, onEnded }) => {
  if (!video) {
    return <div className="rounded-xl bg-white p-8 text-center text-slate-500">Không tìm thấy video</div>;
  }

  const embedUrl = getYouTubeEmbedUrl(video.video_url);

  if (embedUrl) {
    return (
      <div className="space-y-3">
        <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
          <iframe
            src={embedUrl}
            title={video.title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        <button
          onClick={onEnded}
          className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Đánh dấu đã xem xong
        </button>
      </div>
    );
  }

  return (
    <video
      src={video.video_url}
      controls
      className="aspect-video w-full rounded-xl bg-black"
      onEnded={onEnded}
    />
  );
};

export default VideoPlayer;
