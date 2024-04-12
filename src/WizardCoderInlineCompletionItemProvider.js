import * as vscode from "vscode";
import fetch from 'node-fetch';

export class WizardCoderInlineCompletionItemProvider {
    constructor() {
        this.debounceTimeout = null;
        this.debounceTimeInMilliseconds = 1500;
    }

    provideInlineCompletionItems(document, position) {
        if (this.debounceTimeout) {
            clearTimeout(this.debounceTimeout);
        }

        return new Promise( (resolve) => {
            this.debounceTimeout = setTimeout(async () => {
                const completionItems = await this.fetchCompletionItems(document, position);
                resolve({ items: completionItems });
            }, this.debounceTimeInMilliseconds);
        });
    }

    async fetchCompletionItems(document, position) {
        const contextWindow = 500;
        const editor = vscode.window.activeTextEditor;
        let textAboveCursor = document.getText(new vscode.Range(new vscode.Position(0, 0), position));
        let wordsAbove = textAboveCursor.split(/\s+/);
        if (wordsAbove.length > contextWindow) {
            wordsAbove = wordsAbove.slice(wordsAbove.length - contextWindow);
        }
        textAboveCursor = wordsAbove.join(' ');

        let textBelowCursor = document.getText(new vscode.Range(position, new vscode.Position(document.lineCount, document.lineAt(document.lineCount - 1).range.end.character)));
        let wordsBelow = textBelowCursor.split(/\s+/);
        if (wordsBelow.length > contextWindow) {
            wordsBelow = wordsBelow.slice(0, contextWindow);
        }

        textBelowCursor = wordsBelow.join(' ');

        //const prompt = `<fim_prefix>${textAboveCursor}<fim_suffix>${textBelowCursor}<fim_middle>`;
        if (!textAboveCursor){
            return;
        }

        const prompt = textAboveCursor;
        const completionItems = [];

        const API_URL = "http://localhost:6000/api/prediction";
        const requestOptions = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                prompt: prompt,
                max_new_tokens: 1000,
            }),
        };

        try {
            
            const response = await fetch(API_URL, requestOptions);
            const json = await response.json();
            const predictions = json.results.trim();
            const completionRange = new vscode.Range(position, position.translate(0,predictions.length));
            completionItems.push({
                insertText: predictions,
                range: completionRange
            });
            

            
        } catch (err) {
            console.error('Error while calling AI API:', err);
        }

        return completionItems;
    }
}
//module.exports = WizardCoderInlineCompletionItemProvider;
