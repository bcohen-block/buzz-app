import { test, expect } from "./fixture.mjs";
import { open } from "./timeline.mjs";
import { animationsSettled } from "./animations.mjs";

test.use({ largeSidebar: true, historyCounts: { alpha: 1, beta: 1 } });

// Dragging a card's grip needs real layout, scrolling and animation frames,
// which a DOM emulator cannot exercise.
const list = (page) =>
  page.getByRole("navigation", { name: "Subscribed channels" });
const grips = (page) =>
  page
    .getByRole("complementary", { name: "Sidebar", exact: true })
    .getByRole("separator", { name: /^Resize (?!sidebar$)/ });
const center = async (locator) => {
  const box = await locator.boundingBox();
  if (!box) throw new Error("Element has no layout");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};
const top = (locator) =>
  locator.evaluate((element) => element.getBoundingClientRect().top);
const scrollTop = (page) => list(page).evaluate((element) => element.scrollTop);

test("shrinking the last card at the end of the list moves only its edge", async ({
  page,
  app,
}) => {
  await open(page, app);
  const grip = grips(page).last();
  // Open the last card full, so the list overflows and ends at its grip.
  await grip.focus();
  await grip.press("Enter");
  await expect(grip).toHaveAttribute(
    "aria-valuenow",
    (await grip.getAttribute("aria-valuemax")) ?? "",
  );
  await list(page).evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(0);
  // Something above the card, which must stay where it is.
  const anchor = list(page).locator("[data-card-rows]").first();
  const anchorTop = await top(anchor);
  const from = await center(grip);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x, from.y - 120, { steps: 8 });
  await expect
    .poll(async () => (await center(grip)).y)
    .toBeCloseTo(from.y - 120, -1);
  expect(await top(anchor)).toBeCloseTo(anchorTop, 0);
  await page.mouse.up();
  // Settling onto a row doesn't slide the nav down either.
  await expect(grip).not.toHaveAttribute("data-resizing");
  await animationsSettled(list(page), { subtree: true });
  expect(await top(anchor)).toBeCloseTo(anchorTop, 0);
  // The held space goes as it leaves view, and the list ends at its content.
  await list(page).evaluate((element) => {
    element.scrollTop = 0;
  });
  await expect
    .poll(() =>
      list(page).evaluate((element) =>
        element.style.getPropertyValue("--sidebar-hold-end"),
      ),
    )
    .toBe("");
});

test("dragging a card's grip past the list's bottom edge scrolls and keeps growing it", async ({
  page,
  app,
}) => {
  await open(page, app);
  // The card with the most conversations, so it has plenty to grow into.
  const sizes = await grips(page).evaluateAll((all) =>
    all.map((grip) => Number(grip.getAttribute("aria-valuemax"))),
  );
  const grip = grips(page).nth(sizes.indexOf(Math.max(...sizes)));
  const shown = Number(await grip.getAttribute("aria-valuenow"));
  expect(shown).toBeLessThan(Math.max(...sizes) - 10);
  await grip.scrollIntoViewIfNeeded();
  const scrolled = await scrollTop(page);
  const from = await center(grip);
  const bounds = await list(page).boundingBox();
  if (!bounds) throw new Error("List has no layout");
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  // Hold just inside the bottom edge: the list scrolls under the pointer.
  await page.mouse.move(from.x, bounds.y + bounds.height - 4, { steps: 8 });
  await expect.poll(() => scrollTop(page)).toBeGreaterThan(scrolled + 40);
  // The grip rides along under the pointer as the card grows.
  expect((await center(grip)).y).toBeGreaterThan(bounds.y + bounds.height - 48);
  await page.mouse.up();
  await expect
    .poll(async () => Number(await grip.getAttribute("aria-valuenow")))
    .toBeGreaterThan(shown);
});
