export type Stop = { id: string; asset: string; title: string; text: string; tech: string[] }

/** Order here is the order of the buildings along the road. */
export const STOPS: Stop[] = [
  { id: 'gohighlevel', asset: 'ghl', title: 'GoHighLevel', text: 'I set up the CRM so every call, form and message lands in one place and gets a follow-up.', tech: ['GoHighLevel', 'Workflows', 'Pipelines', 'Calendars', 'CRM'] },
  { id: 'ai', asset: 'ai', title: 'AI agents', text: 'Voice agents and chatbots that answer common questions, take details and hand over to a person when they should.', tech: ['Claude API', 'OpenAI API', 'Gemini API', 'Voice agents', 'Chatbots', 'Pinecone'] },
  { id: 'messaging', asset: 'text', title: 'Texts and email', text: 'A2P registration, consent wording and opt-outs, so your messages are allowed to arrive.', tech: ['A2P', 'SMS', 'WhatsApp API', 'Email'] },
  { id: 'automation', asset: 'auto', title: 'Automation', text: 'I connect the tools you already pay for, so nobody has to copy data between them.', tech: ['n8n', 'Webhooks', 'REST APIs', 'Apollo', 'Web scraping', 'Stripe', 'Socket.io'] },
  { id: 'code', asset: 'code', title: 'Custom code', text: 'When a ready-made tool can’t do the job, I write the missing part: web apps, desktop apps and the servers behind them.', tech: ['React', 'Next.js', 'TypeScript', 'Node.js', 'NestJS', 'Express', 'JavaScript', 'Python', 'Tailwind'] },
  { id: 'data', asset: 'data', title: 'Data and hosting', text: 'Databases and dashboards that show what came in and what still needs you, plus the hosting they run on.', tech: ['MongoDB', 'Mongoose', 'Supabase', 'AWS', 'Docker'] },
]
