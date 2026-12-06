import type { Lang } from "./types";
const dict = {
  today: { en: "Today", kn: "ಇಂದು", hi: "आज" },
  newOffer: { en: "New job offer", kn: "ಹೊಸ ಕೆಲಸದ ಆಫರ್", hi: "नया काम" },
  accept: { en: "Accept", kn: "ಸ್ವೀಕರಿಸಿ", hi: "स्वीकार करें" },
  decline: { en: "Decline", kn: "ನಿರಾಕರಿಸಿ", hi: "मना करें" },
  youGet: { en: "You get (100%)", kn: "ನಿಮಗೆ ಸಿಗುವುದು (100%)", hi: "आपको मिलेगा (100%)" },
  whyMe: { en: "Why did I get this job?", kn: "ಈ ಕೆಲಸ ನನಗೇಕೆ?", hi: "यह काम मुझे क्यों मिला?" },
  activeJob: { en: "Active job", kn: "ಈಗಿನ ಕೆಲಸ", hi: "चालू काम" },
  startTravel: { en: "Start travelling", kn: "ಪ್ರಯಾಣ ಆರಂಭಿಸಿ", hi: "रवाना हों" },
  enterOtp: { en: "Enter customer OTP to start", kn: "ಆರಂಭಿಸಲು ಗ್ರಾಹಕರ OTP ನಮೂದಿಸಿ", hi: "शुरू करने के लिए OTP डालें" },
  start: { en: "Start work", kn: "ಕೆಲಸ ಆರಂಭಿಸಿ", hi: "काम शुरू करें" },
  complete: { en: "Mark complete", kn: "ಕೆಲಸ ಮುಗಿದಿದೆ", hi: "काम पूरा" },
  noJobs: { en: "No offers right now. You're in the rotation.", kn: "ಈಗ ಆಫರ್ ಇಲ್ಲ. ನೀವು ಸರದಿಯಲ್ಲಿದ್ದೀರಿ.", hi: "अभी कोई काम नहीं। आप कतार में हैं।" },
  earnings: { en: "Earnings", kn: "ಗಳಿಕೆ", hi: "कमाई" },
  vote: { en: "Vote", kn: "ಮತ", hi: "वोट" },
  welfare: { en: "Welfare", kn: "ಕಲ್ಯಾಣ", hi: "कल्याण" },
  home: { en: "Home", kn: "ಮುಖಪುಟ", hi: "होम" },
  thisWeek: { en: "This week", kn: "ಈ ವಾರ", hi: "इस हफ़्ते" },
  jobs: { en: "jobs", kn: "ಕೆಲಸಗಳು", hi: "काम" },
  covered: { en: "Accident cover active", kn: "ಅಪಘಾತ ವಿಮೆ ಸಕ್ರಿಯ", hi: "दुर्घटना बीमा चालू" },
} satisfies Record<string, Record<Lang, string>>;
export type Key = keyof typeof dict;
export const t = (lang: Lang, k: Key) => dict[k][lang] ?? dict[k].en;
