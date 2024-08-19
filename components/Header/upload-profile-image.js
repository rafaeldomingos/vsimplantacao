// pages/api/upload-profile-image.js
import fs from 'fs';
import path from 'path';

export default function handler(req, res) {
  if (req.method === 'POST') {
    const email = req.body.get('email');
    const file = req.body.get('profileImage');

    const uploadDir = path.join(process.cwd(), '/public/images/profiles');

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, `${email}.jpg`);
    
    // Converte o Blob em Buffer
    const reader = new FileReader();
    reader.onload = function() {
      const buffer = Buffer.from(new Uint8Array(reader.result));
      
      fs.writeFile(filePath, buffer, (err) => {
        if (err) {
          console.error('Erro ao salvar a imagem:', err);
          return res.status(500).json({ error: 'Erro ao salvar a imagem' });
        }

        res.status(200).json({ message: 'Imagem de perfil salva com sucesso' });
      });
    };
    reader.readAsArrayBuffer(file);
  } else {
    res.status(405).json({ message: 'Método não permitido' });
  }
}
