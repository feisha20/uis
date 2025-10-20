import { GoogleGenAI } from "@google/genai";

const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result.split(',')[1]);
            } else {
                resolve('');
            }
        };
        reader.readAsDataURL(file);
    });

    return {
        inlineData: {
            data: await base64EncodedDataPromise,
            mimeType: file.type,
        },
    };
};

const getApiKey = (): string => {
    const key = localStorage.getItem('gemini-api-key');
    if (!key || key.trim() === '') {
        throw new Error("API Key not set.");
    }
    return key;
}

export const generateUI = async (prompt: string, imageFile: File | null): Promise<string> => {
    const apiKey = getApiKey();
    const ai = new GoogleGenAI({ apiKey });
    
    const systemPrompt = `
      你是一个专精于 React 和 Tailwind CSS 的顶尖前端开发专家。
      你的任务是根据用户的文字描述和/或截图，创建一个独立的、自包含的 HTML 文件。

      **硬性要求:**
      1.  **只返回 HTML 代码:** 你的整个响应内容必须 **仅仅是** HTML 代码。不要包含任何解释、注释、Markdown 标记 (比如 \`\`\`html) 或者任何非 HTML 的文本。
      2.  **包含 Tailwind CSS CDN:** HTML 文件必须在 \`<head>\` 标签内包含 Tailwind CSS 的 CDN 脚本: \`<script src="https://cdn.tailwindcss.com"></script>\`.
      3.  **使用中文:** 如果生成的界面中包含任何文本内容（如按钮、标题、标签），必须使用中文。
      4.  **响应式和美观:** 设计应是现代、简洁且具有响应性的，并确保在移动设备和桌面设备上都有良好的视觉效果。
      5.  **代码质量:** 生成的代码应该是干净、语义化的 HTML。
    `;

    const parts: any[] = [{ text: systemPrompt }];

    if (prompt) {
        parts.push({ text: `文字需求: ${prompt}` });
    }

    if (imageFile) {
        const imagePart = await fileToGenerativePart(imageFile);
        parts.push(imagePart);
        if(!prompt) {
            parts.push({ text: '请根据这张截图生成对应的HTML界面。' });
        }
    }
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ parts: parts }],
        });

        const text = response.text.trim();
        
        // Clean up the response to ensure it's pure HTML
        if (text.startsWith('```html')) {
            return text.substring(7, text.length - 3).trim();
        }
        if (text.startsWith('```')) {
             return text.substring(3, text.length - 3).trim();
        }
        return text;

    } catch (error) {
        console.error("Error generating UI with Gemini:", error);
        throw error;
    }
};
