import * as vscode from "vscode";
import fetch from 'node-fetch';

export const autocompleteWithCodegen = () => {
    return async () => {

        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            return;
        }
        const selectedText = editor.document.getText(editor.selection);
        const textForQuery = selectedText ? selectedText : "";

        if (!textForQuery){
            return;
        }

        vscode.window.showInformationMessage("Calling AutoComplete CodeGen API...");
        const API_URL = 'http://localhost:6000/api/autocomplete'; 
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                prompt: textForQuery,
                max_new_tokens: 1000,
            }),
        };
        
        
        try {
            const response = await fetch(API_URL, requestOptions);
            const reader = response.body;
            let partialResponse = '';
            reader.on('data', chunk => {
                partialResponse += chunk;
                const lines = partialResponse.split('\n');
                
                if (lines.length > 1) {
                    const lastLine = lines.pop();
                    partialResponse = lastLine;
                    
                    lines.forEach(line => {
                        
                        editor.edit(editBuilder => {
                            editBuilder.insert(
                                editor.document.lineAt(editor.document.lineCount - 1).range.end,line + '\n'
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
