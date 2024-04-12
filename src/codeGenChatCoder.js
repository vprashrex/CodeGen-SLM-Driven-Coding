import * as vscode from "vscode";
import fetch from 'node-fetch';

export const chatwithCodegenCoder = (
    webViewProvider // Adjust the type as per your needs
) => {
    return async () => {
        if (!webViewProvider) {
            vscode.window.showErrorMessage("Webview is not available.");
            return;
        }
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            return;
        }
        const selectedText = editor.document.getText(editor.selection);
        const textForQuery = selectedText ? selectedText : "";

        const customQuery = await vscode.window.showInputBox({
            prompt: "Enter your custom query",
        });

        if (!customQuery) {
            return;
        }

        const query = `${customQuery} : ${textForQuery}`;
        vscode.window.showInformationMessage("Calling CodeGen API...");

        const API_URL = 'http://localhost:6000/api'; 
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                prompt: query,
                max_new_tokens: 1000,
            }),
        };
     
        try {
            const response = await fetch(API_URL, requestOptions);

            const reader = response.body;
            let partialResponse = '';

            webViewProvider.sendMessageToWebView({
                type: "addResponse",
                value: ""
            });

            reader.on('data', chunk => {
                partialResponse += chunk;
                const lines = partialResponse.split('\n');
                
                if (lines.length > 1) {
                    const lastLine = lines.pop();
                    partialResponse = lastLine;
                    
                    lines.forEach(line => {
                        webViewProvider.sendMessageToWebView({
                            type: "updateResponse",
                            value: line + "\n"
                        });
                    });
                }
            });
            
            reader.on('end', () => {
                if (partialResponse) {
                    webViewProvider.sendMessageToWebView({
                        type: "updateResponse",
                        value: partialResponse
                    });
                }
            });
            

            
            
        } catch (error) {
            console.error("Error fetching response:", error);
        }
    };
};
