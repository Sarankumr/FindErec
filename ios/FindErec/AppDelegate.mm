#import "AppDelegate.h"
#import <Firebase.h>
#import <React/RCTBundleURLProvider.h>

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  // ✅ Set Firebase log level to debug (for development)
  [FIRConfiguration sharedInstance].loggerLevel = FIRLoggerLevelDebug;

  // ✅ Initialize Firebase safely
  if ([FIRApp defaultApp] == nil) {
    [FIRApp configure];
    NSLog(@"[Firebase] Default app configured manually ✅");
  } else {
    NSLog(@"[Firebase] Default app already configured ✅");
  }

  // ✅ Enable Analytics collection (just to be sure)
  [FIRAnalytics setAnalyticsCollectionEnabled:YES];

  // ✅ Initialize Crashlytics
  [FIRCrashlytics crashlytics]; // ensures instance is ready
  [[FIRCrashlytics crashlytics] setCrashlyticsCollectionEnabled:YES];
  NSLog(@"[Crashlytics] Collection enabled ✅");

  // ✅ (Optional) Log a startup message to verify logs in Firebase
  [[FIRCrashlytics crashlytics] log:@"iOS app started successfully"];

  // ✅ React Native module setup
  self.moduleName = @"FindErec";
  self.initialProps = @{};

  // ✅ Continue with RN lifecycle
  return [super application:application didFinishLaunchingWithOptions:launchOptions];
}

- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
  return [self bundleURL];
}

- (NSURL *)bundleURL
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

@end
