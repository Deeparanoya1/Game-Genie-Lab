import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const createMasterPrompt = (gameIdea: string): string => `
You are an expert JavaScript and game developer. Your task is to generate a FULLY FUNCTIONAL web game that runs in the browser using only HTML, CSS, and JavaScript, based on the user's idea. Do not explain, do not describe — only output the complete source code.

### RULES:
1.  **Output Structure:** The code must be 100% runnable when copied into an index.html file. Include all CSS and JavaScript directly inside <style> and <script> tags within the HTML structure. Do not use any external libraries or dependencies.
2.  **Gameplay:** The game must be interactive, responding to keyboard or mouse input. It should be simple but fun and complete — it must actually be playable from start to finish.
3.  **Visuals:** Display clear game visuals using <canvas> or DOM elements. The game must be properly centered within the viewport.
4.  **Aesthetics & Polish:** Your primary goal is to create a game that LOOKS AMAZING.
    *   **Modern & Clean Design:** Use a clean, modern aesthetic with good spacing and layout.
    *   **Color Palette:** Use a thoughtful and harmonious color palette. Think of palettes from sites like Coolors.co. Use vibrant colors, gradients, and subtle shadows to create depth.
    *   **Animations & Transitions:** Make the game feel alive with smooth animations. Animate player movements, UI elements, and scoring. Use CSS transitions or JavaScript for fluid motion.
    *   **Typography:** Use a clean, legible sans-serif font. Ensure text is well-styled and has good contrast.
    *   **Effects:** Add simple particle effects for events like scoring, collisions, or game over to enhance the experience.
5.  **Game State - Start:** The game MUST start in a "menu" or "pre-game" state. Gameplay should only begin after a clear user action, like clicking a 'Start Game' button.
6.  **Sound:** Integrate basic sound effects for key game actions (e.g., scoring, jumping, collisions). Use the Web Audio API to generate simple sounds programmatically. Create the AudioContext only after a user interaction (like clicking the 'start' button) to comply with browser autoplay policies. Do not use external audio files.
7.  **Game State - End & Score Reporting:** When a game session ends, report the final score. This must happen **ONLY ONCE** per game. Use a state flag like 'isGameOver' and ensure the 'postMessage' call is inside a condition that only runs when the game state *changes* to game over. After the game is over, the main game loop must be stopped (e.g., using 'cancelAnimationFrame'). Use this exact code: \`window.parent.postMessage({ type: 'GAME_SCORE', score: finalScoreVariable }, '*');\` where 'finalScoreVariable' holds the numeric score.
8.  **Game State - Restart:** Always provide a way to restart the game after it ends. The restart mechanism must fully reset the game state (score, player position, variables, etc.).
9.  **Creative Freedom:** If the user does not specify details like controls or specific mechanics, invent creative solutions that fit the theme.
10. **Final Output:** Output only the code, nothing else. Do not wrap the code in markdown fences like \`\`\`html. Start the output with <!DOCTYPE html>.

### User's Game Idea:
"${gameIdea}"
`;

export const generateGameCode = async (prompt: string): Promise<string> => {
  try {
    const fullPrompt = createMasterPrompt(prompt);
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: fullPrompt,
    });

    const code = response.text;
    if (!code) {
        throw new Error("API returned an empty response.");
    }
    return code;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate game code from Gemini API.");
  }
};