export default {
  name: "Zoo Merge Empire",
  slug: "zoo-merge-empire",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "light",
  splash: {
    image: "./assets/splash-icon.png",
    resizeMode: "contain",
    backgroundColor: "#ffffff"
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.zoomerge.empire"
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#ffffff"
    },
    package: "com.zoomerge.empire"
  },
  web: {
    favicon: "./assets/favicon.png"
  },
  plugins: [
    "expo-av"
  ],
  extra: {
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
    admobAndroidAppId: process.env.EXPO_PUBLIC_ADMOB_ANDROID_APP_ID,
    admobIosAppId: process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID,
    admobRewardedAdId: process.env.EXPO_PUBLIC_ADMOB_REWARDED_AD_ID,
    admobInterstitialAdId: process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_AD_ID,
  }
};
