import { expect, test } from "@playwright/test";
import { installSmokeApiMocks } from "./graphqlMocks.js";

function luminance(rgb) {
  const channels = rgb.match(/\d+/g).slice(0, 3).map((value) => Number(value) / 255);
  const [red, green, blue] = channels.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(foreground, background) {
  const text = luminance(foreground);
  const surface = luminance(background);
  return (Math.max(text, surface) + 0.05) / (Math.min(text, surface) + 0.05);
}

test("manager foundation keeps primary buttons readable and keyboard focus visible in dark mode", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem("manager.darkMode", "1"));
  await installSmokeApiMocks(page, { authRole: "manager" });
  await page.goto("/manager#dashboard");
  await expect(page.locator("body")).toHaveClass(/manager-dark-mode/);
  await expect(page.getByRole("heading", { name: "Tổng quan quản lý" })).toBeVisible();

  const shell = page.locator(".manager-page-shell__body");
  // Mount shared control classes at the manager shell boundary.
  await shell.evaluate((element) => {
    const controls = document.createElement("div");
    controls.innerHTML = '<input aria-label="Kiểm tra bàn phím"><button class="btn-primary">Kiểm tra tương phản</button>';
    element.prepend(controls);
  });

  const input = shell.getByRole("textbox", { name: "Kiểm tra bàn phím" });
  await expect(input).toHaveCSS("min-height", "44px");
  await input.focus();
  await page.keyboard.press("Tab");

  const button = shell.getByRole("button", { name: "Kiểm tra tương phản" });
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS("outline-style", "solid");
  const outlineWidth = await button.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).outlineWidth),
  );
  expect(outlineWidth).toBeGreaterThanOrEqual(2);

  const { color, backgroundImage } = await button.evaluate((element) => {
    const style = getComputedStyle(element);
    return { color: style.color, backgroundImage: style.backgroundImage };
  });
  const stops = backgroundImage.match(/rgb\([^)]*\)/g) || [];
  expect(stops).toHaveLength(2);
  for (const stop of stops) expect(contrast(color, stop)).toBeGreaterThanOrEqual(4.5);
});

test("finance heading remains readable against the dark page header", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem("manager.darkMode", "1"));
  await installSmokeApiMocks(page, { authRole: "manager" });
  await page.goto("/manager#finance");
  await expect(page.locator("body")).toHaveClass(/manager-dark-mode/);

  const heading = page.getByRole("heading", { name: "Tổng quan tài chính" });
  await expect(heading).toBeVisible();
  const { color, background } = await heading.evaluate((element) => ({
    color: getComputedStyle(element).color,
    background: getComputedStyle(element.closest(".finance-hero")).backgroundColor,
  }));
  expect(background).not.toBe("rgba(0, 0, 0, 0)");
  expect(contrast(color, background)).toBeGreaterThanOrEqual(4.5);
});

test("clear desktop queues leave revenue and actions in view", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await installSmokeApiMocks(page, { authRole: "manager" });
  await page.goto("/manager#dashboard");
  const queues = page.locator(".dashboard-priority--clear");
  await expect(queues).toBeVisible();
  for (const width of [1366, 1024]) {
    await page.setViewportSize({ width, height: 768 });
    await expect(page.getByRole("heading", { name: "Doanh thu và đơn hàng" })).toBeInViewport();
    await expect(queues.locator(".dashboard-support-open")).toBeInViewport();
    const toolbar = page.getByRole("group", { name: "Công cụ tổng quan" });
    await expect.poll(() => toolbar.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  }
});
