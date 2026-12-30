// The PlayyPals page: shorts from https://www.youtube.com/@playypals-u6b.
// Also read by the crawler endpoints in api/, so keep this file free of imports.
export const PLAYYPALS = {
  path: "/projects/playypals",
  title: "PlayyPals",
  description: "Short videos for children that answer everyday questions, from why we share to how rainbows form.",
  channelUrl: "https://www.youtube.com/@playypals-u6b",
} as const;

/** In the order the channel lists them. */
export const PLAYYPALS_SHORTS: { id: string; title: string }[] = [
  { id: "vqL_TBHwbko", title: "Why do we give presents at Christmas?" },
  { id: "_PzAbThhM6c", title: "Why doesn't it snow here at Christmas?" },
  { id: "-ZiwZ9EzDTg", title: "Why does Santa have reindeer?" },
  { id: "GhWH0BOixG8", title: "Why does Santa wear red?" },
  { id: "Juhs8XjNBIY", title: "Why do snowflakes have six sides?" },
  { id: "vYOyudUCK30", title: "Why do we decorate a Christmas tree?" },
  { id: "gbNW3wBFSI8", title: "Why do we celebrate Christmas?" },
  { id: "5Odur7ZWW38", title: "When should you say sorry?" },
  { id: "l7m6G8eXB1c", title: "Playy explains it in under a minute!" },
  { id: "5oh0TJYqcrw", title: "Why should I share?" },
  { id: "-THBJJNKtOs", title: "Don't talk to strangers!" },
  { id: "FyeiHJYUo84", title: "How is a rainbow formed?" },
  { id: "SIOIM0TPKUU", title: "What should I do if I get lost?" },
  { id: "g1Aky6v0WPQ", title: "What should I do when I upset a friend?" },
  { id: "7SdnvUjHGFY", title: "Where little smiles turn into big memories" },
  { id: "cErb86U5ELo", title: "Bloopers" },
];

/** YouTube's upright thumbnail for a short. */
export const shortThumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/oar2.jpg`;
