"""Regression check for the real search UI. Requires Playwright and Chromium."""
import argparse
from urllib.parse import urljoin, urlencode
from playwright.sync_api import sync_playwright

EXPECTED = {
    "刷卡有聲音門不開": "symptoms/#door-beep",
    "找不到監控錄影": "symptoms/#nvr-playback",
    "改分機": "pbx/#lesson-change",
    "AC-B01": "door/#architecture",
    "同埠改號": "pbx/#lesson-change",
    "電話沒聲音": "symptoms/#pbx-no-tone",
    "刷卡沒反應": "symptoms/#door-no-response",
    "嗶聲沒開門": "symptoms/#door-beep",
    "強制開門": "symptoms/#door-forced",
    "逾時未關": "symptoms/#door-held-open",
    "門打不開": "symptoms/#door-beep",
    "磁力鎖": "door/#mag-lock",
    "陽極鎖": "door/#bolt-lock",
    "CMS 沒畫面": "symptoms/#nvr-no-picture",
    "紅X": "symptoms/#nvr-no-picture",
    "錄影找不到": "symptoms/#nvr-playback",
    "找不到回放": "symptoms/#nvr-playback",
    "查不到錄像": "symptoms/#nvr-playback",
    "調不到錄影": "symptoms/#nvr-playback",
    "換攝影機": "nvr/#replace-camera",
    "換座位": "pbx/#application",
    "跨午夜": "nvr/guide/#midnight-guide",
    "展牌代碼": "nvr/guide/#mapping",
    "權限到期": "nvr/guide/#access",
    "帶教": "mentor/#station",
    "驗收單": "mentor/checklist/#main",
    "新人門禁沒開": "symptoms/#door-new-hire",
    "SOPHO": "specs/#pbx",
    "OPC-003C": "specs/#door",
    "IP4 3A3Z": "nvr/#camera-spec",
    "PBX-V11-WB": "pbx/#wb-pbx-v11-internal-call",
}


def check(page, root):
    url = urljoin(root, "search/") + "?" + urlencode({"q": "AC-B01"})
    status = page.locator("#find-status")
    page.goto(url)
    page.wait_for_selector('#find-status[data-state="success"]')
    assert "部分索引異常" not in status.inner_text()
    field = page.locator("#academy-search-q")
    for term, target in EXPECTED.items():
        field.fill(term)
        field.press("Enter")
        result = page.locator("#find-results a").first.get_attribute("href")
        assert result == urljoin(root, target), (term, result)
    for term, target in {
        "NVR斷線": "symptoms/#nvr-no-picture",
        "門禁控制器失聯": "door/#three-devices",
        "磁力鎖吸力太強": "door/#mag-lock",
        "門禁AC壓降": "door/#three-devices",
    }.items():
        field.fill(term)
        field.press("Enter")
        assert status.get_attribute("data-state") == "empty"
        assert page.locator("#find-results li").count() == 0
        assert page.locator("#find-related a").get_attribute("href") == urljoin(root, target)
    field.fill("NVR斷線未知尾碼")
    field.press("Enter")
    assert page.locator("#find-related").is_hidden()
    field.fill("PBX-V11")
    field.press("Enter")
    assert "章節版 v26.1208" in page.locator("#find-results li").first.inner_text()
    field.fill("IPC3A3Z")
    field.press("Enter")
    assert "同型號資料待查" in page.locator("#find-results li").first.inner_text()
    scope = page.locator("#find-course")
    assert "章節版本未標示" in page.locator("#find-results li").first.inner_text()
    scope.select_option("door")
    page.locator('.findExamples a', has_text="磁力鎖").click()
    assert scope.input_value() == "door"
    field.fill("磁力鎖")
    field.press("Enter")
    assert scope.input_value() == "door"
    page.reload()
    assert scope.input_value() == "door"
    assert page.locator("#find-results li").first.get_attribute("data-course") == "door"
    scope.select_option("all")
    page.go_back()
    assert scope.input_value() == "door"
    field.fill("NO_SUCH_LESSON_12345")
    field.press("Enter")
    assert status.get_attribute("data-state") == "empty"
    page.locator("#find-clear").click()
    assert field.input_value() == ""

    # One invalid entry must not disable the remaining entries.
    pattern = "**/assets/search-index.json*"
    def corrupt(route):
        rows = route.fetch().json()
        route.fulfill(json=[{"path": "../"}, None, *rows])
    page.route(pattern, corrupt)
    page.goto(url)
    page.wait_for_selector("#find-results a")
    assert "部分索引異常" in status.inner_text()
    page.unroute(pattern)
    page.route(pattern, lambda route: route.fulfill(status=503, body="Unavailable"))
    page.goto(url)
    page.wait_for_selector('#find-status[data-state="error"]')
    assert page.locator("#find-alternatives a").first.is_visible()
    print(f"{len(EXPECTED)} ranked searches, empty, clear, partial and unavailable passed")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("root", help="Website URL ending in /sgut-academy-public/")
    parser.add_argument("--chromium", help="Optional Chromium executable")
    args = parser.parse_args()
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=args.chromium)
        check(browser.new_page(), args.root.rstrip("/") + "/")
        browser.close()
