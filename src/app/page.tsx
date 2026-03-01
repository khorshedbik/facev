"use client";

import { useState, useRef, useCallback } from "react";

type ProcessingStatus = "idle" | "uploading" | "processing" | "done" | "error";

interface JobResult {
  jobId: string;
  downloadUrl: string;
  previewUrl?: string;
}

export default function Home() {
  const [video, setVideo] = useState<File | null>(null);
  const [faceImage, setFaceImage] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [status, setStatus] = useState<ProcessingStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");
  const [result, setResult] = useState<JobResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [videoDragOver, setVideoDragOver] = useState(false);
  const [imageDragOver, setImageDragOver] = useState(false);

  const videoInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleVideoSelect = useCallback((file: File) => {
    if (!file.type.startsWith("video/")) {
      setError("يرجى رفع ملف فيديو صالح (MP4, MOV, AVI)");
      return;
    }
    if (file.size > 500 * 1024 * 1024) {
      setError("حجم الفيديو يجب أن يكون أقل من 500 ميجابايت");
      return;
    }
    setVideo(file);
    setVideoPreview(URL.createObjectURL(file));
    setError(null);
    setResult(null);
  }, []);

  const handleImageSelect = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("يرجى رفع صورة صالحة (JPG, PNG, WEBP)");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("حجم الصورة يجب أن يكون أقل من 10 ميجابايت");
      return;
    }
    setFaceImage(file);
    setImagePreview(URL.createObjectURL(file));
    setError(null);
    setResult(null);
  }, []);

  const handleVideoDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setVideoDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleVideoSelect(file);
    },
    [handleVideoSelect]
  );

  const handleImageDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setImageDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleImageSelect(file);
    },
    [handleImageSelect]
  );

  const simulateProgress = useCallback(() => {
    const steps = [
      { pct: 10, msg: "جاري رفع الملفات..." },
      { pct: 25, msg: "تحليل الوجوه في الفيديو..." },
      { pct: 45, msg: "استخراج ملامح الوجه المستهدف..." },
      { pct: 65, msg: "تطبيق تقنية استبدال الوجه..." },
      { pct: 80, msg: "معالجة الإطارات وتحسين الجودة..." },
      { pct: 92, msg: "دمج الصوت الأصلي..." },
      { pct: 98, msg: "تجهيز الفيديو النهائي..." },
    ];

    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) {
        setProgress(steps[i].pct);
        setProgressMessage(steps[i].msg);
        i++;
      } else {
        clearInterval(interval);
      }
    }, 1200);

    return interval;
  }, []);

  const handleProcess = async () => {
    if (!video || !faceImage) return;

    setStatus("uploading");
    setProgress(0);
    setError(null);
    setResult(null);

    const progressInterval = simulateProgress();

    try {
      const formData = new FormData();
      formData.append("video", video);
      formData.append("faceImage", faceImage);

      const response = await fetch("/api/faceswap", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "حدث خطأ أثناء المعالجة");
      }

      const data = await response.json();
      setProgress(100);
      setProgressMessage("تم الانتهاء بنجاح! 🎉");
      setStatus("done");
      setResult(data);
    } catch (err) {
      clearInterval(progressInterval);
      setStatus("error");
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    }
  };

  const handleReset = () => {
    setVideo(null);
    setFaceImage(null);
    setVideoPreview(null);
    setImagePreview(null);
    setStatus("idle");
    setProgress(0);
    setProgressMessage("");
    setResult(null);
    setError(null);
  };

  const isProcessing = status === "uploading" || status === "processing";
  const canProcess = video && faceImage && !isProcessing;

  return (
    <main className="min-h-screen" style={{ background: "var(--bg-dark)" }}>
      {/* Header */}
      <header
        style={{
          background: "linear-gradient(180deg, rgba(108,99,255,0.15) 0%, transparent 100%)",
          borderBottom: "1px solid var(--border)",
        }}
        className="px-6 py-5"
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
              style={{ background: "linear-gradient(135deg, #6c63ff, #ff6584)" }}
            >
              🎭
            </div>
            <div>
              <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
                FaceSwap Studio
              </h1>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                استبدال الوجوه بتقنية الذكاء الاصطناعي
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="badge badge-success">
              <span className="w-2 h-2 rounded-full bg-green-400 inline-block"></span>
              متاح الآن
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Hero */}
        <div className="text-center mb-12">
          <h2
            className="text-4xl font-bold mb-4"
            style={{
              background: "linear-gradient(135deg, #6c63ff, #ff6584)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            استبدل الوجوه في ثوانٍ
          </h2>
          <p className="text-lg max-w-2xl mx-auto" style={{ color: "var(--text-secondary)" }}>
            ارفع الفيديو وصورة الوجه المراد استبداله، وسنحافظ على الصوت الأصلي وتعابير الوجه تلقائياً
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { icon: "🎵", title: "الصوت الأصلي", desc: "يُحفظ الصوت كما هو" },
            { icon: "😊", title: "تعابير الوجه", desc: "تُنقل بدقة عالية" },
            { icon: "⚡", title: "معالجة سريعة", desc: "نتائج في دقائق" },
          ].map((f) => (
            <div key={f.title} className="card text-center">
              <div className="text-3xl mb-2">{f.icon}</div>
              <div className="font-semibold text-sm mb-1" style={{ color: "var(--text-primary)" }}>
                {f.title}
              </div>
              <div className="text-xs" style={{ color: "var(--text-secondary)" }}>
                {f.desc}
              </div>
            </div>
          ))}
        </div>

        {/* Upload Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Video Upload */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">🎬</span>
              <h3 className="font-bold" style={{ color: "var(--text-primary)" }}>
                الفيديو المصدر
              </h3>
              <span className="text-xs mr-auto" style={{ color: "var(--text-secondary)" }}>
                حتى 500 ميجابايت
              </span>
            </div>

            {videoPreview ? (
              <div className="relative rounded-xl overflow-hidden" style={{ background: "#000" }}>
                <video
                  src={videoPreview}
                  controls
                  className="w-full rounded-xl"
                  style={{ maxHeight: "220px" }}
                />
                <button
                  onClick={() => {
                    setVideo(null);
                    setVideoPreview(null);
                  }}
                  className="absolute top-2 left-2 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                  style={{ background: "rgba(0,0,0,0.7)", color: "white" }}
                >
                  ✕
                </button>
                <div className="mt-3 flex items-center gap-2">
                  <span className="badge badge-success">✓ تم الرفع</span>
                  <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    {video?.name}
                  </span>
                </div>
              </div>
            ) : (
              <div
                className={`upload-zone p-8 text-center ${videoDragOver ? "drag-over" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setVideoDragOver(true); }}
                onDragLeave={() => setVideoDragOver(false)}
                onDrop={handleVideoDrop}
                onClick={() => videoInputRef.current?.click()}
              >
                <div className="text-5xl mb-3">📹</div>
                <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
                  اسحب الفيديو هنا أو انقر للاختيار
                </p>
                <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                  MP4, MOV, AVI, MKV
                </p>
              </div>
            )}

            <input
              ref={videoInputRef}
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleVideoSelect(file);
              }}
            />
          </div>

          {/* Face Image Upload */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl">🖼️</span>
              <h3 className="font-bold" style={{ color: "var(--text-primary)" }}>
                صورة الوجه الجديد
              </h3>
              <span className="text-xs mr-auto" style={{ color: "var(--text-secondary)" }}>
                حتى 10 ميجابايت
              </span>
            </div>

            {imagePreview ? (
              <div className="relative">
                <div className="rounded-xl overflow-hidden" style={{ maxHeight: "220px" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imagePreview}
                    alt="صورة الوجه"
                    className="w-full object-cover rounded-xl"
                    style={{ maxHeight: "220px" }}
                  />
                </div>
                <button
                  onClick={() => {
                    setFaceImage(null);
                    setImagePreview(null);
                  }}
                  className="absolute top-2 left-2 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                  style={{ background: "rgba(0,0,0,0.7)", color: "white" }}
                >
                  ✕
                </button>
                <div className="mt-3 flex items-center gap-2">
                  <span className="badge badge-success">✓ تم الرفع</span>
                  <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                    {faceImage?.name}
                  </span>
                </div>
              </div>
            ) : (
              <div
                className={`upload-zone p-8 text-center ${imageDragOver ? "drag-over" : ""}`}
                onDragOver={(e) => { e.preventDefault(); setImageDragOver(true); }}
                onDragLeave={() => setImageDragOver(false)}
                onDrop={handleImageDrop}
                onClick={() => imageInputRef.current?.click()}
              >
                <div className="text-5xl mb-3">🤳</div>
                <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
                  اسحب الصورة هنا أو انقر للاختيار
                </p>
                <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                  JPG, PNG, WEBP — صورة واضحة للوجه
                </p>
              </div>
            )}

            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImageSelect(file);
              }}
            />
          </div>
        </div>

        {/* Tips */}
        {!video && !faceImage && (
          <div
            className="rounded-xl p-4 mb-8 flex gap-3"
            style={{ background: "rgba(108,99,255,0.08)", border: "1px solid rgba(108,99,255,0.2)" }}
          >
            <span className="text-xl">💡</span>
            <div>
              <p className="font-semibold text-sm mb-1" style={{ color: "var(--primary)" }}>
                نصائح للحصول على أفضل نتيجة
              </p>
              <ul className="text-sm space-y-1" style={{ color: "var(--text-secondary)" }}>
                <li>• استخدم صورة واضحة للوجه بإضاءة جيدة</li>
                <li>• تأكد أن الوجه في الصورة مواجه للكاميرا مباشرة</li>
                <li>• الفيديو يجب أن يحتوي على وجه واحد واضح</li>
                <li>• جودة الفيديو الأعلى تعطي نتائج أفضل</li>
              </ul>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            className="rounded-xl p-4 mb-6 flex items-center gap-3"
            style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.3)" }}
          >
            <span className="text-xl">⚠️</span>
            <p style={{ color: "var(--error)" }}>{error}</p>
          </div>
        )}

        {/* Processing Progress */}
        {isProcessing && (
          <div className="card mb-6 glow-effect">
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-8 h-8 rounded-full border-2 border-t-transparent spinner"
                style={{ borderColor: "var(--primary)", borderTopColor: "transparent" }}
              />
              <div>
                <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
                  جاري المعالجة...
                </p>
                <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                  {progressMessage}
                </p>
              </div>
              <span className="mr-auto font-bold text-lg" style={{ color: "var(--primary)" }}>
                {progress}%
              </span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-xs mt-3 text-center" style={{ color: "var(--text-secondary)" }}>
              قد تستغرق العملية بضع دقائق حسب طول الفيديو
            </p>
          </div>
        )}

        {/* Result */}
        {status === "done" && result && (
          <div
            className="card mb-6"
            style={{ border: "1px solid rgba(74,222,128,0.3)", background: "rgba(74,222,128,0.05)" }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🎉</span>
              <div>
                <p className="font-bold text-lg" style={{ color: "var(--success)" }}>
                  تم الانتهاء بنجاح!
                </p>
                <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                  فيديوك جاهز للتحميل
                </p>
              </div>
            </div>

            {result.previewUrl && (
              <video
                src={result.previewUrl}
                controls
                className="w-full rounded-xl mb-4"
                style={{ maxHeight: "300px", background: "#000" }}
              />
            )}

            <div className="flex gap-3 flex-wrap">
              <a
                href={result.downloadUrl}
                download
                className="btn-primary"
                style={{ textDecoration: "none" }}
              >
                ⬇️ تحميل الفيديو
              </a>
              <button
                onClick={handleReset}
                className="btn-primary"
                style={{
                  background: "transparent",
                  border: "1px solid var(--border)",
                  color: "var(--text-secondary)",
                }}
              >
                🔄 معالجة فيديو جديد
              </button>
            </div>
          </div>
        )}

        {/* Action Button */}
        {status !== "done" && (
          <div className="text-center">
            <button
              className="btn-primary text-lg px-12 py-4"
              disabled={!canProcess}
              onClick={handleProcess}
            >
              {isProcessing ? (
                <>
                  <div
                    className="w-5 h-5 rounded-full border-2 border-t-transparent spinner"
                    style={{ borderColor: "white", borderTopColor: "transparent" }}
                  />
                  جاري المعالجة...
                </>
              ) : (
                <>🚀 ابدأ استبدال الوجه</>
              )}
            </button>
            {!video && !faceImage && (
              <p className="mt-3 text-sm" style={{ color: "var(--text-secondary)" }}>
                ارفع الفيديو والصورة أولاً للبدء
              </p>
            )}
            {video && !faceImage && (
              <p className="mt-3 text-sm" style={{ color: "var(--warning)" }}>
                ارفع صورة الوجه الجديد للمتابعة
              </p>
            )}
            {!video && faceImage && (
              <p className="mt-3 text-sm" style={{ color: "var(--warning)" }}>
                ارفع الفيديو المصدر للمتابعة
              </p>
            )}
          </div>
        )}

        {/* How it works */}
        <div className="mt-16">
          <h3
            className="text-2xl font-bold text-center mb-8"
            style={{ color: "var(--text-primary)" }}
          >
            كيف يعمل؟
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { step: "1", icon: "📹", title: "ارفع الفيديو", desc: "اختر الفيديو الذي تريد تغيير الوجه فيه" },
              { step: "2", icon: "🤳", title: "ارفع الصورة", desc: "أضف صورة واضحة للوجه الجديد" },
              { step: "3", icon: "🤖", title: "المعالجة الذكية", desc: "يحلل الذكاء الاصطناعي ويستبدل الوجه" },
              { step: "4", icon: "⬇️", title: "حمّل النتيجة", desc: "احصل على فيديوك مع الصوت الأصلي" },
            ].map((item) => (
              <div key={item.step} className="card text-center relative">
                <div
                  className="absolute -top-3 -right-3 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ background: "linear-gradient(135deg, #6c63ff, #ff6584)" }}
                >
                  {item.step}
                </div>
                <div className="text-3xl mb-3">{item.icon}</div>
                <p className="font-semibold mb-1 text-sm" style={{ color: "var(--text-primary)" }}>
                  {item.title}
                </p>
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer
        className="mt-16 py-8 text-center"
        style={{ borderTop: "1px solid var(--border)", color: "var(--text-secondary)" }}
      >
        <p className="text-sm">
          FaceSwap Studio — مدعوم بتقنية الذكاء الاصطناعي المتقدمة
        </p>
        <p className="text-xs mt-1" style={{ color: "rgba(144,144,176,0.5)" }}>
          يُرجى استخدام هذه الأداة بمسؤولية واحترام خصوصية الآخرين
        </p>
      </footer>
    </main>
  );
}
