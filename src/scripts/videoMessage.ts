/**
 * Optional video message for the contact form.
 * Records up to MAX_SECONDS with MediaRecorder at a low bitrate (~4 MB max) and uploads the clip
 * to Cloudinary with an unsigned upload preset; the returned link is sent in the email.
 */
const MAX_SECONDS = 30;
const CLOUD = import.meta.env.PUBLIC_CLOUDINARY_CLOUD_NAME;
const PRESET = import.meta.env.PUBLIC_CLOUDINARY_UPLOAD_PRESET;

function pickMime() {
   const types = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"];
   return types.find((t) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)) ?? "";
}

export function initVideoMessage(root: HTMLElement | null) {
   if (!root) return null;
   const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
   const panel = $("[data-video-panel]");
   const preview = $<HTMLVideoElement>("[data-video-preview]");
   const timer = $("[data-video-timer]");
   const note = $("[data-video-note]");
   const recordBtn = $<HTMLButtonElement>("[data-video-record]");
   const stopBtn = $<HTMLButtonElement>("[data-video-stop]");
   const retakeBtn = $<HTMLButtonElement>("[data-video-retake]");
   const discardBtn = $<HTMLButtonElement>("[data-video-discard]");
   const defaultNote = note.textContent;

   let stream: MediaStream | null = null;
   let recorder: MediaRecorder | null = null;
   let clip: Blob | null = null;
   let clipUrl = "";
   let tick = 0;

   const fmt = (s: number) => `0:${String(Math.max(0, s)).padStart(2, "0")}`;
   const show = (el: HTMLElement, on: boolean) => (el.hidden = !on);

   function stopStream() {
      stream?.getTracks().forEach((t) => t.stop());
      stream = null;
   }

   function clearClip() {
      if (clipUrl) URL.revokeObjectURL(clipUrl);
      clip = null;
      clipUrl = "";
      preview.removeAttribute("src");
      preview.srcObject = null;
      preview.controls = false;
      preview.muted = true;
   }

   function idleUi() {
      show(recordBtn, true);
      show(stopBtn, false);
      show(retakeBtn, false);
      timer.textContent = fmt(MAX_SECONDS);
      root!.classList.remove("is-recording");
   }

   async function start() {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
         note.textContent = "Your browser can't record video here. You can still write a message.";
         return;
      }
      clearClip();
      try {
         stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
            audio: true,
         });
      } catch {
         note.textContent = "Couldn't access the camera. Check the browser permissions and try again.";
         return;
      }
      note.textContent = defaultNote;
      preview.srcObject = stream;
      preview.muted = true;
      await preview.play().catch(() => {});

      const mimeType = pickMime();
      const chunks: Blob[] = [];
      recorder = new MediaRecorder(stream, {
         ...(mimeType && { mimeType }),
         videoBitsPerSecond: 900_000,
         audioBitsPerSecond: 64_000,
      });
      recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      recorder.onstop = () => {
         clearInterval(tick);
         stopStream();
         clip = new Blob(chunks, { type: recorder?.mimeType || "video/webm" });
         clipUrl = URL.createObjectURL(clip);
         preview.srcObject = null;
         preview.src = clipUrl;
         preview.muted = false;
         preview.controls = true;
         root!.classList.remove("is-recording");
         show(stopBtn, false);
         show(retakeBtn, true);
         note.textContent = "Recorded. Watch it back, retake it, or press Send.";
      };
      recorder.start(1000);
      root!.classList.add("is-recording");
      show(recordBtn, false);
      show(stopBtn, true);
      let left = MAX_SECONDS;
      timer.textContent = fmt(left);
      tick = window.setInterval(() => {
         left -= 1;
         timer.textContent = fmt(left);
         if (left <= 0) stop();
      }, 1000);
   }

   function stop() {
      if (recorder?.state === "recording") recorder.stop();
   }

   function reset() {
      stop();
      stopStream();
      clearClip();
      idleUi();
      note.textContent = defaultNote;
      panel.hidden = true;
   }

   $("[data-video-open]").addEventListener("click", () => {
      panel.hidden = !panel.hidden;
      if (panel.hidden) reset();
   });
   recordBtn.addEventListener("click", start);
   stopBtn.addEventListener("click", stop);
   retakeBtn.addEventListener("click", () => {
      clearClip();
      idleUi();
      start();
   });
   discardBtn.addEventListener("click", reset);

   return {
      hasClip: () => Boolean(clip),
      reset,
      async upload(): Promise<string> {
         if (!clip) throw new Error("No clip");
         if (!CLOUD || !PRESET) throw new Error("Cloudinary is not configured");
         const body = new FormData();
         body.append("file", clip, `message.${clip.type.includes("mp4") ? "mp4" : "webm"}`);
         body.append("upload_preset", PRESET);
         const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/video/upload`, { method: "POST", body });
         if (!res.ok) throw new Error(`Upload failed (${res.status})`);
         const json = await res.json();
         return json.secure_url as string;
      },
   };
}
