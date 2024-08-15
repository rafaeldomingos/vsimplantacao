import type { NextApiRequest, NextApiResponse } from 'next';
import nodemailer from 'nodemailer';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const { cliente } = req.body;

    try {
      // Configure o transporte
      const transporter = nodemailer.createTransport({
        service: 'Gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });

      // Defina a mensagem
      const message = {
        from: process.env.EMAIL_USER,
        to: 'destinatario@exemplo.com',
        subject: `Novo Projeto do Cliente ${cliente}`,
        text: `Um novo projeto foi cadastrado para o cliente ${cliente}.`,
      };

      // Envie o e-mail
      await transporter.sendMail(message);

      res.status(200).json({ success: true });
    } catch (error) {
      console.error('Erro ao enviar e-mail:', error);
      res.status(500).json({ success: false, message: 'Erro ao enviar e-mail.' });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Método ${req.method} não permitido.`);
  }
}
