import Foundation
import WidgetKit
import React

@objc(UserDefaultsManager)
class UserDefaultsManager: NSObject {

  @objc func saveUserName(_ userName: String, memberId: String, base64String: String, profileLink: String, showLockQR: Bool) {
    let userDefaults = UserDefaults(suiteName: "group.com.finderec.finderecapp")
    userDefaults?.set(userName, forKey: "loggedInUserName")
    userDefaults?.set(memberId, forKey: "memberId")
    userDefaults?.set(base64String, forKey: "base64String") // Placeholder for QR code data
    userDefaults?.set(profileLink, forKey: "profileLink")
    userDefaults?.set(showLockQR, forKey: "showLockQR")
    userDefaults?.synchronize()

    // ✅ Notify WidgetKit to reload the widget with new data
    WidgetCenter.shared.reloadAllTimelines()
  }

  @objc func getUserName(_ callback: @escaping RCTResponseSenderBlock) {
    let userDefaults = UserDefaults(suiteName: "group.com.finderec.finderecapp")
    let userName = userDefaults?.string(forKey: "loggedInUserName") ?? "Guest"
    let memberId = userDefaults?.string(forKey: "memberId") ?? "N/A"
    let base64String = userDefaults?.string(forKey: "base64String") ?? ""
    let profileLink = userDefaults?.string(forKey: "profileLink") ?? ""
    let showLockQR = userDefaults?.bool(forKey: "showLockQR") ?? false
    callback([userName, memberId, base64String, showLockQR])
  }
}
