import SwiftUI
import UIKit
import WidgetKit

private let placeURL = URL(string: "https://earthrightnow.app/places/nz-ruapehu/")!
private let sourceURL = URL(string: "https://images.geonet.org.nz/volcano/cameras/latest/ruapehunorth.jpg")!
private let freshnessWindow: TimeInterval = 2 * 60 * 60
private let requestedRefreshInterval: TimeInterval = 30 * 60

private struct CameraEntry: TimelineEntry {
    let date: Date
    var image: UIImage? = nil
    var providerUpdate: Date? = nil
    var message = "Open camera"
}

private struct CameraProvider: TimelineProvider {
    func placeholder(in context: Context) -> CameraEntry {
        CameraEntry(date: .now, message: "Camera preview")
    }

    func getSnapshot(in context: Context, completion: @escaping (CameraEntry) -> Void) {
        completion(placeholder(in: context))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<CameraEntry>) -> Void) {
        Task {
            let now = Date.now
            let entry = await fetchEntry(now: now)
            let refresh = now.addingTimeInterval(requestedRefreshInterval)
            guard let updated = entry.providerUpdate else {
                completion(Timeline(entries: [entry], policy: .after(refresh)))
                return
            }
            let expiry = updated.addingTimeInterval(freshnessWindow)
            let expired = CameraEntry(date: expiry, message: "Snapshot out of date")
            completion(Timeline(entries: [entry, expired], policy: .after(min(refresh, expiry))))
        }
    }

    private func fetchEntry(now: Date) async -> CameraEntry {
        let unavailable = CameraEntry(date: now, message: "Snapshot unavailable")
        let request = URLRequest(url: sourceURL, cachePolicy: .reloadIgnoringLocalCacheData,
                                 timeoutInterval: 10)
        do {
            let (data, response) = try await URLSession.shared.data(for: request)
            guard let http = response as? HTTPURLResponse, http.statusCode == 200,
                  http.url?.host == sourceURL.host, data.count <= 1_500_000,
                  data.starts(with: [0xff, 0xd8, 0xff]),
                  let header = http.value(forHTTPHeaderField: "Last-Modified"),
                  let image = UIImage(data: data),
                  image.size.width <= 1_280, image.size.height <= 1_280 else {
                return unavailable
            }
            let formatter = DateFormatter()
            formatter.locale = Locale(identifier: "en_US_POSIX")
            formatter.timeZone = TimeZone(secondsFromGMT: 0)
            formatter.dateFormat = "EEE, dd MMM yyyy HH:mm:ss 'GMT'"
            guard let updated = formatter.date(from: header), updated <= now else {
                return unavailable
            }
            guard now.timeIntervalSince(updated) < freshnessWindow else {
                return CameraEntry(date: now, message: "Snapshot out of date")
            }
            return CameraEntry(date: now, image: image, providerUpdate: updated)
        } catch {
            return unavailable
        }
    }
}

private struct CameraTile: View {
    let entry: CameraEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("ERN")
                .font(.caption2.bold())
            Spacer()
            Text("Mount Ruapehu")
                .font(.headline)
                .accessibilityAddTraits(.isHeader)
            if let updated = entry.providerUpdate {
                Text("Updated \(updated, format: .dateTime.hour().minute())")
                    .font(.caption2)
                    .accessibilityLabel("Provider update time")
                    .accessibilityValue(Text(updated, format: .dateTime.hour().minute()))
            } else {
                Text(entry.message)
                    .font(.caption2)
            }
            Text("GeoNet")
                .font(.caption2)
        }
        .foregroundStyle(.white)
        .lineLimit(2)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .containerBackground(for: .widget) {
            ZStack {
                Color(red: 0.08, green: 0.18, blue: 0.23)
                if let image = entry.image {
                    GeometryReader { geometry in
                        Image(uiImage: image)
                            .resizable()
                            .scaledToFill()
                            .frame(width: geometry.size.width, height: geometry.size.height)
                            .clipped()
                            .accessibilityHidden(true)
                    }
                    LinearGradient(colors: [.black.opacity(0.58), .clear, .black.opacity(0.88)],
                                   startPoint: .top, endPoint: .bottom)
                }
            }
        }
        .widgetURL(placeURL)
    }
}

@main
struct CameraWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "ERNMountRuapehu", provider: CameraProvider()) { entry in
            CameraTile(entry: entry)
        }
        .configurationDisplayName("ERN Camera")
        .description("A recent Mount Ruapehu snapshot. Tap to open the camera on Earth Right Now.")
        .supportedFamilies([.systemSmall, .systemMedium])
        .containerBackgroundRemovable(false)
    }
}
