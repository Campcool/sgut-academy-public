"""Exercise published board links, navigation, locked quizzes and both score extremes."""
import argparse
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright

def check(page, root):
    index = urljoin(root, "whiteboard/")
    page.goto(index)
    links = page.locator('a[href*="#wb-"]').evaluate_all(
        "nodes => [...new Set(nodes.map(a => a.href))]")
    assert len(links) == 33, len(links)
    saved = {}
    for url in links:
        slug = url.split("#wb-")[1]
        course = url.split("/")[-2]
        page.goto(index)
        page.locator(f'a[href$="#wb-{slug}"]').last.click()
        for correct in (False, True):
            if correct:
                page.reload()
            frame = page.frame_locator("iframe.wb-frame")
            assert page.locator("iframe.wb-frame").get_attribute("src").endswith("/"+slug+"/")
            quiz = frame.locator("#quiz")
            quiz.wait_for(state="attached")
            assert "locked" in quiz.get_attribute("class").split()
            for _ in range(30):
                frame.locator("#nextBtn").press("Enter")
                if "locked" not in quiz.get_attribute("class").split():
                    break
            assert "locked" not in quiz.get_attribute("class").split()
            assert frame.locator(".dot").last.get_attribute("aria-current") == "step"
            questions = frame.locator(".quiz .q")
            assert questions.count() == 3
            for question in questions.all():
                question.locator('[data-ok="'+str(int(correct))+'"]').first.click()
            score = frame.locator("#score").inner_text()
            assert ("3 / 3" if correct else "0 / 3") in score, (url, score)
        for direction in ["back", "next"]:
            link = page.locator(".course-chapter-bottom .course-"+direction)
            target = link.evaluate("a=>a.href")
            link.click()
            page.wait_for_url(target)
            assert page.locator("main").is_visible()
            page.go_back()
            page.wait_for_url(url)
            page.locator(f'iframe.wb-frame[src$="/{slug}/"]').wait_for()
        page.goto(urljoin(root, "learn/"))
        saved[course] = url
        for prior in saved.values():
            assert page.locator('#wb-resume a').evaluate_all("nodes=>nodes.map(a=>a.href)").count(prior)==1, (slug, prior, page.locator("#wb-resume").inner_text())
        page.locator('#wb-resume a[href$="#wb-'+slug+'"]').click()
        page.wait_for_url(url)
        print(slug, "0/3, 3/3, navigation and resume", flush=True)

if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("root")
    parser.add_argument("--chromium")
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=args.chromium)
        check(browser.new_page(reduced_motion="reduce"),args.root.rstrip("/")+"/")
        browser.close()
