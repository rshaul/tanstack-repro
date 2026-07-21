/**
 * Splat params are decoded with `decodeURIComponent`, so an encoded `%2F`
 * inside a segment becomes indistinguishable from a path separator.
 *
 * A splat spans multiple segments, so the only way to consume it is to split it
 * on "/". Decoding the whole value first destroys the original segmentation.
 *
 * `location.pathname` for the same URL keeps the `%2F` (it is decoded with
 * `decodeURI` via `decodePath`), which is what makes this an inconsistency
 * rather than an inherent limitation.
 */
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const root = createRootRoute();
// Single-segment named param: unaffected, `decodeURIComponent` is correct here.
const namedRoute = createRoute({ getParentRoute: () => root, path: "/make/$make" });
// Multi-segment splat: the value is decoded as one opaque string.
const splatRoute = createRoute({ getParentRoute: () => root, path: "/parts/$" });
const routeTree = root.addChildren([namedRoute, splatRoute]);

async function inspect(url) {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [url] }),
  });
  await router.load();
  const match = router.state.matches.at(-1);

  console.log(url);
  console.log("  params           :", JSON.stringify(match.params));
  console.log("  location.pathname:", JSON.stringify(router.state.location.pathname));
  if (match.params._splat !== undefined) {
    console.log("  _splat.split('/'):", JSON.stringify(match.params._splat.split("/")));
  }
  console.log();
}

// "Ford/New Holland" is a single value containing a slash, encoded as %2F.
await inspect("/make/Ford%2FNew%20Holland");
await inspect("/parts/make/Ford%2FNew%20Holland");
// For comparison: a genuinely two-segment path, which the splat cannot be
// distinguished from above.
await inspect("/parts/make/Ford/New%20Holland");

console.log("Expected: /parts/make/Ford%2FNew%20Holland splits into");
console.log('          ["make", "Ford/New Holland"]  (2 segments)');
console.log("Actual:   it splits into");
console.log('          ["make", "Ford", "New Holland"]  (3 segments),');
console.log("          identical to the un-encoded /parts/make/Ford/New%20Holland.");
