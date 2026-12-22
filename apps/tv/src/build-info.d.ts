import type { TvBuildInfo } from '@iptvnator/tv/feature';
declare global {
    const __TV_BUILD_INFO__: TvBuildInfo;
    const __TV_UNICODE_CLASSES__: Record<string, string>;
}
