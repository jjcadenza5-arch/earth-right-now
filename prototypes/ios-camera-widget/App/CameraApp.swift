import SwiftUI

@main
struct CameraApp: App {
    @Environment(\.openURL) private var openURL
    private let cameraURL = URL(string: "https://earthrightnow.app/places/nz-ruapehu/")!

    var body: some Scene {
        WindowGroup {
            VStack(alignment: .leading, spacing: 20) {
                Text("Earth Right Now")
                    .font(.largeTitle.bold())
                Text("Add the ERN Camera widget to your Home Screen for a recent view of Mount Ruapehu.")
                Link("Open Mount Ruapehu camera",
                     destination: cameraURL)
                Link("Camera images from GeoNet",
                     destination: URL(string: "https://www.geonet.org.nz/data/types/camera")!)
                    .font(.footnote)
            }
            .padding(24)
            .onOpenURL { url in
                guard url == cameraURL else { return }
                openURL(cameraURL)
            }
        }
    }
}
