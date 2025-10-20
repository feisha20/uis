import React, { useState, useCallback } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { PreviewPanel } from './components/PreviewPanel';
import { Header } from './components/Header';
import { generateUI } from './services/geminiService';
import { ApiKeyModal } from './components/ApiKeyModal';

const App: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [generatedHtml, setGeneratedHtml] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

    const handleGenerate = useCallback(async () => {
        const apiKey = localStorage.getItem('gemini-api-key');
        if (!apiKey || apiKey.trim() === '') {
            setError('请点击右上角的钥匙图标，配置您的 API Key。');
            setIsApiKeyModalOpen(true);
            return;
        }

        if (!prompt && !imageFile) {
            setError('请输入需求描述或上传截图。');
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedHtml('');

        try {
            const html = await generateUI(prompt, imageFile);
            setGeneratedHtml(html);
        } catch (err) {
            console.error(err);
            if (err instanceof Error && err.message.includes("API Key not set")) {
                 setError('请点击右上角的钥匙图标，配置您的 API Key。');
                 setIsApiKeyModalOpen(true);
            } else {
                 setError('生成失败，请检查您的 API Key 是否有效或稍后再试。');
            }
        } finally {
            setIsLoading(false);
        }
    }, [prompt, imageFile]);

    const handleRestart = useCallback(() => {
        setPrompt('');
        setImageFile(null);
        setGeneratedHtml('');
        setError(null);
    }, []);

    const handleSaveApiKey = (key: string) => {
        localStorage.setItem('gemini-api-key', key);
        setIsApiKeyModalOpen(false);
        if (error && error.includes('API Key')) {
            setError(null);
        }
    };


    return (
        <div className="min-h-screen bg-gray-50 text-gray-800 font-sans flex flex-col">
            <Header />
            <main className="flex-grow grid grid-cols-1 md:grid-cols-4 gap-4 p-4 lg:p-6">
                <div className="md:col-span-1">
                    <ControlPanel
                        prompt={prompt}
                        setPrompt={setPrompt}
                        imageFile={imageFile}
                        setImageFile={setImageFile}
                        onGenerate={handleGenerate}
                        onRestart={handleRestart}
                        isLoading={isLoading}
                        error={error}
                        onApiKeyClick={() => setIsApiKeyModalOpen(true)}
                    />
                </div>
                <div className="md:col-span-3">
                    <PreviewPanel
                        htmlContent={generatedHtml}
                        isLoading={isLoading}
                    />
                </div>
            </main>
            <ApiKeyModal 
                isOpen={isApiKeyModalOpen}
                onClose={() => setIsApiKeyModalOpen(false)}
                onSave={handleSaveApiKey}
            />
        </div>
    );
};

export default App;
