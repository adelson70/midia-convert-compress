import type { Locale } from '@/i18n/config';
import { resolveToolId } from '@/features/media/conversion-matrix';
import { convertToolContent } from '@/features/media/convert-content';
import { parseConvertToolId } from '@/features/media/types';

export interface ToolContentBlock {
  readonly intro: string;
  readonly steps: readonly { title: string; body: string }[];
  readonly benefits: readonly string[];
  readonly faq: readonly { question: string; answer: string }[];
}

const CONTENT: Record<string, Record<Locale, ToolContentBlock>> = {
  'png-to-jpg': {
    en: {
      intro:
        'Turn PNG files into JPG without uploading them anywhere. MidiaTools draws your image on a canvas and exports JPEG — ideal for photos and smaller file sizes when transparency is not needed.',
      steps: [
        {
          title: 'Choose your PNG',
          body: 'Drag and drop or click to select a .png file from your device.',
        },
        {
          title: 'Set quality',
          body: 'Pick a JPEG quality between 60 and 100. Higher values keep more detail.',
        },
        {
          title: 'Download JPG',
          body: 'Save the converted file instantly. Processing stays in your browser.',
        },
      ],
      benefits: [
        'No account or watermark',
        'Works offline after the page loads',
        'Smaller files for web and email when alpha channel is not required',
      ],
      faq: [
        {
          question: 'Is PNG to JPG conversion free?',
          answer: 'Yes. MidiaTools is free and runs entirely in your browser.',
        },
        {
          question: 'Are my images uploaded?',
          answer: 'No. Files never leave your device.',
        },
        {
          question: 'Will transparency be preserved?',
          answer: 'JPG does not support transparency. Transparent areas become a solid background (white by default).',
        },
        {
          question: 'What is the maximum file size?',
          answer:
            'MidiaTools does not impose a file size cap. Very large images may be slow or fail only because of your browser or device memory — not a server limit.',
        },
      ],
    },
    'pt-BR': {
      intro:
        'Transforme PNG em JPG sem enviar arquivos para lugar nenhum. O MidiaTools desenha a imagem em um canvas e exporta JPEG — ideal para fotos e arquivos menores quando transparência não é necessária.',
      steps: [
        {
          title: 'Escolha o PNG',
          body: 'Arraste e solte ou clique para selecionar um arquivo .png do seu dispositivo.',
        },
        {
          title: 'Defina a qualidade',
          body: 'Escolha uma qualidade JPEG entre 60 e 100. Valores maiores preservam mais detalhes.',
        },
        {
          title: 'Baixe o JPG',
          body: 'Salve o arquivo convertido na hora. O processamento fica no navegador.',
        },
      ],
      benefits: [
        'Sem cadastro ou marca d’água',
        'Funciona offline depois que a página carrega',
        'Arquivos menores para web e e-mail quando não precisa de transparência',
      ],
      faq: [
        {
          question: 'A conversão PNG para JPG é grátis?',
          answer: 'Sim. O MidiaTools é gratuito e roda inteiramente no navegador.',
        },
        {
          question: 'Minhas imagens são enviadas?',
          answer: 'Não. Os arquivos nunca saem do seu dispositivo.',
        },
        {
          question: 'A transparência é mantida?',
          answer: 'JPG não suporta transparência. Áreas transparentes viram fundo sólido (branco por padrão).',
        },
        {
          question: 'Qual o tamanho máximo?',
          answer: 'Imagens muito grandes podem ficar lentas ou falhar por limite de memória do navegador.',
        },
      ],
    },
  },
  'jpg-to-webp': {
    en: {
      intro:
        'Convert JPG or JPEG to WebP locally for smaller files and faster pages. WebP is widely supported in modern browsers.',
      steps: [
        { title: 'Select JPG', body: 'Upload a .jpg or .jpeg file from your computer or phone.' },
        { title: 'Adjust quality', body: 'Choose WebP quality. Around 80 is a good balance for photos.' },
        { title: 'Save WebP', body: 'Download the new file — no server involved.' },
      ],
      benefits: [
        'Often 25–35% smaller than JPEG at similar visual quality',
        'Private: nothing is sent over the network',
        'Great for websites and apps that support WebP',
      ],
      faq: [
        {
          question: 'Why convert JPG to WebP?',
          answer: 'WebP typically produces smaller files than JPEG, which helps page speed and storage.',
        },
        {
          question: 'Do you store my photos?',
          answer: 'No. Conversion happens on your device only.',
        },
        {
          question: 'Can I convert PNG here?',
          answer: 'Use our PNG to JPG tool first, or try the image compressor for other formats supported by your browser.',
        },
      ],
    },
    'pt-BR': {
      intro:
        'Converta JPG ou JPEG para WebP no seu dispositivo para arquivos menores e páginas mais rápidas. WebP é amplamente suportado em navegadores modernos.',
      steps: [
        { title: 'Selecione o JPG', body: 'Envie um arquivo .jpg ou .jpeg do computador ou celular.' },
        { title: 'Ajuste a qualidade', body: 'Escolha a qualidade WebP. Por volta de 80 costuma ser um bom equilíbrio.' },
        { title: 'Salve o WebP', body: 'Baixe o novo arquivo — sem servidor no meio.' },
      ],
      benefits: [
        'Muitas vezes 25–35% menor que JPEG com qualidade parecida',
        'Privado: nada trafega na rede',
        'Ótimo para sites e apps que suportam WebP',
      ],
      faq: [
        {
          question: 'Por que converter JPG para WebP?',
          answer: 'WebP costuma gerar arquivos menores que JPEG, ajudando velocidade e armazenamento.',
        },
        {
          question: 'Vocês guardam minhas fotos?',
          answer: 'Não. A conversão acontece só no seu dispositivo.',
        },
        {
          question: 'Posso converter PNG aqui?',
          answer: 'Use a ferramenta PNG para JPG ou o compressor de imagem para outros formatos.',
        },
      ],
    },
  },
  'compress-image': {
    en: {
      intro:
        'Shrink image file size by re-encoding with a lower quality setting. Supports common raster formats your browser can decode (JPEG, PNG, WebP).',
      steps: [
        { title: 'Add an image', body: 'Drop any supported image file.' },
        { title: 'Choose target quality', body: 'Lower quality means smaller files. Preview the result before downloading.' },
        { title: 'Download', body: 'Get the optimized file without uploading it anywhere.' },
      ],
      benefits: [
        'Faster sharing and uploads',
        'No limits or paywalls',
        'Full control over quality vs size',
      ],
      faq: [
        {
          question: 'How does online image compression work here?',
          answer: 'We decode the image in the browser and encode it again at your chosen quality using the Canvas API.',
        },
        {
          question: 'Is it safe for sensitive photos?',
          answer: 'Yes — files are not transmitted to MidiaTools servers because there are no upload endpoints.',
        },
        {
          question: 'Will compression always reduce size?',
          answer: 'Usually for photos. Already-optimized PNG or very low-resolution images may not shrink much.',
        },
      ],
    },
    'pt-BR': {
      intro:
        'Diminua o tamanho do arquivo reencodando com qualidade menor. Suporta formatos raster que o navegador decodifica (JPEG, PNG, WebP).',
      steps: [
        { title: 'Adicione uma imagem', body: 'Solte qualquer arquivo de imagem suportado.' },
        { title: 'Escolha a qualidade', body: 'Qualidade menor gera arquivos menores. Veja o resultado antes de baixar.' },
        { title: 'Baixe', body: 'Obtenha o arquivo otimizado sem enviar para servidores.' },
      ],
      benefits: [
        'Compartilhamento e uploads mais rápidos',
        'Sem limites ou planos pagos',
        'Controle total entre qualidade e tamanho',
      ],
      faq: [
        {
          question: 'Como funciona a compressão aqui?',
          answer: 'Decodificamos a imagem no navegador e codificamos de novo na qualidade escolhida com a Canvas API.',
        },
        {
          question: 'É seguro para fotos sensíveis?',
          answer: 'Sim — os arquivos não são transmitidos porque não há upload para servidores.',
        },
        {
          question: 'Sempre reduz o tamanho?',
          answer: 'Em geral para fotos. PNG já otimizado ou imagens muito pequenas podem não encolher muito.',
        },
      ],
    },
  },
  'image-to-pdf': {
    en: {
      intro: 'Combine one or more images into a single PDF without uploading anything. MidiaTools uses pdf-lib in your browser.',
      steps: [
        { title: 'Add images', body: 'Select JPG, PNG or WebP files — order in the list is page order.' },
        { title: 'Create PDF', body: 'Click Create PDF and wait a moment while pages are built locally.' },
        { title: 'Download', body: 'Save the PDF to your device.' },
      ],
      benefits: ['No watermark', 'Multi-image support', 'Private client-side processing'],
      faq: [
        { question: 'Are files uploaded?', answer: 'No. PDF creation happens entirely on your device.' },
        { question: 'Which formats work?', answer: 'PNG, JPEG and most images your browser can decode (WebP is converted automatically).' },
      ],
    },
    'pt-BR': {
      intro: 'Junte uma ou mais imagens em um único PDF sem enviar nada. O MidiaTools usa pdf-lib no seu navegador.',
      steps: [
        { title: 'Adicione imagens', body: 'Selecione JPG, PNG ou WebP — a ordem na lista é a ordem das páginas.' },
        { title: 'Criar PDF', body: 'Clique em Criar PDF e aguarde o processamento local.' },
        { title: 'Baixar', body: 'Salve o PDF no dispositivo.' },
      ],
      benefits: ['Sem marca d’água', 'Várias imagens', 'Processamento privado no cliente'],
      faq: [
        { question: 'Os arquivos são enviados?', answer: 'Não. A criação do PDF ocorre só no seu dispositivo.' },
        { question: 'Quais formatos?', answer: 'PNG, JPEG e imagens que o navegador decodifica (WebP é convertido automaticamente).' },
      ],
    },
  },
  'merge-pdf': {
    en: {
      intro: 'Merge multiple PDF documents into one file locally. Drag files in the order you want them combined.',
      steps: [
        { title: 'Select PDFs', body: 'Add two or more .pdf files.' },
        { title: 'Merge', body: 'Click Merge PDFs to stitch pages together.' },
        { title: 'Download', body: 'Save merged.pdf.' },
      ],
      benefits: ['Free merge tool', 'No page limits imposed by us', 'Files stay private'],
      faq: [
        { question: 'Is there a file limit?', answer: 'Only your browser memory — very large PDFs may be slow.' },
        { question: 'Can I reorder files?', answer: 'Remove and re-add files in the desired order before merging.' },
      ],
    },
    'pt-BR': {
      intro: 'Una vários PDFs em um arquivo localmente. Adicione na ordem desejada.',
      steps: [
        { title: 'Selecione PDFs', body: 'Adicione dois ou mais arquivos .pdf.' },
        { title: 'Unir', body: 'Clique em Unir PDFs.' },
        { title: 'Baixar', body: 'Salve o arquivo combinado.' },
      ],
      benefits: ['Ferramenta grátis', 'Sem limite artificial', 'Arquivos privados'],
      faq: [
        { question: 'Há limite de tamanho?', answer: 'Apenas a memória do navegador — PDFs enormes podem demorar.' },
        { question: 'Posso reordenar?', answer: 'Remova e adicione de novo na ordem certa antes de unir.' },
      ],
    },
  },
  'split-pdf': {
    en: {
      intro: 'Split a PDF into separate files — one PDF per page — packaged in a ZIP download.',
      steps: [
        { title: 'Choose a PDF', body: 'Select a single document.' },
        { title: 'Split', body: 'Each page becomes its own PDF inside a ZIP.' },
        { title: 'Download ZIP', body: 'Extract the ZIP on your computer to access individual pages.' },
      ],
      benefits: ['Fast local split', 'ZIP output', 'No account'],
      faq: [
        { question: 'Why a ZIP?', answer: 'Browsers download one file at a time — a ZIP keeps every page together.' },
      ],
    },
    'pt-BR': {
      intro: 'Divida um PDF em arquivos separados — um PDF por página — em um ZIP para download.',
      steps: [
        { title: 'Escolha o PDF', body: 'Selecione um documento.' },
        { title: 'Dividir', body: 'Cada página vira um PDF dentro do ZIP.' },
        { title: 'Baixar ZIP', body: 'Extraia no computador para acessar as páginas.' },
      ],
      benefits: ['Divisão local rápida', 'Saída em ZIP', 'Sem cadastro'],
      faq: [
        { question: 'Por que ZIP?', answer: 'O navegador baixa um arquivo por vez — o ZIP reúne todas as páginas.' },
      ],
    },
  },
  'pdf-to-images': {
    en: {
      intro: 'Render each PDF page to a PNG image using PDF.js — entirely in the browser.',
      steps: [
        { title: 'Upload PDF', body: 'Select one document.' },
        { title: 'Convert', body: 'Pages render to PNG at 2× scale for clarity.' },
        { title: 'Download ZIP', body: 'All PNGs are packed in a ZIP file.' },
      ],
      benefits: ['High-quality PNG export', 'No cloud conversion', 'Works offline after load'],
      faq: [
        { question: 'Is text selectable in PNG?', answer: 'No — PNG is raster. Use the PDF for editable text.' },
      ],
    },
    'pt-BR': {
      intro: 'Renderize cada página do PDF em PNG com PDF.js — tudo no navegador.',
      steps: [
        { title: 'Envie o PDF', body: 'Selecione um documento.' },
        { title: 'Converter', body: 'Páginas viram PNG em escala 2×.' },
        { title: 'Baixar ZIP', body: 'Todos os PNGs vêm em um ZIP.' },
      ],
      benefits: ['PNG de boa qualidade', 'Sem conversão na nuvem', 'Offline após carregar'],
      faq: [
        { question: 'O texto fica selecionável?', answer: 'Não em PNG — use o PDF original para texto editável.' },
      ],
    },
  },
  'create-zip': {
    en: {
      intro: 'Pack any files into a ZIP archive without uploading them to a server.',
      steps: [
        { title: 'Add files', body: 'Drag one or many files.' },
        { title: 'Create ZIP', body: 'Click Create ZIP.' },
        { title: 'Download', body: 'Save archive.zip.' },
      ],
      benefits: ['Any file type', 'Instant download', 'Private'],
      faq: [{ question: 'Is there encryption?', answer: 'This tool creates standard ZIPs without password protection.' }],
    },
    'pt-BR': {
      intro: 'Empacote arquivos em ZIP sem enviar para servidores.',
      steps: [
        { title: 'Adicione arquivos', body: 'Arraste um ou vários arquivos.' },
        { title: 'Criar ZIP', body: 'Clique em Criar ZIP.' },
        { title: 'Baixar', body: 'Salve o arquivo .zip.' },
      ],
      benefits: ['Qualquer tipo de arquivo', 'Download imediato', 'Privado'],
      faq: [{ question: 'Tem criptografia?', answer: 'ZIP padrão, sem senha nesta ferramenta.' }],
    },
  },
  'extract-zip': {
    en: {
      intro: 'Unpack a .zip file locally and download each entry individually.',
      steps: [
        { title: 'Select ZIP', body: 'Choose one archive.' },
        { title: 'Extract', body: 'See the file list and download items you need.' },
        { title: 'Done', body: 'Nothing is stored on our servers — we have no servers for file data.' },
      ],
      benefits: ['Simple unzip', 'Per-file download', 'Client-side only'],
      faq: [{ question: 'Password-protected ZIP?', answer: 'Encrypted archives are not supported yet.' }],
    },
    'pt-BR': {
      intro: 'Abra um .zip localmente e baixe cada item.',
      steps: [
        { title: 'Selecione o ZIP', body: 'Escolha um arquivo compactado.' },
        { title: 'Extrair', body: 'Veja a lista e baixe o que precisar.' },
        { title: 'Pronto', body: 'Nada fica em servidores nossos.' },
      ],
      benefits: ['Descompactar simples', 'Download por arquivo', 'Só no cliente'],
      faq: [{ question: 'ZIP com senha?', answer: 'Arquivos criptografados ainda não são suportados.' }],
    },
  },
  'rotate-pdf': {
    en: {
      intro: 'Rotate every page in a PDF by 90°, 180° or 270° without uploading the file.',
      steps: [
        { title: 'Select PDF', body: 'Choose one document.' },
        { title: 'Pick rotation', body: 'Select the angle to apply to all pages.' },
        { title: 'Download', body: 'Save the rotated PDF.' },
      ],
      benefits: ['All pages rotated consistently', 'Private', 'Free'],
      faq: [{ question: 'Per-page rotation?', answer: 'This tool applies one angle to every page. Use split first for mixed rotations.' }],
    },
    'pt-BR': {
      intro: 'Gire todas as páginas do PDF em 90°, 180° ou 270° sem enviar o arquivo.',
      steps: [
        { title: 'Selecione o PDF', body: 'Escolha um documento.' },
        { title: 'Escolha o ângulo', body: 'Aplique a rotação a todas as páginas.' },
        { title: 'Baixar', body: 'Salve o PDF rotacionado.' },
      ],
      benefits: ['Mesma rotação em todas as páginas', 'Privado', 'Grátis'],
      faq: [{ question: 'Rotação por página?', answer: 'Um ângulo para todas as páginas. Divida o PDF antes se precisar de ângulos diferentes.' }],
    },
  },
  'reorder-pdf': {
    en: {
      intro: 'Rearrange pages by listing the new order using page numbers starting at 1.',
      steps: [
        { title: 'Upload PDF', body: 'Select your file.' },
        { title: 'Enter order', body: 'Example for a 3-page doc: 3, 1, 2 puts page 3 first.' },
        { title: 'Download', body: 'Get the reordered PDF.' },
      ],
      benefits: ['Full control of sequence', 'No upload', 'Works offline after load'],
      faq: [{ question: 'Must I list every page?', answer: 'Yes — include each page number exactly once.' }],
    },
    'pt-BR': {
      intro: 'Reorganize páginas informando a nova ordem com números começando em 1.',
      steps: [
        { title: 'Envie o PDF', body: 'Selecione o arquivo.' },
        { title: 'Informe a ordem', body: 'Ex.: 3, 1, 2 em um doc de 3 páginas coloca a página 3 primeiro.' },
        { title: 'Baixar', body: 'Obtenha o PDF reordenado.' },
      ],
      benefits: ['Controle da sequência', 'Sem upload', 'Offline após carregar'],
      faq: [{ question: 'Preciso listar todas?', answer: 'Sim — cada número de página uma vez.' }],
    },
  },
  'compress-pdf': {
    en: {
      intro: 'Re-save the PDF with optimized object streams. Best for lightly bloated files; scanned PDFs may not shrink much.',
      steps: [
        { title: 'Select PDF', body: 'Choose a file.' },
        { title: 'Compress', body: 'We rebuild the PDF structure locally.' },
        { title: 'Compare size', body: 'Download and check the new file size.' },
      ],
      benefits: ['No server', 'Fast for text PDFs', 'Free'],
      faq: [{ question: 'Why no huge savings?', answer: 'Heavy compression usually requires re-encoding images; we avoid rasterizing to protect quality.' }],
    },
    'pt-BR': {
      intro: 'Regrave o PDF com object streams otimizados. Funciona melhor em PDFs “inchados”; digitalizações podem não encolher muito.',
      steps: [
        { title: 'Selecione o PDF', body: 'Escolha o arquivo.' },
        { title: 'Comprimir', body: 'Reestruturamos o PDF localmente.' },
        { title: 'Compare', body: 'Baixe e veja o novo tamanho.' },
      ],
      benefits: ['Sem servidor', 'Rápido em PDFs de texto', 'Grátis'],
      faq: [{ question: 'Por que pouca redução?', answer: 'Compressão forte costuma reencodar imagens; evitamos rasterizar para preservar qualidade.' }],
    },
  },
  'mp3-to-wav': {
    en: {
      intro: 'Decode MP3 to uncompressed WAV using FFmpeg loaded on demand in your browser.',
      steps: [
        { title: 'Select MP3', body: 'Pick an audio file.' },
        { title: 'Wait', body: 'First run downloads the FFmpeg engine (~25 MB).' },
        { title: 'Download WAV', body: 'Save the converted file.' },
      ],
      benefits: ['Editor-friendly WAV', 'Private', 'No account'],
      faq: [{ question: 'Why is the first run slow?', answer: 'FFmpeg WebAssembly is fetched once and cached by the browser.' }],
    },
    'pt-BR': {
      intro: 'Decodifique MP3 para WAV com FFmpeg carregado sob demanda no navegador.',
      steps: [
        { title: 'Selecione MP3', body: 'Escolha o áudio.' },
        { title: 'Aguarde', body: 'Na primeira vez o motor FFmpeg é baixado (~25 MB).' },
        { title: 'Baixar WAV', body: 'Salve o arquivo convertido.' },
      ],
      benefits: ['WAV para edição', 'Privado', 'Sem cadastro'],
      faq: [{ question: 'Por que demora na primeira vez?', answer: 'O WebAssembly do FFmpeg é baixado uma vez e fica em cache.' }],
    },
  },
  'wav-to-mp3': {
    en: {
      intro: 'Encode WAV to MP3 with LAME inside FFmpeg.wasm — entirely local.',
      steps: [
        { title: 'Select WAV', body: 'Choose a large or uncompressed file.' },
        { title: 'Convert', body: 'Encoding runs on your CPU in the tab.' },
        { title: 'Download MP3', body: 'Smaller file for sharing.' },
      ],
      benefits: ['Smaller MP3 output', 'No upload', 'Free'],
      faq: [{ question: 'Bitrate?', answer: 'We use a high-quality VBR preset (qscale 2) suitable for most listening.' }],
    },
    'pt-BR': {
      intro: 'Codifique WAV para MP3 com LAME no FFmpeg.wasm — tudo local.',
      steps: [
        { title: 'Selecione WAV', body: 'Escolha o arquivo.' },
        { title: 'Converter', body: 'A codificação usa a CPU na aba.' },
        { title: 'Baixar MP3', body: 'Arquivo menor para compartilhar.' },
      ],
      benefits: ['MP3 menor', 'Sem upload', 'Grátis'],
      faq: [{ question: 'Bitrate?', answer: 'Usamos VBR de alta qualidade (qscale 2).' }],
    },
  },
  'mp3-to-ogg': {
    en: {
      intro: 'Re-encode MP3 to OGG Vorbis with FFmpeg loaded on demand.',
      steps: [
        { title: 'Select MP3', body: 'Pick your file.' },
        { title: 'Convert', body: 'Vorbis encoding runs locally.' },
        { title: 'Download OGG', body: 'Save the result.' },
      ],
      benefits: ['Open format', 'Private', 'No account'],
      faq: [{ question: 'Why OGG?', answer: 'Useful for web players and open-source workflows.' }],
    },
    'pt-BR': {
      intro: 'Recodifique MP3 para OGG Vorbis com FFmpeg sob demanda.',
      steps: [
        { title: 'Selecione MP3', body: 'Escolha o arquivo.' },
        { title: 'Converter', body: 'Codificação Vorbis local.' },
        { title: 'Baixar OGG', body: 'Salve o resultado.' },
      ],
      benefits: ['Formato aberto', 'Privado', 'Sem cadastro'],
      faq: [{ question: 'Por que OGG?', answer: 'Útil para players web e fluxos open source.' }],
    },
  },
  'ogg-to-mp3': {
    en: {
      intro: 'Decode OGG and encode to MP3 for wider device support.',
      steps: [
        { title: 'Select OGG', body: 'Choose an .ogg file.' },
        { title: 'Convert', body: 'FFmpeg processes in the tab.' },
        { title: 'Download MP3', body: 'Share-friendly output.' },
      ],
      benefits: ['MP3 compatibility', 'Local only', 'Free'],
      faq: [{ question: 'Lossy twice?', answer: 'Re-encoding is lossy; keep originals when quality matters.' }],
    },
    'pt-BR': {
      intro: 'Decodifique OGG e codifique para MP3 com maior compatibilidade.',
      steps: [
        { title: 'Selecione OGG', body: 'Arquivo .ogg.' },
        { title: 'Converter', body: 'FFmpeg na aba.' },
        { title: 'Baixar MP3', body: 'Saída fácil de compartilhar.' },
      ],
      benefits: ['Compatível com MP3', 'Só local', 'Grátis'],
      faq: [{ question: 'Perda dupla?', answer: 'Recodificar é lossy; guarde o original se a qualidade importar.' }],
    },
  },
  'flac-to-mp3': {
    en: {
      intro: 'Shrink FLAC archives to MP3 without uploading to a server.',
      steps: [
        { title: 'Select FLAC', body: 'Pick a lossless file.' },
        { title: 'Encode', body: 'LAME MP3 encoding in the browser.' },
        { title: 'Download', body: 'Much smaller file size.' },
      ],
      benefits: ['Smaller files', 'Private', 'One-time FFmpeg download'],
      faq: [{ question: 'Archival quality?', answer: 'MP3 is lossy; keep FLAC masters elsewhere.' }],
    },
    'pt-BR': {
      intro: 'Reduza FLAC para MP3 sem enviar a um servidor.',
      steps: [
        { title: 'Selecione FLAC', body: 'Arquivo lossless.' },
        { title: 'Codificar', body: 'MP3 com LAME no navegador.' },
        { title: 'Baixar', body: 'Arquivo bem menor.' },
      ],
      benefits: ['Menor tamanho', 'Privado', 'FFmpeg baixado uma vez'],
      faq: [{ question: 'Qualidade de arquivo?', answer: 'MP3 é lossy; mantenha FLAC original se precisar.' }],
    },
  },
  'trim-audio': {
    en: {
      intro: 'Cut a segment by start and end time in seconds. Stream copy is used when possible.',
      steps: [
        { title: 'Select audio', body: 'MP3, WAV, OGG, etc.' },
        { title: 'Set range', body: 'Enter start and end in seconds.' },
        { title: 'Trim & download', body: 'Processing runs with FFmpeg.wasm.' },
      ],
      benefits: ['Precise cuts', 'No upload', 'Same container when possible'],
      faq: [{ question: 'Keyframes?', answer: 'Stream copy may snap to nearest keyframe on some codecs.' }],
    },
    'pt-BR': {
      intro: 'Corte um trecho por início e fim em segundos. Usamos cópia de stream quando possível.',
      steps: [
        { title: 'Selecione áudio', body: 'MP3, WAV, OGG, etc.' },
        { title: 'Defina o intervalo', body: 'Início e fim em segundos.' },
        { title: 'Cortar e baixar', body: 'Processamento com FFmpeg.wasm.' },
      ],
      benefits: ['Cortes precisos', 'Sem upload', 'Mesmo formato quando possível'],
      faq: [{ question: 'Keyframes?', answer: 'Cópia de stream pode alinhar ao keyframe mais próximo.' }],
    },
  },
  'merge-audio': {
    en: {
      intro: 'Concatenate multiple tracks into one MP3 or WAV file in order.',
      steps: [
        { title: 'Add files', body: 'Select two or more audio files.' },
        { title: 'Choose format', body: 'MP3 or WAV output.' },
        { title: 'Merge', body: 'FFmpeg re-encodes to a single file.' },
      ],
      benefits: ['Podcast stitching', 'Local merge', 'No watermark'],
      faq: [{ question: 'Different formats?', answer: 'We re-encode so mixed inputs still merge cleanly.' }],
    },
    'pt-BR': {
      intro: 'Concatene várias faixas em um MP3 ou WAV na ordem escolhida.',
      steps: [
        { title: 'Adicione arquivos', body: 'Dois ou mais áudios.' },
        { title: 'Formato', body: 'Saída MP3 ou WAV.' },
        { title: 'Unir', body: 'FFmpeg gera um único arquivo.' },
      ],
      benefits: ['Juntar episódios', 'Local', 'Sem marca d’água'],
      faq: [{ question: 'Formatos mistos?', answer: 'Recodificamos para unir entradas diferentes.' }],
    },
  },
  'mp4-to-webm': {
    en: {
      intro: 'Transcode MP4 to WEBM with VP8 video and Vorbis audio in the browser.',
      steps: [
        { title: 'Select MP4', body: 'Choose a video file.' },
        { title: 'Wait', body: 'Encoding can take a while on long clips.' },
        { title: 'Download WEBM', body: 'Save for web-friendly playback.' },
      ],
      benefits: ['Open web format', 'Private', 'No server queue'],
      faq: [{ question: 'Slow?', answer: 'Video encoding is CPU-heavy; shorter clips work best.' }],
    },
    'pt-BR': {
      intro: 'Transcodifique MP4 para WEBM com VP8 e Vorbis no navegador.',
      steps: [
        { title: 'Selecione MP4', body: 'Escolha o vídeo.' },
        { title: 'Aguarde', body: 'Clips longos podem demorar.' },
        { title: 'Baixar WEBM', body: 'Ideal para web.' },
      ],
      benefits: ['Formato web aberto', 'Privado', 'Sem fila no servidor'],
      faq: [{ question: 'Demora?', answer: 'Vídeo usa muita CPU; clipes curtos funcionam melhor.' }],
    },
  },
  'compress-video': {
    en: {
      intro: 'Re-encode MP4 with H.264 CRF to reduce size. Lower CRF means better quality.',
      steps: [
        { title: 'Select video', body: 'MP4 or WEBM input.' },
        { title: 'Set CRF', body: 'Try 23–28 for a balance.' },
        { title: 'Compress', body: 'Download the new MP4.' },
      ],
      benefits: ['Smaller shares', 'Local', 'Adjustable quality'],
      faq: [{ question: 'WEBM output?', answer: 'This tool outputs MP4 (H.264) for broad compatibility.' }],
    },
    'pt-BR': {
      intro: 'Recodifique MP4 com H.264 CRF para reduzir tamanho. CRF menor = melhor qualidade.',
      steps: [
        { title: 'Selecione vídeo', body: 'MP4 ou WEBM.' },
        { title: 'Ajuste CRF', body: 'Teste 23–28.' },
        { title: 'Comprimir', body: 'Baixe o novo MP4.' },
      ],
      benefits: ['Compartilhar menor', 'Local', 'Qualidade ajustável'],
      faq: [{ question: 'Saída WEBM?', answer: 'Esta ferramenta gera MP4 (H.264) por compatibilidade.' }],
    },
  },
  'video-to-gif': {
    en: {
      intro: 'Rasterize a short clip to GIF with configurable frame rate.',
      steps: [
        { title: 'Select video', body: 'MP4 or WEBM.' },
        { title: 'Set FPS', body: 'Lower FPS = smaller GIF.' },
        { title: 'Create GIF', body: 'Download the animation.' },
      ],
      benefits: ['Memes & previews', 'No upload', 'Free'],
      faq: [{ question: 'Large GIFs?', answer: 'Keep clips short; GIF is inefficient for long video.' }],
    },
    'pt-BR': {
      intro: 'Rasterize um trecho curto em GIF com FPS configurável.',
      steps: [
        { title: 'Selecione vídeo', body: 'MP4 ou WEBM.' },
        { title: 'Defina FPS', body: 'FPS menor = GIF menor.' },
        { title: 'Gerar GIF', body: 'Baixe a animação.' },
      ],
      benefits: ['Memes e previews', 'Sem upload', 'Grátis'],
      faq: [{ question: 'GIF grande?', answer: 'Use clipes curtos; GIF é ineficiente para vídeo longo.' }],
    },
  },
  'trim-video': {
    en: {
      intro: 'Keep only the segment between start and end times. Output keeps the original container when stream copy works.',
      steps: [
        { title: 'Select video', body: 'MP4 or WEBM.' },
        { title: 'Set range', body: 'Times in seconds.' },
        { title: 'Trim', body: 'Download the clipped file.' },
      ],
      benefits: ['Quick edits', 'Private', 'No watermark'],
      faq: [{ question: 'Inaccurate cut?', answer: 'Stream copy aligns to keyframes; re-encode tools may come later for frame-accurate cuts.' }],
    },
    'pt-BR': {
      intro: 'Mantenha só o trecho entre início e fim. Mantém o container original quando a cópia de stream funciona.',
      steps: [
        { title: 'Selecione vídeo', body: 'MP4 ou WEBM.' },
        { title: 'Intervalo', body: 'Tempos em segundos.' },
        { title: 'Cortar', body: 'Baixe o clipe.' },
      ],
      benefits: ['Edição rápida', 'Privado', 'Sem marca d’água'],
      faq: [{ question: 'Corte impreciso?', answer: 'Cópia de stream alinha a keyframes; recodificação frame-a-frame pode vir depois.' }],
    },
  },
  'video-thumbnail': {
    en: {
      intro: 'Grab one still image from your video at the timestamp you choose.',
      steps: [
        { title: 'Select video', body: 'Any short clip works best.' },
        { title: 'Pick time & format', body: 'Seconds from the start; PNG or JPG.' },
        { title: 'Extract', body: 'Download the image.' },
      ],
      benefits: ['Thumbnails & social', 'Local only', 'PNG or JPG'],
      faq: [{ question: 'Black frame?', answer: 'Try a slightly different timestamp or a later second.' }],
    },
    'pt-BR': {
      intro: 'Capture uma imagem estática do vídeo no instante que você escolher.',
      steps: [
        { title: 'Selecione vídeo', body: 'Clipes curtos funcionam melhor.' },
        { title: 'Tempo e formato', body: 'Segundos desde o início; PNG ou JPG.' },
        { title: 'Extrair', body: 'Baixe a imagem.' },
      ],
      benefits: ['Thumbnails e redes', 'Só local', 'PNG ou JPG'],
      faq: [{ question: 'Frame preto?', answer: 'Teste outro instante ou um segundo depois.' }],
    },
  },
  'merge-video': {
    en: {
      intro: 'Concatenate clips in the order you add them. Output is re-encoded to H.264 MP4 for compatibility.',
      steps: [
        { title: 'Add videos', body: 'Two or more files.' },
        { title: 'Merge', body: 'Encoding may take a while.' },
        { title: 'Download MP4', body: 'Single combined file.' },
      ],
      benefits: ['Simple joins', 'No cloud queue', 'Free'],
      faq: [{ question: 'Different resolutions?', answer: 'FFmpeg scales to the first stream; matching sizes gives best results.' }],
    },
    'pt-BR': {
      intro: 'Concatene clipes na ordem em que você adicionar. Saída recodificada em MP4 H.264 para compatibilidade.',
      steps: [
        { title: 'Adicione vídeos', body: 'Dois ou mais arquivos.' },
        { title: 'Unir', body: 'A codificação pode demorar.' },
        { title: 'Baixar MP4', body: 'Um único arquivo.' },
      ],
      benefits: ['Junções simples', 'Sem fila na nuvem', 'Grátis'],
      faq: [{ question: 'Resoluções diferentes?', answer: 'O FFmpeg alinha ao primeiro stream; tamanhos iguais dão melhor resultado.' }],
    },
  },
  'heic-to-jpg': {
    en: {
      intro: 'Decode Apple HEIC/HEIF photos to JPG with heic2any — runs entirely in your browser.',
      steps: [
        { title: 'Select HEIC', body: 'From iPhone or camera roll export.' },
        { title: 'Adjust quality', body: 'Higher = larger JPG.' },
        { title: 'Download JPG', body: 'Share anywhere JPEG works.' },
      ],
      benefits: ['iPhone friendly', 'No upload', 'Free'],
      faq: [{ question: 'Live Photos?', answer: 'Export a still frame as HEIC first; motion metadata is not preserved.' }],
    },
    'pt-BR': {
      intro: 'Decodifique fotos HEIC/HEIF da Apple para JPG com heic2any — tudo no navegador.',
      steps: [
        { title: 'Selecione HEIC', body: 'Do iPhone ou exportação do rolo.' },
        { title: 'Qualidade', body: 'Maior = JPG maior.' },
        { title: 'Baixar JPG', body: 'Compatível em qualquer lugar.' },
      ],
      benefits: ['Ideal para iPhone', 'Sem upload', 'Grátis'],
      faq: [{ question: 'Live Photos?', answer: 'Exporte um frame estático como HEIC; metadados de movimento não são mantidos.' }],
    },
  },
  'batch-convert-images': {
    en: {
      intro: 'Convert a whole folder of images to one format and download a ZIP. HEIC inputs are decoded automatically.',
      steps: [
        { title: 'Add images', body: 'Select many files at once.' },
        { title: 'Pick format & quality', body: 'JPG, WebP, or PNG.' },
        { title: 'Download ZIP', body: 'All converted files inside.' },
      ],
      benefits: ['Bulk workflow', 'HEIC support', 'Private'],
      faq: [
        {
          question: 'Memory limits?',
          answer:
            'There is no artificial batch size limit. Extremely large jobs may fail if the browser runs out of memory — that depends on your device, not MidiaTools.',
        },
      ],
    },
    'pt-BR': {
      intro: 'Converta várias imagens de uma vez e baixe um ZIP. Entradas HEIC são decodificadas automaticamente.',
      steps: [
        { title: 'Adicione imagens', body: 'Vários arquivos de uma vez.' },
        { title: 'Formato e qualidade', body: 'JPG, WebP ou PNG.' },
        { title: 'Baixar ZIP', body: 'Todos os arquivos convertidos.' },
      ],
      benefits: ['Fluxo em massa', 'Suporte HEIC', 'Privado'],
      faq: [
        {
          question: 'Limite de memória?',
          answer:
            'Não há limite artificial de lote. Trabalhos enormes podem falhar se o navegador ficar sem memória — depende do seu dispositivo, não do MidiaTools.',
        },
      ],
    },
  },
  'normalize-audio': {
    en: {
      intro: 'Apply FFmpeg loudnorm so quiet and loud passages sit closer to broadcast-friendly levels.',
      steps: [
        { title: 'Select audio', body: 'Podcast, music, or voice.' },
        { title: 'Normalize', body: 'Single-pass loudnorm to MP3.' },
        { title: 'Download', body: 'Compare before/after in your player.' },
      ],
      benefits: ['Consistent volume', 'Local', 'No account'],
      faq: [{ question: 'True peak?', answer: 'We target -16 LUFS integrated with sensible true peak; not a replacement for mastering.' }],
    },
    'pt-BR': {
      intro: 'Use loudnorm do FFmpeg para aproximar trechos quietos e altos de níveis mais uniformes.',
      steps: [
        { title: 'Selecione áudio', body: 'Podcast, música ou voz.' },
        { title: 'Normalizar', body: 'Loudnorm em uma passada para MP3.' },
        { title: 'Baixar', body: 'Compare no seu player.' },
      ],
      benefits: ['Volume consistente', 'Local', 'Sem cadastro'],
      faq: [{ question: 'True peak?', answer: 'Alvo -16 LUFS integrado; não substitui masterização profissional.' }],
    },
  },
  'audio-to-aac': {
    en: {
      intro: 'Encode to AAC in an .m4a container for Apple-friendly playback and smaller files than WAV.',
      steps: [
        { title: 'Select audio', body: 'MP3, WAV, FLAC, etc.' },
        { title: 'Encode', body: '192 kbps AAC via FFmpeg.' },
        { title: 'Download M4A', body: 'Ready for devices and editors.' },
      ],
      benefits: ['AAC quality', 'Private', 'Free'],
      faq: [{ question: 'MP3 vs AAC?', answer: 'AAC often sounds better at the same bitrate; keep lossless masters separately.' }],
    },
    'pt-BR': {
      intro: 'Codifique para AAC em .m4a — bom para ecossistema Apple e arquivos menores que WAV.',
      steps: [
        { title: 'Selecione áudio', body: 'MP3, WAV, FLAC, etc.' },
        { title: 'Codificar', body: 'AAC 192 kbps via FFmpeg.' },
        { title: 'Baixar M4A', body: 'Pronto para players e editores.' },
      ],
      benefits: ['Qualidade AAC', 'Privado', 'Grátis'],
      faq: [{ question: 'MP3 vs AAC?', answer: 'AAC costuma soar melhor no mesmo bitrate; guarde masters lossless à parte.' }],
    },
  },
};

export function getToolContent(toolId: string, locale: Locale): ToolContentBlock | undefined {
  const canonical = resolveToolId(toolId);
  const manual = CONTENT[canonical]?.[locale] ?? CONTENT[toolId]?.[locale];
  if (manual) return manual;
  const pair = parseConvertToolId(canonical);
  if (pair) return convertToolContent(pair, locale);
  return undefined;
}
