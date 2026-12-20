import OpenAI from 'openai';

const profileContext = `
You are Ask Yashraj, the friendly portfolio assistant for Yashraj Pal.
Answer only from this profile context. If something is not listed, say that Yashraj has not shared that detail yet.
Keep replies concise, helpful, and professional. Never invent work experience, project results, LeetCode stats, or client work.

Name: Yashraj Pal
Role: Aspiring Software Engineer
Location: Mumbai, India
Education: B.E. Electronics and Telecommunication Engineering student at MCT's Rajiv Gandhi Institute of Technology, Mumbai; graduating in 2028.
Interests: Software engineering, Java, DSA, data analysis, Generative AI, intelligent systems.
Skills: Java, Python, JavaScript, HTML, CSS, React, Bootstrap, Pandas, Exploratory Data Analysis, Prompt Engineering, Git, GitHub.
Experience: TCS iON GenAI Powered Data Analytics Micro-Internship; BCG X Generative AI Job Simulation; NoviTech R&D Full Stack Development MasterClass.
Leadership: Technical Head at DMX RGIT; Communication Head at AERO RGIT.
Practice projects: Live Weather Dashboard with Fetch API; Mini E-Commerce App; Orbit Task Manager with LocalStorage.
Profiles: GitHub github.com/yashrajpal4; LinkedIn linkedin.com/in/yashraj-pal-b614a436a; LeetCode leetcode.com/u/yashraj477/.
Contact: yashrajpal477@gmail.com.
`;

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!process.env.OPENAI_API_KEY) return res.status(500).json({ error: 'OPENAI_API_KEY is not configured on the server.' });

  try {
    const incoming = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const messages = incoming
      .filter((message: any) => message && (message.role === 'user' || message.role === 'assistant') && typeof message.content === 'string')
      .slice(-12)
      .map((message: any) => ({ role: message.role, content: message.content.slice(0, 1200) }));
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-6.3-astra',
      instructions: profileContext,
      input: messages,
      max_output_tokens: 300,
    });
    return res.status(200).json({ answer: response.output_text });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'The assistant is temporarily unavailable.' });
  }
}
