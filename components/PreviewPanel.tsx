import React, { useState, useRef, useEffect } from 'react';
import { FullScreenIcon } from './icons/FullScreenIcon';
import { ExitFullScreenIcon } from './icons/ExitFullScreenIcon';

interface PreviewPanelProps {
    htmlContent: string;
    isLoading: boolean;
}

const Placeholder: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div className="w-full h-full flex flex-col items-center justify-center text-center text-gray-500">
        {children}
    </div>
);

export const PreviewPanel: React.FC<PreviewPanelProps> = ({ htmlContent, isLoading }) => {
    const previewRef = useRef<HTMLDivElement>(null);
    const [isFullScreen, setIsFullScreen] = useState(false);

    const handleToggleFullScreen = () => {
        if (!previewRef.current) return;

        if (!document.fullscreenElement) {
            previewRef.current.requestFullscreen().catch(err => {
                console.error(`进入全屏模式失败: ${err.message} (${err.name})`);
            });
        } else {
            document.exitFullscreen();
        }
    };

    useEffect(() => {
        const handleFullScreenChange = () => {
            setIsFullScreen(!!document.fullscreenElement);
        };

        document.addEventListener('fullscreenchange', handleFullScreenChange);

        return () => {
            document.removeEventListener('fullscreenchange', handleFullScreenChange);
        };
    }, []);

    return (
        <div ref={previewRef} className="bg-white rounded-xl border border-gray-200 flex flex-col h-full overflow-hidden">
            <div className="bg-gray-50 px-4 py-2 text-sm font-medium text-gray-600 border-b border-gray-200 flex justify-between items-center">
                <span>预览</span>
                <button
                    onClick={handleToggleFullScreen}
                    className="p-1 rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-800 transition-colors"
                    aria-label={isFullScreen ? "退出全屏" : "全屏预览"}
                    title={isFullScreen ? "退出全屏" : "全屏预览"}
                >
                    {isFullScreen ? (
                        <ExitFullScreenIcon className="w-5 h-5" />
                    ) : (
                        <FullScreenIcon className="w-5 h-5" />
                    )}
                </button>
            </div>
            <div className="flex-grow bg-white relative">
                {isLoading && (
                     <Placeholder>
                         <svg className="animate-spin h-8 w-8 text-blue-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <p className="text-gray-400">AI 正在努力生成中...</p>
                        <p className="text-xs text-gray-500 mt-1">请稍候片刻</p>
                    </Placeholder>
                )}
                {!isLoading && !htmlContent && (
                    <Placeholder>
                        <div className="text-center text-gray-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c.251.023.501.05.75.082a.75.75 0 01.75.75v5.714a2.25 2.25 0 00.659 1.591L14.25 14.5M9.75 3.104a2.25 2.25 0 00-1.632.723l-1.368 1.368a2.25 2.25 0 00-.659 1.591v5.714a2.25 2.25 0 00.659 1.591l1.368 1.368a2.25 2.25 0 001.632.723" />
                            </svg>
                            <p className="mt-2 text-lg">生成的界面将在这里预览</p>
                        </div>
                    </Placeholder>
                )}
                {htmlContent && !isLoading && (
                    <iframe
                        srcDoc={htmlContent}
                        title="UI Preview"
                        className="w-full h-full border-0"
                        sandbox="allow-scripts allow-same-origin"
                    />
                )}
            </div>
        </div>
    );
};