import type { LanguageCode } from "@/store/useAppStore";

export const TRANSLATIONS: Record<
  LanguageCode,
  {
    // Navbar
    navFeatures: string;
    navReadingModes: string;
    navCatchUpLink: string;
    navLanguages: string;
    signInGetStarted: string;
    // Hero
    heroBadge: string;
    heroTitlePrefix: string;
    heroTitleAccent: string;
    heroSubtitle: string;
    heroCtaPrimary: string;
    heroCtaSecondary: string;
    heroFootnote: string;
    // Landing Sections
    howItWorksEyebrow: string;
    howItWorksTitle: string;
    readingModesEyebrow: string;
    readingModesTitle: string;
    readingModesSubtitle: string;
    aiEyebrow: string;
    aiTitle: string;
    aiSubtitle: string;
    catchUpEyebrow: string;
    catchUpTitle: string;
    catchUpSubtitle: string;
    exampleDashboard: string;
    habitTitle: string;
    habitSubtitle: string;
    closingTitle: string;
    closingSubtitle: string;
    // App Shell & Feed
    feedTitle: string;
    feedSubtitle: string;
    dailyStreak: string;
    keepGoing: string;
    readStory: string;
    briefLabel: string;
    loadingStories: string;
    noStories: string;
    noStoriesSub: string;
    errorStories: string;
    // Saved
    savedTitle: string;
    savedSubtitle: string;
    // App Nav
    navFeed: string;
    navSearch: string;
    navSaved: string;
    navCatchUp: string;
    navTimelines: string;
    navQuizzes: string;
    navAnalytics: string;
    navSettings: string;
    logout: string;
    // Quizzes
    quizTitle: string;
    quizSubtitle: string;
    quizGenerate: string;
    quizSubmit: string;
    quizRetake: string;
    // Settings
    settingsTitle: string;
    settingsSubtitle: string;
    savePreferences: string;
    preferencesSaved: string;
  }
> = {
  en: {
    navFeatures: "Features",
    navReadingModes: "Reading modes",
    navCatchUpLink: "Catch-up",
    navLanguages: "Languages",
    signInGetStarted: "Sign In / Get Started",
    heroBadge: "New: catch up on missed days",
    heroTitlePrefix: "Every story. Clearly explained.",
    heroTitleAccent: "In your pocket.",
    heroSubtitle:
      "NewsSphere AI turns daily headlines into 1-minute briefs, deep context, and interactive quizzes — built for students, professionals, exam aspirants, and curious readers.",
    heroCtaPrimary: "Start reading free",
    heroCtaSecondary: "See how it works",
    heroFootnote: "English, Hindi & Marathi · Audio narration · Zero-noise reading",
    howItWorksEyebrow: "How it works",
    howItWorksTitle: "From headline to lasting understanding in 3 steps",
    readingModesEyebrow: "Reading Modes",
    readingModesTitle: "Read at the depth your day allows",
    readingModesSubtitle:
      "Switch seamlessly between a 1-minute brief, a 5–8 minute explainer, and the original publisher's reporting.",
    aiEyebrow: "Context-Aware AI",
    aiTitle: "Ask anything about the story you're reading",
    aiSubtitle:
      "Our assistant knows which article is open, retrieves related coverage, separates fact from interpretation, and cites every source.",
    catchUpEyebrow: "Catch-Up & Context",
    catchUpTitle: "Never lose the thread of a developing story",
    catchUpSubtitle:
      "Whether you missed three days or want to trace how a policy evolved over months, NewsSphere AI keeps you oriented.",
    exampleDashboard: "Example dashboard",
    habitTitle: "Build a daily reading habit that sticks",
    habitSubtitle:
      "Sample metrics showing how NewsSphere AI tracks your streak, reading pace, and quiz retention.",
    closingTitle: "Ready to read with clarity?",
    closingSubtitle:
      "Start with 1-minute summaries, ask AI when you want depth, and remember what matters.",
    feedTitle: "Today's Feed",
    feedSubtitle: "Top headlines and personalized picks, explained clearly.",
    dailyStreak: "Daily Streak",
    keepGoing: "Keep going",
    readStory: "Read story",
    briefLabel: "1 min brief",
    loadingStories: "Loading latest stories...",
    noStories: "No stories in this category yet.",
    noStoriesSub: "Try selecting another category or check your news source settings.",
    errorStories: "Could not load stories right now. Please check your connection or API settings.",
    savedTitle: "Saved & Collections",
    savedSubtitle: "Organize stories into UPSC, Finance, and Weekend Reading.",
    navFeed: "Home Feed",
    navSearch: "Search",
    navSaved: "Saved",
    navCatchUp: "Catch-up",
    navTimelines: "Timelines",
    navQuizzes: "Quizzes",
    navAnalytics: "Analytics",
    navSettings: "Settings",
    logout: "Log out",
    quizTitle: "Daily Recall Quiz",
    quizSubtitle: "Generated from real news content, with instant explanations.",
    quizGenerate: "Generate Quiz",
    quizSubmit: "Submit Quiz",
    quizRetake: "Retake Quiz",
    settingsTitle: "Settings & Personalization",
    settingsSubtitle: "Customize your interests, daily reading goal, reminders, and AI provider.",
    savePreferences: "Save preferences",
    preferencesSaved: "Preferences saved",
  },
  hi: {
    navFeatures: "विशेषताएँ",
    navReadingModes: "पठन मोड",
    navCatchUpLink: "कैच-अप",
    navLanguages: "भाषाएँ",
    signInGetStarted: "साइन इन / शुरू करें",
    heroBadge: "नया: छूटे हुए दिनों की खबरें पढ़ें",
    heroTitlePrefix: "हर खबर। सरल शब्दों में।",
    heroTitleAccent: "आपकी जेब में।",
    heroSubtitle:
      "NewsSphere AI दैनिक समाचारों को 1-मिनट के सारांश, गहन संदर्भ और इंटरैक्टिव क्विज़ में बदलता है — छात्रों, पेशेवरों और परीक्षा की तैयारी करने वालों के लिए।",
    heroCtaPrimary: "मुफ़्त पढ़ना शुरू करें",
    heroCtaSecondary: "जानें यह कैसे काम करता है",
    heroFootnote: "अंग्रेज़ी, हिन्दी और मराठी · ऑडियो वर्णन · शांत पठन अनुभव",
    howItWorksEyebrow: "यह कैसे काम करता है",
    howItWorksTitle: "सुर्खी से स्थायी समझ तक, 3 आसान चरणों में",
    readingModesEyebrow: "पठन मोड",
    readingModesTitle: "अपने समय के अनुसार गहराई से पढ़ें",
    readingModesSubtitle:
      "1-मिनट के सारांश, 5–8 मिनट के विस्तृत विश्लेषण और मूल प्रकाशक की रिपोर्ट के बीच आसानी से स्विच करें।",
    aiEyebrow: "संदर्भ-आधारित AI",
    aiTitle: "जो खबर आप पढ़ रहे हैं, उसके बारे में कुछ भी पूछें",
    aiSubtitle:
      "हमारा सहायक जानता है कि कौन सा लेख खुला है, संबंधित खबरें लाता है और हर स्रोत का हवाला देता है।",
    catchUpEyebrow: "कैच-अप और संदर्भ",
    catchUpTitle: "किसी भी बड़ी खबर की कड़ी कभी न खोएं",
    catchUpSubtitle:
      "चाहे आप तीन दिन दूर रहे हों या किसी नीति के बदलाव को समझना चाहते हों, NewsSphere AI आपको अपडेट रखता है।",
    exampleDashboard: "उदाहरण डैशबोर्ड",
    habitTitle: "रोज़ पढ़ने की ऐसी आदत बनाएं जो बनी रहे",
    habitSubtitle:
      "देखें कि NewsSphere AI आपकी स्ट्रीक, पढ़ने की गति और क्विज़ स्कोर को कैसे ट्रैक करता है।",
    closingTitle: "स्पष्टता के साथ पढ़ने के लिए तैयार हैं?",
    closingSubtitle:
      "1-मिनट के सारांश से शुरू करें, गहराई के लिए AI से पूछें और ज़रूरी बातें याद रखें।",
    feedTitle: "आज की मुख्य खबरें",
    feedSubtitle: "प्रमुख समाचार और आपके लिए चुनी गई कहानियाँ, सरल भाषा में।",
    dailyStreak: "दैनिक स्ट्रीक",
    keepGoing: "जारी रखें",
    readStory: "कहानी पढ़ें",
    briefLabel: "1 मिनट सारांश",
    loadingStories: "ताज़ा खबरें लोड हो रही हैं...",
    noStories: "इस श्रेणी में अभी कोई खबर नहीं है।",
    noStoriesSub: "कृपया दूसरी श्रेणी चुनें या अपनी सेटिंग्स जांचें।",
    errorStories: "अभी खबरें लोड नहीं हो सकीं। कृपया अपना कनेक्शन या API सेटिंग्स जांचें।",
    savedTitle: "सहेजे गए संग्रह",
    savedSubtitle: "UPSC, वित्त और सप्ताहांत पठन के लिए लेख सहेजें।",
    navFeed: "होम फ़ीड",
    navSearch: "खोजें",
    navSaved: "सहेजे गए",
    navCatchUp: "कैच-अप",
    navTimelines: "टाइमलाइन",
    navQuizzes: "क्विज़",
    navAnalytics: "विश्लेषण",
    navSettings: "सेटिंग्स",
    logout: "लॉग आउट",
    quizTitle: "दैनिक अभ्यास क्विज़",
    quizSubtitle: "वास्तविक समाचारों से तैयार प्रश्न और तुरंत स्पष्टीकरण।",
    quizGenerate: "क्विज़ बनाएं",
    quizSubmit: "क्विज़ जमा करें",
    quizRetake: "फिर से प्रयास करें",
    settingsTitle: "सेटिंग्स और वैयक्तिकरण",
    settingsSubtitle: "अपनी रुचियाँ, दैनिक लक्ष्य, रिमाइंडर और AI प्रदाता चुनें।",
    savePreferences: "प्राथमिकताएं सहेजें",
    preferencesSaved: "प्राथमिकताएं सहेजी गईं",
  },
  mr: {
    navFeatures: "वैशिष्ट्ये",
    navReadingModes: "वाचन मोड",
    navCatchUpLink: "कॅच-अप",
    navLanguages: "भाषा",
    signInGetStarted: "साइन इन / सुरू करा",
    heroBadge: "नवीन: चुकलेल्या दिवसांच्या बातम्या वाचा",
    heroTitlePrefix: "प्रत्येक बातमी. सोप्या शब्दांत.",
    heroTitleAccent: "तुमच्या खिशात.",
    heroSubtitle:
      "NewsSphere AI दैनंदिन बातम्यांचे 1-मिनिटांच्या सारांशात, सखोल संदर्भात आणि क्विझमध्ये रूपांतर करते — विद्यार्थी, व्यावसायिक आणि स्पर्धा परीक्षा देणाऱ्यांसाठी.",
    heroCtaPrimary: "मोफत वाचन सुरू करा",
    heroCtaSecondary: "हे कसे कार्य करते ते पहा",
    heroFootnote: "इंग्रजी, हिंदी आणि मराठी · ऑडिओ कथन · शांत वाचन अनुभव",
    howItWorksEyebrow: "हे कसे कार्य करते",
    howItWorksTitle: "मथळ्यापासून सखोल समजापर्यंत ३ सोप्या पायऱ्यांमध्ये",
    readingModesEyebrow: "वाचन मोड",
    readingModesTitle: "तुमच्या वेळेनुसार सखोल वाचा",
    readingModesSubtitle:
      "1-मिनिटाचा सारांश, 5–8 मिनिटांचे सविस्तर विश्लेषण आणि मूळ प्रकाशकाच्या बातमीमध्ये सहज स्विच करा.",
    aiEyebrow: "संदर्भ-जागरूक AI",
    aiTitle: "तुम्ही वाचत असलेल्या बातमीबद्दल काहीही विचारा",
    aiSubtitle:
      "आमचा सहाय्यक कोणता लेख उघडा आहे हे जाणतो, संबंधित बातम्या शोधतो आणि प्रत्येक स्रोताचा संदर्भ देतो.",
    catchUpEyebrow: "कॅच-अप आणि संदर्भ",
    catchUpTitle: "महत्त्वाच्या बातमीचा धागा कधीही गमावू नका",
    catchUpSubtitle:
      "तुम्ही काही दिवस दूर असाल किंवा एखाद्या धोरणाचा प्रवास पहायचा असेल, NewsSphere AI तुम्हाला अद्ययावत ठेवते.",
    exampleDashboard: "उदाहरण डॅशबोर्ड",
    habitTitle: "दररोज वाचण्याची टिकणारी सवय लावा",
    habitSubtitle:
      "NewsSphere AI तुमची स्ट्रीक, वाचन वेग आणि क्विझ अचूकता कशी ट्रॅक करते ते पहा.",
    closingTitle: "स्पष्टतेने वाचण्यास तयार आहात?",
    closingSubtitle:
      "1-मिनिटाच्या सारांशाने सुरुवात करा, सखोल माहितीसाठी AI ला विचारा आणि महत्त्वाचे लक्षात ठेवा.",
    feedTitle: "आजच्या बातम्या",
    feedSubtitle: "प्रमुख मथळे आणि तुमच्यासाठी निवडलेल्या बातम्या, सोप्या भाषेत.",
    dailyStreak: "दैनिक स्ट्रीक",
    keepGoing: "सुरू ठेवा",
    readStory: "बातमी वाचा",
    briefLabel: "1 मिनिट सारांश",
    loadingStories: "ताज्या बातम्या लोड होत आहेत...",
    noStories: "या श्रेणीत अद्याप कोणत्याही बातम्या नाहीत.",
    noStoriesSub: "कृपया दुसरी श्रेणी निवडा किंवा सेटिंग्ज तपासा.",
    errorStories: "सध्या बातम्या लोड होऊ शकल्या नाहीत. कृपया कनेक्शन किंवा API सेटिंग्ज तपासा.",
    savedTitle: "जतन केलेले संग्रह",
    savedSubtitle: "UPSC, वित्त आणि वीकेंड वाचनासाठी लेख जतन करा.",
    navFeed: "होम फीड",
    navSearch: "शोधा",
    navSaved: "जतन केलेले",
    navCatchUp: "कॅच-अप",
    navTimelines: "टाइमलाइन",
    navQuizzes: "क्विझ",
    navAnalytics: "विश्लेषण",
    navSettings: "सेटिंग्ज",
    logout: "लॉग आउट",
    quizTitle: "दैनिक सराव क्विझ",
    quizSubtitle: "खऱ्या बातम्यांवर आधारित प्रश्न आणि त्वरित स्पष्टीकरण.",
    quizGenerate: "क्विझ तयार करा",
    quizSubmit: "क्विझ सबमिट करा",
    quizRetake: "पुन्हा प्रयत्न करा",
    settingsTitle: "सेटिंग्ज आणि वैयक्तिकरण",
    settingsSubtitle: "तुमची आवड, दैनिक वाचन ध्येय, रिमाइंडर आणि AI प्रदाता निवडा.",
    savePreferences: "प्राधान्ये जतन करा",
    preferencesSaved: "प्राधान्ये जतन केली",
  },
};
