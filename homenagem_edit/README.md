# Homenagem de Dia dos Namorados

Site interativo para abrir por QR code no celular.

## Personalizar

1. Abra `app/page.tsx`.
2. No objeto `couple`, troque:
   - `herName`: nome dela ou apelido.
   - `yourName`: seu nome.
   - `since`: data de início de vocês no formato `AAAA-MM-DDT00:00:00-04:00`.
   - `sinceLabel`: a mesma data escrita de forma bonita.
   - `headline`, `subtitle` e `finalMessage`: textos principais.
3. Troque as frases em `timeline` e `reasons`.
4. As fotos de vocês já estáo em `public/photos` e ligadas no array `photos`.
5. Coloque a música em `public/music/nossa-música.mp3`.

## Rodar localmente

```bash
npm install
npm run dev
```

Depois abra o endereco local que aparecer no terminal.

## QR code

O QR code deve apontar para um link publico do site publicado. Um arquivo local no computador nao abre direito no celular dela.

Quando o site estiver publicado, gere o QR code com a URL final.
