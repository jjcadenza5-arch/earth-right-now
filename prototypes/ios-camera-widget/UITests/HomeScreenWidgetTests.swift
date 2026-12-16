import XCTest

final class HomeScreenWidgetTests: XCTestCase {
    override func setUp() {
        continueAfterFailure = false
    }

    func testAddWidgetAndOpenCamera() {
        XCUIApplication().launch()
        XCUIDevice.shared.press(.home)
        let home = XCUIApplication(bundleIdentifier: "com.apple.springboard")

        defer {
            let screenshot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
            screenshot.name = "Simulator at end of test"
            screenshot.lifetime = .keepAlways
            add(screenshot)
        }

        // Search the widget gallery from the first Home Screen page.
        home.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.76))
            .press(forDuration: 2)
        let editButton = home.buttons["Edit"].firstMatch
        XCTAssertTrue(editButton.waitForExistence(timeout: 8))
        editButton.tap()
        let addWidget = home.buttons["Add Widget"].firstMatch
        XCTAssertTrue(addWidget.waitForExistence(timeout: 8))
        addWidget.tap()

        let search = home.searchFields["Search Widgets"]
        XCTAssertTrue(search.waitForExistence(timeout: 8))
        search.tap()
        search.typeText("ERN Camera")
        let results = home.descendants(matching: .any)
            .matching(NSPredicate(format: "label == %@", "ERN Camera"))
        let visibleResult = XCTNSPredicateExpectation(
            predicate: NSPredicate { _, _ in
                results.allElementsBoundByIndex.contains {
                    ($0.elementType == .button || $0.elementType == .cell || $0.elementType == .staticText)
                        && $0.isHittable
                }
            },
            object: nil
        )
        XCTAssertEqual(XCTWaiter.wait(for: [visibleResult], timeout: 15), .completed, home.debugDescription)
        if let result = results.allElementsBoundByIndex.first(where: {
            ($0.elementType == .button || $0.elementType == .cell || $0.elementType == .staticText)
                && $0.isHittable
        }) {
            result.tap()
        } else {
            XCTFail("The ERN Camera result disappeared from the widget gallery")
            return
        }

        let addButton = home.buttons.matching(
            NSPredicate(format: "label ENDSWITH %@", "Add Widget")
        ).firstMatch
        XCTAssertTrue(addButton.waitForExistence(timeout: 12), home.debugDescription)
        addButton.tap()
        XCUIDevice.shared.press(.home)

        let camera = home.staticTexts["Mount Ruapehu"].firstMatch
        XCTAssertTrue(camera.waitForExistence(timeout: 30))
        let timestamp = home.descendants(matching: .any)["Provider update time"].firstMatch
        XCTAssertTrue(timestamp.waitForExistence(timeout: 30), "Expected a fresh GeoNet snapshot")

        let widget = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        widget.name = "ERN Camera on Home Screen"
        widget.lifetime = .keepAlways
        add(widget)

        camera.tap()
        let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
        XCTAssertTrue(safari.wait(for: .runningForeground, timeout: 15))
        let pageTitle = safari.descendants(matching: .any)
            .matching(NSPredicate(format: "label CONTAINS[c] %@", "Ruapehu")).firstMatch
        XCTAssertTrue(pageTitle.waitForExistence(timeout: 30))
    }

}
