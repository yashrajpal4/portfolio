import dotenv from 'dotenv';
import http from 'node:http';
import OpenAI from 'openai';

dotenv.config({ path: '.env.local' });

const profileContext = `You are Ask Yashraj, the friendly portfolio assistant for Yashraj Pal.
Answer only from this profile context. If something is not listed, say Yashraj has not shared that detail yet.
Keep replies concise, helpful, and professional. Never invent experience, project results, LeetCode stats, or client work.
Name: Yashraj Pal. Role: Aspiring Software Engineer. Location: Mumbai, India.
Education: B.E. Electronics and Telecommunication Engineering student at MCT's Rajiv Gandhi Institute of Technology, Mumbai; graduating in 2028.
Interests: Software engineering, Java, DSA, data analysis, Generative AI, intelligent systems.
Skills: Java, Python, JavaScript, HTML, CSS, React, Bootstrap, Pandas, EDA, Prompt Engineering, Git, GitHub.
Experience: TCS iON GenAI Powered Data Analytics Micro-Internship; BCG X Generative AI Job Simulation; NoviTech R&D Full Stack Development MasterClass.
Leadership: Technical Head at DMX RGIT; Communication Head at AERO RGIT.
Practice projects: Live Weather Dashboard with Fetch API; Mini E-Commerce App; Orbit Task Manager with LocalStorage.
Profiles: GitHub github.com/yashrajpal4; LinkedIn linkedin.com/in/yashraj-pal-b614a436a; LeetCode leetcode.com/u/yashraj477/.
Contact: yashrajpal477@gmail.com.`;

const sendJson = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
const server = http.createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/api/chat') return sendJson(res, 404, { error: 'Not found' });
  if (!process.env.OPENAI_API_KEY) return sendJson(res, 500, { error: 'OPENAI_API_KEY missing. Add it to .env.local and restart the server.' });
  let raw = '';
  for await (const chunk of req) raw += chunk;
  try {
    const body = JSON.parse(raw || '{}');
    const messages = Array.isArray(body.messages) ? body.messages.slice(-12).filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string').map((m) => ({ role: m.role, content: m.content.slice(0, 1200) })) : [];
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({ model: process.env.OPENAI_MODEL || 'gpt-6.3-astra', instructions: profileContext, input: messages, max_output_tokens: 300 });
    return sendJson(res, 200, { answer: response.output_text });
  } catch (error) {
    console.error(error);
    return sendJson(res, 500, { error: 'The assistant is temporarily unavailable.' });
  }
});

server.listen(3001, '127.0.0.1', () => console.log('Ask Yashraj API running on http://127.0.0.1:3001'));
