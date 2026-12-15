# ERN iPhone camera widget prototype

A native iOS 17+ Home Screen widget with a fixed pilot camera at Mount Ruapehu. Tap the tile to open the exact ERN camera page. The prototype uses the GeoNet image and labels the provider's Last-Modified time as an update time. It shows a text fallback for unavailable images or snapshots more than two hours old. WidgetKit determines when reload requests are honored.

## Try in the simulator

1. On a Mac with Xcode and XcodeGen, run `xcodegen generate` in this directory.
2. Open `ERNCamera.xcodeproj`, select the **ERNCamera** scheme and an iOS 17+ iPhone simulator, then run.
3. From the simulator Home Screen, enter edit mode, find **ERN Camera**, and add a small or medium widget.
4. Tap the widget and confirm it opens the Mount Ruapehu page in Safari.

To install on a physical iPhone, select your signing team for the app and widget targets in Xcode and use unique bundle identifiers if required.

## Source

GeoNet provides the camera image directly. The widget shows the GeoNet credit, and the app links to the source documentation. The displayed image is cropped to fit the widget.

- [GeoNet camera images and citation guidance](https://www.geonet.org.nz/data/types/camera)
- [GeoNet data policy](https://www.geonet.org.nz/policy)
