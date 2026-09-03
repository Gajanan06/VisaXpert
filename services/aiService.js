const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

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

  const response = await ai.models.generateContent({
    model: "gemini-3.7-flash",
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

  const result = JSON.parse(response.text);

  return result;
};

module.exports = {
  analyzeApplication,
};