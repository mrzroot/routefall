export function createRouterServer(config?: Record<string, unknown>): import("node:http").Server & { waitForShadow(): Promise<unknown[]> };
export function summarizeShadowLog(logPath: string): { entries: number; shadowSuccessRate: number; avgPrimaryMs: number; avgShadowMs: number };
export function main(argv: string[]): Promise<number>;
