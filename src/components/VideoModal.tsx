import { X, Download, Share2, Film } from "lucide-react";

interface Props {
  open: boolean;
  loading: boolean;
  videoUrl: string | null;
  error?: string;
  prompt: string;
  destination: string;
  onClose: () => void;
}

export function VideoModal({ open, loading, videoUrl, error, prompt, destination, onClose }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-2xl animate-fade-up overflow-hidden rounded-3xl bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-card/80 p-1.5 text-muted-foreground hover:bg-muted"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative aspect-video w-full bg-gradient-to-br from-primary via-teal-soft to-accent">
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-primary-foreground">
              <Film className="h-10 w-10 animate-pulse" />
              <p className="font-serif text-2xl">Composing your teaser…</p>
              <p className="text-sm opacity-80">This can take up to a minute</p>
            </div>
          )}
          {!loading && videoUrl && (
            <video src={videoUrl} controls autoPlay className="h-full w-full object-cover" />
          )}
          {!loading && !videoUrl && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-8 text-center text-primary-foreground">
              <Film className="h-10 w-10" />
              <p className="font-serif text-3xl">{destination}</p>
              <p className="max-w-sm text-sm opacity-90">{prompt}</p>
              {error && <p className="mt-2 rounded-full bg-card/20 px-3 py-1 text-xs">{error}</p>}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 p-5">
          <p className="text-sm text-muted-foreground">Trip teaser for {destination}</p>
          <div className="flex gap-2">
            {videoUrl && (
              <a
                href={videoUrl}
                download
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm hover:bg-muted"
              >
                <Download className="h-3.5 w-3.5" /> Download
              </a>
            )}
            <button
              onClick={() => {
                if (navigator.share && videoUrl) {
                  navigator.share({ title: `My ${destination} trip`, url: videoUrl }).catch(() => {});
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-sm text-primary-foreground hover:opacity-90"
            >
              <Share2 className="h-3.5 w-3.5" /> Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
