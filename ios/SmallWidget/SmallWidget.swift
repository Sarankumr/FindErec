//
//  SmallWidget.swift
//  SmallWidget
//
//  Created by bhagavath on 13/02/25.
//

import WidgetKit
import SwiftUI

struct SimpleEntry: TimelineEntry {
  var date: Date
  
    let userName: String
    let memberId: String
    let base64String: String
  let profileLink: String
  let showLockQR: Bool
}

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> SimpleEntry {
      SimpleEntry(date: Date(), userName: "Guest", memberId: "N/A", base64String: "", profileLink: "", showLockQR: false)
    }

  func getSnapshot(in context: Context, completion: @escaping (SimpleEntry) -> ()) {
    let (userName, memberId, base64String, profileLink, showLockQR) = fetchUserName()
    let entry = SimpleEntry(date: Date(), userName: userName, memberId: memberId, base64String: base64String, profileLink: profileLink, showLockQR: showLockQR)
          completion(entry)
      }

  func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> ()) {
          var entries: [SimpleEntry] = []
          let currentDate = Date()
    let (userName, memberId, base64String, profileLink, showLockQR) = fetchUserName()
          for hourOffset in 0 ..< 5 {
              let entryDate = Calendar.current.date(byAdding: .hour, value: hourOffset, to: currentDate)!
            let entry = SimpleEntry(date: Date(), userName: userName, memberId: memberId, base64String: base64String, profileLink: profileLink,  showLockQR: showLockQR)
              entries.append(entry)
          }
          let timeline = Timeline(entries: entries, policy: .atEnd)
          completion(timeline)
      }
  
  
  
  private func fetchUserName() -> (String, String, String, String, Bool) {
          let userDefaults = UserDefaults(suiteName: "group.com.finderec.finderecapp")
      let userName = userDefaults?.string(forKey: "loggedInUserName") ?? "Guest"
             let memberId = userDefaults?.string(forKey: "memberId") ?? "N/A"
      let base64String = userDefaults?.string(forKey: "base64String") ?? ""
    let profileLink = userDefaults?.string(forKey: "profileLink") ?? ""
    let showLockQR = userDefaults?.bool(forKey: "showLockQR") ?? false
      return (userName, memberId, base64String, profileLink, showLockQR)
      }

//    func relevances() async -> WidgetRelevances<Void> {
//        // Generate a list containing the contexts this widget is relevant in.
//    }
}

func recolorQRCode(originalImage: UIImage, color: UIColor) -> UIImage? {
    let size = originalImage.size
    let rect = CGRect(origin: .zero, size: size)

    UIGraphicsBeginImageContextWithOptions(size, false, originalImage.scale)
    guard let context = UIGraphicsGetCurrentContext(),
          let cgImage = originalImage.cgImage else {
        return nil
    }

    // Flip context to match UIKit coordinate system
    context.translateBy(x: 0, y: size.height)
    context.scaleBy(x: 1.0, y: -1.0)

    // Set color and mask with QR code
    context.setBlendMode(.normal)
    context.clip(to: rect, mask: cgImage)
    context.setFillColor(color.cgColor)
    context.fill(rect)

    let coloredImage = UIGraphicsGetImageFromCurrentImageContext()
    UIGraphicsEndImageContext()

    return coloredImage
}

//struct SimpleEntry: TimelineEntry {
//    let date: Date
//    let emoji: String
//}

struct SmallWidgetEntryView: View {
  let primaryColor = Color(red: 155/255, green: 27/255, blue: 47/255) // #9B1B2F
  @State private var showAlert = false
    var entry: Provider.Entry
    @Environment(\.widgetFamily) private var family
    @Environment(\.colorScheme) var colorScheme

    var body: some View {
        switch family {
        case .accessoryRectangular:
          if entry.showLockQR {
            HStack {
              if let imageData = Data(base64Encoded: entry.base64String),
                 let qrImage = UIImage(data: imageData),
                 let coloredqrImage = recolorQRCode(originalImage: qrImage, color: .blue)
              {
                Image(uiImage: coloredqrImage)
                  .renderingMode(.template)
                  .resizable()
                  .scaledToFit()
                  .frame(width: 50, height: 50)
                  .padding(.leading, 10)
                  .foregroundColor(primaryColor)
                //              Image(uiImage: entry.base64String)
                //                                    .resizable()
                //                                    .scaledToFit()
                //                                    .frame(width: 90, height: 90)
                //                                    .padding(.leading, 10)
                
                
                VStack(alignment: .leading, spacing: 6) {
                  // Logo and Website
                  HStack {
                    Image("ErecIcon") // Your logo in Assets.xcassets
                      .resizable()
                      .scaledToFit()
                      .frame(width: 60, height: 40)
                  }
                }
              }
            }
          } else {
            EmptyView()
          }
        case .accessoryInline:
                    Text("eREC ID: \(entry.memberId)")
          
        case .accessoryCircular:
                    ZStack {
                        Circle()
                            .fill(primaryColor.opacity(0.1))
                        VStack {
                            Image(systemName: "person.fill")
                                .font(.caption)
                                .foregroundColor(primaryColor)
                            Text(entry.memberId)
                                .font(.caption2)
                                .foregroundColor(primaryColor)
                        }
                    }
        case .systemMedium:
            HStack {
              if let imageData = Data(base64Encoded: entry.base64String),
                 let qrImage = UIImage(data: imageData),
                 let coloredqrImage = recolorQRCode(originalImage: qrImage, color: .blue)
              {
                  Image(uiImage: coloredqrImage)
                  .renderingMode(.template)
                      .resizable()
                      .scaledToFit()
                      .frame(width: 90, height: 90)
                      .padding(.leading, 10)
                      .foregroundColor(primaryColor)
//              Image(uiImage: entry.base64String)
//                                    .resizable()
//                                    .scaledToFit()
//                                    .frame(width: 90, height: 90)
//                                    .padding(.leading, 10)
              } else {
                Image("QRCodeImage") // Replace with dynamically generated QR code if needed
                  .resizable()
                  .scaledToFit()
                  .frame(width: 90, height: 90)
                  .padding(.leading, 10)
              }
              VStack(alignment: .leading, spacing: 6) {
                                  // Logo and Website
                                  HStack {
                                      Image("ErecIcon") // Your logo in Assets.xcassets
                                          .resizable()
                                          .scaledToFit()
                                          .frame(width: 60, height: 40)

                                      Text("findeREC.com")
                                      .font(.subheadline)
                                      .foregroundColor(primaryColor)
                                  }

                                  // User Details
                                  Text(entry.userName)
                                      .font(.headline)
                                      .foregroundColor(colorScheme == .dark ? Color.white : Color.black)

                                  Text("eREC ID - \(entry.memberId)")
                                      .font(.subheadline)
                                      .foregroundColor(colorScheme == .dark ? Color.white : Color.black)

                                  // Buttons
                let encodedMemberName = entry.userName.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
                let encodedMemberId = entry.memberId.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
                let encodedProfileLink = entry.profileLink.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
                
                                  HStack {
                                    Link(destination: URL(string: "finderecapp://HomeScreen?memberName=\(encodedMemberName)&memberId=\(encodedMemberId)&profileLink=\(encodedProfileLink)")!) {
                                           Text("Share my eREC")
                                          .font(.footnote)
                                          .padding(.vertical, 6)
                                          .frame(width: 110)
                                          .background(primaryColor)
                                          .foregroundColor(.white)
                                          .cornerRadius(10)
                                      
                                    }

                                      Button(action: {
                                          print("View tapped")
                                      }) {
                                        ZStack {
                                            RoundedRectangle(cornerRadius: 10)
                                                .stroke(colorScheme == .dark ? Color.white : Color.black, lineWidth: 1)
                                                .background((colorScheme == .dark ? Color.black : Color.white).cornerRadius(10))

                                            Text("View")
                                                .font(.footnote)
                                                .foregroundColor(colorScheme == .dark ? Color.white : Color.black)
                                                .padding(.vertical, 6)
                                                .frame(width: 60)
                                        }
                                        .frame(width: 60, height: 30)
                                      }
                                  }
                              }
                              .padding(.leading, 10)
                          }
          
//                          .padding(12)
//
//                      }
            

        default:
            Text("No Widget Available")
        }
    }
}


struct SmallWidget: Widget {
  let kind: String = "SmallWidget"

      var body: some WidgetConfiguration {
          StaticConfiguration(kind: kind, provider: Provider()) { entry in
            SmallWidgetEntryView(entry: entry)
          }
          .supportedFamilies([.accessoryRectangular,.systemMedium,.accessoryInline,
                              .accessoryCircular]) // Here we specify the widget family
          .configurationDisplayName("findeREC Widget")
          .description("In urgent situations, this widget provides quick access to your emergency contacts")
      }
}

