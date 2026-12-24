/** Public file path. The prefix is only used by the standalone preview build. */
export const asset = (path: string) => (process.env.NEXT_PUBLIC_ASSET_PREFIX ?? "") + path;
