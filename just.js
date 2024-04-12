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
        
        const API_URL = 'http://localhost:5000/api/'; 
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
            let count = 0;
            const prefix =  query.toLocaleLowerCase().includes("python") ? "#" : "//";
            reader.on('data', chunk => {
                partialResponse += chunk;
                const lines = partialResponse.split('\n');
                
                if (lines.length > 1) {
                    const lastLine = lines.pop();
                    partialResponse = lastLine;
                    
                    lines.forEach(line => {
                        if (line.includes("```") && count === 0){
                            count = 1;
                        }
                        else if (line.includes("```") && count === 1){
                            count = 0;
                        }            

                        editor.edit(editBuilder => {
                            editBuilder.insert(
                                editor.document.lineAt(editor.document.lineCount - 1).range.end,
                                count === 1 ? line + '\n' : prefix + line + "\n"
                            );
                        });
                    });
                }
            });
            
            reader.on('end', () => {
                if (partialResponse) {
                    editor.edit(editBuilder => {
                        editBuilder.insert(
                            editor.document.lineAt(editor.document.lineCount - 1).range.end,
                            partialResponse
                        );
                    });
                }
            });
             
        } catch (error) {
            console.error("Error fetching response:", error);
        }
    };
};
