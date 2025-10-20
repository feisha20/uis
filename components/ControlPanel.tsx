import React, { useCallback, useRef, useEffect } from 'react';
import { ImageIcon } from './icons/ImageIcon';
import { MagicWandIcon } from './icons/MagicWandIcon';
import { TrashIcon } from './icons/TrashIcon';
import { RestartIcon } from './icons/RestartIcon';
import { KeyIcon } from './icons/KeyIcon';

interface ControlPanelProps {
    prompt: string;
    setPrompt: (p: string) => void;
    imageFile: File | null;
    setImageFile: (f: File | null) => void;
    onGenerate: () => void;
    onRestart: () => void;
    isLoading: boolean;
    error: string | null;
    onApiKeyClick: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
    prompt,
    setPrompt,
    imageFile,
    setImageFile,
    onGenerate,
    onRestart,
    isLoading,
    error,
    onApiKeyClick,
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setImageFile(file);
        }
    };

    const handleImageRemove = () => {
        setImageFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };
    
    const handlePaste = useCallback((event: ClipboardEvent) => {
        if (event.target === document.getElementById('prompt-input')) {
            return;
        }

        const items = event.clipboardData?.items;
        if (!items) return;

        const imageFile = Array.from(items)
          .find(item => item.kind === 'file' && item.type.startsWith('image/'))
          ?.getAsFile();

        if (imageFile) {
            event.preventDefault();
            setImageFile(imageFile);
        }
    }, [setImageFile]);

    useEffect(() => {
        window.addEventListener('paste', handlePaste);
        return () => {
            window.removeEventListener('paste', handlePaste);
        };
    }, [handlePaste]);

    const isGenerateDisabled = isLoading || (!prompt.trim() && !imageFile);

    return (
        <div className="bg-gray-800 rounded-xl p-6 flex flex-col space-y-6 shadow-lg h-full">
            <div className="relative text-center">
                <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-500">
                    AI 界面生成器
                </h1>
                <p className="text-gray-400 mt-1 text-sm">
                    输入需求或上传截图，让 AI 为您创造界面
                </p>
                <button 
                    onClick={onApiKeyClick}
                    className="absolute top-1/2 right-0 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors"
                    aria-label="设置 API Key"
                    title="设置 API Key"
                >
                    <KeyIcon className="w-6 h-6" />
                </button>
            </div>
            <div className="flex-grow flex flex-col">
                <label htmlFor="prompt-input" className="text-lg font-semibold text-gray-300 mb-2">
                    需求描述
                </label>
                <textarea
                    id="prompt-input"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="例如：一个带有渐变背景、logo、用户名和密码输入框以及一个“登录”按钮的登录页面。"
                    className="w-full flex-grow bg-gray-900 border border-gray-700 rounded-md p-3 text-gray-200 placeholder-gray-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-200 resize-none"
                    rows={8}
                />
            </div>
            
            <div className="space-y-3">
                <label className="text-lg font-semibold text-gray-300">
                    上传截图 (可选)
                </label>
                {!imageFile ? (
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex flex-col items-center justify-center border-2 border-dashed border-gray-600 rounded-md p-6 text-gray-400 hover:border-indigo-500 hover:text-indigo-400 transition duration-200"
                    >
                        <ImageIcon className="w-8 h-8 mb-2" />
                        <span>点击、拖拽或粘贴图片到此</span>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/*"
                            className="hidden"
                        />
                    </button>
                ) : (
                    <div className="relative w-full p-2 border border-gray-600 rounded-md bg-gray-900">
                        <img
                            src={URL.createObjectURL(imageFile)}
                            alt="Preview"
                            className="max-h-32 w-auto rounded-md mx-auto"
                        />
                        <button
                            onClick={handleImageRemove}
                            className="absolute top-2 right-2 p-1.5 bg-gray-800 rounded-full text-gray-400 hover:bg-red-500 hover:text-white transition-all duration-200"
                        >
                            <TrashIcon className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
            
            <div>
                {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
                <div className="flex items-center gap-3">
                    <button
                        onClick={onGenerate}
                        disabled={isGenerateDisabled}
                        className="w-full flex items-center justify-center bg-indigo-600 text-white font-bold py-3 px-4 rounded-md hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition duration-200"
                    >
                        {isLoading ? (
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            <MagicWandIcon className="w-5 h-5 mr-2" />
                        )}
                        <span>{isLoading ? '生成中...' : '生成界面'}</span>
                    </button>
                     <button
                        onClick={onRestart}
                        disabled={isLoading}
                        aria-label="重新开始"
                        title="重新开始"
                        className="flex-shrink-0 p-3 bg-gray-700 text-gray-300 rounded-md hover:bg-gray-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
                    >
                        <RestartIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};