from playwright.sync_api import sync_playwright, expect
import time

def verify_accessibility(page):
    # Go to the playground
    print("Navigating to playground...")
    page.goto("http://localhost:5173/playground.html")

    # Take a screenshot of the initial load
    page.screenshot(path="verification/initial_load.png")

    # Wait for the sidebar or some indicator that the app is ready
    print("Waiting for app content...")
    try:
        page.wait_for_selector("aside", timeout=15000)
    except:
        print("Sidebar not found, taking screenshot of current state")
        page.screenshot(path="verification/timeout_state.png")
        return

    # Expand "Chat" category if needed
    page.evaluate('localStorage.setItem("playground-expanded-categories", \'["Chat", "Turn Cards"]\')')
    page.reload()
    page.wait_for_selector("aside")

    # Select "TurnCard" in the sidebar
    print("Selecting TurnCard...")
    page.get_by_role("button", name="TurnCard").click()

    # Wait for the TurnCard preview to load
    page.wait_for_selector("text=Assistant Turn", timeout=10000)

    # Hover over a turn card to make the actions button visible
    print("Hovering over TurnCard...")
    turn_card = page.locator(".group").first
    turn_card.hover()

    # Verify the actions button is present and has the correct aria-label
    actions_button = page.get_by_role("button", name="More actions")
    expect(actions_button).to_be_visible()
    print("Actions button found with correct aria-label")

    # Take a screenshot focusing on the TurnCard actions
    turn_card.screenshot(path="verification/turn_card_actions.png")

    # Test focus visibility
    print("Testing focus visibility...")
    actions_button.focus()
    time.sleep(0.5)
    page.screenshot(path="verification/focus_visibility.png")
    print("Verification complete")

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1280, "height": 800})
        page = context.new_page()
        try:
            verify_accessibility(page)
        except Exception as e:
            print(f"Error: {e}")
            page.screenshot(path="verification/error.png")
        finally:
            browser.close()
