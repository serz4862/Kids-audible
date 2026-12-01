import {headers} from 'next/headers';
import {networkInterfaces} from 'node:os';
import Garden from './garden';
import {phoneBase} from './story-links.mjs';
import {stories} from './stories.mjs';
import StoryPlayer from './story-player';

export default async function Page({searchParams}) {
  const {story: storyId} = await searchParams;
  if (storyId !== undefined) {
    const story = stories.find(item => item.id === storyId);
    if (!story) return <main><h1>Story not found</h1><p>Scan a story QR.</p></main>;
    return <StoryPlayer key={story.id} story={story} />;
  }
  const requestHeaders = await headers();
  const host = requestHeaders.get('host') || '';
  const protocol = requestHeaders.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
  let initialBase = phoneBase(`${protocol}://${host}`);
  if (!initialBase) {
    const interfaces = networkInterfaces();
    const addresses = [...(interfaces.en0 || []), ...Object.values(interfaces).flat()];
    const lan = addresses.find(item => item.family === 'IPv4' && !item.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(item.address));
    if (lan) {
      let port = '3000';
      try { port = new URL(`http://${host}`).port || '80'; } catch {}
      initialBase = `http://${lan.address}:${port}`;
    }
  }
  return <Garden initialBase={initialBase} />;
}
