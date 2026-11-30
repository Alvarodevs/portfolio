/// <reference types="astro/client" />
interface ImportMetaEnv {
   readonly REACT_APP_SERVICE_ID?: string;
   readonly REACT_APP_TEMPLATE_ID?: string;
   readonly REACT_APP_PUBLIC_KEY?: string;
   readonly PUBLIC_EMAILJS_SERVICE_ID?: string;
   readonly PUBLIC_EMAILJS_TEMPLATE_ID?: string;
   readonly PUBLIC_EMAILJS_PUBLIC_KEY?: string;
   readonly PUBLIC_CLOUDINARY_CLOUD_NAME?: string;
   readonly PUBLIC_CLOUDINARY_UPLOAD_PRESET?: string;
}
interface ImportMeta {
   readonly env: ImportMetaEnv;
}
