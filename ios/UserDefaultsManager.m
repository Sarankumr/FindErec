#import <Foundation/Foundation.h>
#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

@interface RCT_EXTERN_MODULE(UserDefaultsManager, RCTEventEmitter)

// Expose methods to JavaScript
RCT_EXTERN_METHOD(saveUserName:(NSString *)name memberId:(NSString *)memberId base64String:(NSString *)base64String profileLink:(NSString *)profileLink showLockQR:(BOOL)showLockQR)
RCT_EXTERN_METHOD(getUserName:(RCTResponseSenderBlock)callback)

@end
