import React from 'react';
import { KeyIcon } from './icons/KeyIcon';

interface HeaderProps {
    onApiKeyClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onApiKeyClick }) => {
    return (
        <header className="relative p-4 lg:p-6 border-b border-gray-700 text-center">
             <div className="text-center">
                <h1 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-500">
                    AI 界面生成器
                </h1>
                <p className="text-gray-400 mt-2 text-sm sm:text-base">
                    输入您的需求或上传截图，让 AI 为您创造界面
                </p>
            </div>
            <button 
                onClick={onApiKeyClick}
                className="absolute top-1/2 right-4 lg:right-6 -translate-y-1/2 p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors"
                aria-label="设置 API Key"
                title="设置 API Key"
            >
                <KeyIcon className="w-6 h-6" />
            </button>
        </header>
    );
};
