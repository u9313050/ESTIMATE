const DEFAULT_PAGE_SIZE = 20;

export function getGridPageSize(rowCount: number, configuredPageSize?: number) {
  const configured = Math.max(1, configuredPageSize ?? DEFAULT_PAGE_SIZE);
  return rowCount > 0 ? Math.min(configured, rowCount) : configured;
}

export function getGridHeight(rowCount: number, pageSize: number) {
  if (rowCount === 0) {
    return 170;
  }

  const visibleRows = Math.min(rowCount, Math.max(1, pageSize));
  return 92 + visibleRows * 34;
}
