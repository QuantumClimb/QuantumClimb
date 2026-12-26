import { Mic, ShieldCheck, Video } from "lucide-react";

/** The services Quantum Climb offers. Shared by the home page and the Services page. */
export const SERVICES = [
  {
    id: "ai-video",
    title: "AI VIDEO",
    description: "AI-powered video production, branded content, campaigns and visual experiences.",
    Icon: Video,
  },
  {
    id: "ai-dubbing",
    title: "AI DUBBING & LOCALIZATION",
    description: "Multilingual dubbing, voice localization and audio post-production for global content.",
    Icon: Mic,
  },
  {
    id: "web-dev",
    title: "SECURITY, CMS & APP DEV",
    description: "You built your site. Is it safe? Is it compliant? We secure it, add the database and sign-in providers, give you a CMS and develop your app.",
    Icon: ShieldCheck,
  },
] as const;

export type ServiceId = (typeof SERVICES)[number]["id"];
