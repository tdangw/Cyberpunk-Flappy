
export class AdManager {
    private static instance: AdManager;
    private isInitialized: boolean = false;

    private constructor() {
        this.initH5Ads();
    }

    static getInstance(): AdManager {
        if (!AdManager.instance) {
            AdManager.instance = new AdManager();
        }
        return AdManager.instance;
    }

    private initH5Ads() {
        if (this.isInitialized) return;

        // Đảm bảo window có các hàm cần thiết từ index.html
        (window as any).adsbygoogle = (window as any).adsbygoogle || [];
        (window as any).adBreak = (window as any).adConfig = function (o: any) {
            (window as any).adsbygoogle.push(o);
        };

        console.log('[AdManager] Forcing Test Mode and Preload...');
        (window as any).adConfig({
            preloadAdBreaks: 'on', // Nạp sẵn ngay khi khởi động
            testmode: 'on',        // Luôn bật chế độ test
            onAdConfigFinished: () => {
                console.log('[AdManager] AdConfig Finished - SDK Ready');
            }
        });

        this.isInitialized = true;
    }

    /**
     * Hiển thị quảng cáo trả thưởng (Rewarded Ad)
     */
    async showRewardedAd(): Promise<boolean> {
        console.log('[AdManager] Requesting Rewarded Ad...');
        return new Promise((resolve) => {
            // Tăng thời gian chờ lên 10 giây để chắc chắn SDK kịp phản hồi
            const failSafeTimeout = setTimeout(() => {
                console.warn('[AdManager] Ad request timed out.');
                resolve(true);
            }, 10000);

            const adBreak = (window as any).adBreak;

            // BỎ đoạn kiểm tra isStub. Hãy để Google tự quyết định hiện hay không.
            if (typeof adBreak !== 'function') {
                console.log('[AdManager] adBreak function not found.');
                clearTimeout(failSafeTimeout);
                resolve(true);
                return;
            }

            try {
                adBreak({
                    type: 'reward',
                    name: 'revive_ad',
                    beforeReward: (showAdFn: () => void) => {
                        // Khi hàm này chạy, khung "Nice job" sẽ hiện ra
                        showAdFn();
                    },
                    adViewed: () => {
                        console.log('[AdManager] Ad Viewed successfully');
                        clearTimeout(failSafeTimeout);
                        resolve(true);
                    },
                    adDismissed: () => {
                        clearTimeout(failSafeTimeout);
                        resolve(false);
                    }
                });
            } catch (err) {
                resolve(true);
            }
        });
    }
}
