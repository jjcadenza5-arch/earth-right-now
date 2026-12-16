# ERN iPhone camera widget prototype

A native iOS 17+ Home Screen widget with a fixed pilot camera at Mount Ruapehu. Tap the tile to open the exact ERN camera page. The prototype uses the GeoNet image and labels the provider's Last-Modified time as an update time. It shows a text fallback for unavailable images or snapshots more than two hours old. WidgetKit determines when reload requests are honored.

## Try in the simulator

1. On a Mac with Xcode and XcodeGen, run `xcodegen generate` in this directory.
2. Open `ERNCamera.xcodeproj`, select the **ERNCamera** scheme and an iOS 17+ iPhone simulator, then run.
3. From the simulator Home Screen, enter edit mode, find **ERN Camera**, and add a small or medium widget.
4. Tap the widget and confirm it opens the Mount Ruapehu page in Safari.

## Try on your iPhone

The [end-to-end simulator test](https://github.com/jjcadenza5-arch/earth-right-now/actions/runs/49728448015) added the widget, found a fresh GeoNet update time, and opened the Mount Ruapehu page in Safari.

1. On a Mac with Xcode and XcodeGen, download this branch, run `xcodegen generate` from this directory, and open `ERNCamera.xcodeproj`.
2. Connect an iPhone running iOS 17 or later. Unlock it, trust the Mac if prompted, and follow Xcode’s prompt to enable Developer Mode if needed.
3. Add your Apple Account in Xcode Settings. In Signing & Capabilities, enable automatic signing and choose the same team for **ERNCamera** and **CameraWidget**. If Xcode reports that the bundle identifiers are taken, give the app a unique identifier and keep the widget identifier identical with `.widget` appended.
4. Select the **ERNCamera** scheme and your iPhone, then press Run. On the iPhone Home Screen, touch and hold an empty area, choose **Edit → Add Widget**, and search for **ERN Camera**.
5. Confirm the widget shows a Mount Ruapehu snapshot and update time. Tap it and verify that the browser opens `earthrightnow.app/places/nz-ruapehu/`.

[Apple’s guide to running an app on a physical device](https://developer.apple.com/documentation/xcode/running-your-app-on-simulated-or-physical-devices)

## Source

GeoNet provides the camera image directly. The widget shows the GeoNet credit, and the app links to the source documentation. The displayed image is cropped to fit the widget.

- [GeoNet camera images and citation guidance](https://www.geonet.org.nz/data/types/camera)
- [GeoNet data policy](https://www.geonet.org.nz/policy)
