/**
 * Fetch scan runs for a repository.
 * Returns the repo's latest scan until a backend history route is added.
 */
export async function listScans(repoId, latestScan = null) {
  return {
    items: latestScan ? [latestScan] : [],
    limitedToLatest: true,
  };
}
