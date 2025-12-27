
import { GoogleGenAI } from "@google/genai";
import { EmailConfig } from "../types";

export const generateProfessionalEmail = async (
  config: EmailConfig, 
  category: string, 
  customPrompt?: string,
  referenceImage?: { data: string; mimeType: string }
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const baseInstructions = `You are an expert Email Developer. Create a high-end, RESPONSIVE, table-based HTML email template.
  
  CRITICAL IMAGE INSTRUCTIONS:
  1. Wrap the entire banner table row in <!-- BANNER_START --> and <!-- BANNER_END --> comments.
  2. Inside that block, use "BANNER_IMAGE_HERE" as the src. Use width="${config.bannerWidth}" and height="${config.bannerHeight}" attributes.
  3. Wrap the logo table row/container in <!-- LOGO_START --> and <!-- LOGO_END --> comments.
  4. Inside that block, use "LOGO_IMAGE_HERE" as the src.
  5. If these placeholders are replaced with empty strings, the entire commented block should be removable.

  HTML STRUCTURE RULES:
  - Use <table>, <tr>, <td> ONLY. No <div> for layout.
  - All CSS MUST be inlined.
  - Heading must be <h1> or <h2> with clear spacing.
  - CTA Button: Use a centered table cell with background-color: ${config.primaryColor}, border-radius, and padding. The <a> tag inside should be display: block.
  - Max container width: 600px.
  - Responsive: Use @media (max-width: 600px) { .full-width { width: 100% !important; height: auto !important; } }`;

  const inputContext = `
  Context Data:
  - Heading: ${config.heading}
  - Message: ${config.body}
  - Button Label: ${config.ctaText}
  - Button Link: ${config.ctaLink}
  - Theme Color: ${config.primaryColor}
  - Font Stack: ${config.fontFamily}
  - Use Case Category: ${category}
  `;

  const promptText = customPrompt 
    ? `${baseInstructions}\n\nUSER SPECIFIC REQUEST: ${customPrompt}\n\nPlease prioritize the user's specific request while using the following context data where it fits: ${inputContext}\n\nReturn ONLY the final HTML code.`
    : `${baseInstructions}\n\nStandard Template Generation Instructions:\n${inputContext}\n\nReturn ONLY the final HTML code.`;

  const parts: any[] = [{ text: promptText }];

  if (referenceImage) {
    // Strip the data:image/png;base64, prefix if it exists
    const base64Data = referenceImage.data.includes(',') 
      ? referenceImage.data.split(',')[1] 
      : referenceImage.data;

    parts.push({
      inlineData: {
        data: base64Data,
        mimeType: referenceImage.mimeType
      }
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        temperature: customPrompt ? 0.7 : 0.1,
      }
    });

    let html = response.text || '';
    html = html.replace(/```html/g, '').replace(/```/g, '').trim();
    return html;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Generation failed. Please check your API key.");
  }
};
