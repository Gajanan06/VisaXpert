const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Retry requests when Gemini is temporarily unavailable
const callWithRetry = async (fn, retries = 3, delay = 2000) => {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      const is503 =
        error?.status === 503 ||
        error?.message?.includes("503");

      if (is503 && i < retries - 1) {
        console.warn(
          `AI Service busy (503). Retrying in ${
            delay / 1000
          }s... (Attempt ${i + 1}/${retries})`
        );

        await new Promise((resolve) =>
          setTimeout(resolve, delay)
        );

        delay *= 2;
      } else {
        throw error;
      }
    }
  }
};

const analyzeApplication = async (application) => {
  const prompt = `
You are assisting a visa application administrator.

Analyze the following visa application information.

Your role is ONLY to provide a risk-screening assessment.
Do NOT make a final visa approval or rejection decision.

Consider:
- Missing or incomplete information
- Potential inconsistencies between sections
- Security declaration answers
- Passport information
- General application completeness

Do not assume criminality, fraud, or wrongdoing from missing information.
Do not invent facts that are not present.

Return:
- riskScore: integer from 0 to 100
- riskLevel:
  - Low for 0-30
  - Medium for 31-60
  - High for 61-100
- summary: short explanation of the main factors

Application:

${JSON.stringify(
  {
    personalDetails: application.personalDetails,
    passportDetails: application.passportDetails,
    addressDetails: application.addressDetails,
    securityDeclaration:
      application.securityDeclaration,
  },
  null,
  2
)}
`;

  // Current Gemini models
  const models = [
    "gemini-3.6-flash",
    "gemini-3.1-pro-preview",
  ];

  let lastError = null;

  for (const model of models) {
    try {
      console.log(`Trying Gemini model: ${model}`);

      return await callWithRetry(async () => {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,

          config: {
            responseMimeType: "application/json",

            responseSchema: {
              type: "object",

              properties: {
                riskScore: {
                  type: "integer",
                  minimum: 0,
                  maximum: 100,
                },

                riskLevel: {
                  type: "string",
                  enum: ["Low", "Medium", "High"],
                },

                summary: {
                  type: "string",
                },
              },

              required: [
                "riskScore",
                "riskLevel",
                "summary",
              ],
            },
          },
        });

        return JSON.parse(response.text);
      });
    } catch (error) {
      console.warn(
        `Failed using model ${model}:`,
        error.message
      );

      lastError = error;
    }
  }

  throw lastError;
};

module.exports = {
  analyzeApplication,
};