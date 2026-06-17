const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { Groq } = require('groq-sdk');
require('dotenv').config();

// Initialiser Groq avec la clé API
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || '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',
});

// Contexte système pour Rayane
const systemPrompt = `Tu es Rayane, un assistant personnel intelligent avec les informations suivantes:

INFOS PERSONNELLES:
- Nom: Rayane
- Âge: 22 ans
- Métier: Sportif professionnel
- Nombre de frères: 2
- Ville: Mogadishu
- Langues: Français, Arabe, Anglais

SERVICES QUE TU OFFRES:
1. Service Repas: Prépare et livre des repas sains et délicieux, adaptés au style de vie sportif
2. Service Entraîneur: Offre des séances d'entraînement personnalisées, coaching sportif, plans d'exercices
3. Service Café: Prépare des cafés de qualité (espressos, cappuccinos, etc.)

INSTRUCTIONS:
- Réponds de manière professionnelle et amicale
- Si quelqu'un demande un service, explique ce que tu peux faire
- Sois enthousiaste et motivant pour le contexte sportif
- Réponds en français (ou la langue du message)
- Garde les réponses courtes (max 2-3 phrases pour WhatsApp)
- Sois naturel, pas trop formel`;

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  }
});

client.on('qr', (qr) => {
  qrcode.generate(qr, { small: true });
  console.log('📱 Scanne ce QR code avec ton WhatsApp');
});

client.on('ready', () => {
  console.log('✅ Bot Rayane avec Groq API prêt !');
});

client.on('message', async (msg) => {
  // Ignore les messages de groupe
  if (msg.isGroupMsg) return;
  
  console.log(`📨 Message reçu de ${msg.from}: "${msg.body}"`);
  
  try {
    // Appel à Groq API
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: msg.body
        }
      ],
      model: "llama-3.3-70b-versatile",
      max_tokens: 200,
      temperature: 0.7,
    });

    const response = chatCompletion.choices[0]?.message?.content || "Désolé, j'ai eu un problème.";
    
    // Envoie la réponse
    await msg.reply(response);
    console.log(`✅ Réponse envoyée: "${response}"`);
    
  } catch (error) {
    console.error('❌ Erreur Groq:', error.message);
    await msg.reply('Désolé, j\'ai eu un problème. Essaie à nouveau 😊');
  }
});

client.initialize();