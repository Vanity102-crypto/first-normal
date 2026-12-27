import sys, json, asyncio
from playwright.sync_api import sync_playwright
ARGS=["--ignore-gpu-blocklist","--in-process-gpu","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--no-sandbox","--no-zygote","--disable-setuid-sandbox","--autoplay-policy=no-user-gesture-required"]
def browser(p):
    return p.chromium.launch(executable_path="/tmp/chromium", args=ARGS, headless=True)
