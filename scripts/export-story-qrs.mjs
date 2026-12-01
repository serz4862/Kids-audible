import React from 'react';
import {QRCodeSVG} from 'qrcode.react';
import {renderToStaticMarkup} from 'react-dom/server';
import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {stories} from '../app/stories.mjs';
import {phoneBase,storyUrl} from '../app/story-links.mjs';
const base=phoneBase(process.argv[2]||'');
if(!base)throw new Error('Pass a phone-accessible website origin, such as http://192.168.1.22:3000');
if(new Set(stories.map(s=>s.id)).size!==stories.length)throw new Error('Duplicate story IDs');
mkdirSync('public/story-qrs',{recursive:true});
const cards=stories.map(story=>{
  if(!existsSync('public/audio/'+story.file))throw new Error('Missing audio: '+story.file);
  const url=storyUrl(base,story.id);
  const svg=renderToStaticMarkup(React.createElement(QRCodeSVG,{value:url,size:260,marginSize:4,level:'M',title:story.title}));
  writeFileSync(`public/story-qrs/${story.id}.svg`,svg);
  return `<article><h2>${story.title}</h2>${svg}<a href="${url}">Play</a></article>`;
});
writeFileSync('public/story-qrs/index.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bear Story Garden QR cards</title><style>body{font-family:Arial,sans-serif;text-align:center;color:#283f34;margin:24px}main{display:flex;flex-wrap:wrap;justify-content:center;gap:24px}article{border:1px solid #ccc;border-radius:16px;padding:20px;break-inside:avoid}h2{font-size:20px}a{font-size:12px;overflow-wrap:anywhere}p{line-height:1.5}@media print{body{margin:0}article{padding:8px}svg{width:200px;height:200px}}</style><h1>Bear Story Garden</h1><p>Scan &amp; listen</p><main>${cards.join('')}</main></html>`);
console.log(`Exported ${stories.length} QR cards for ${stories.length} verified audio files to public/story-qrs/index.html`);
