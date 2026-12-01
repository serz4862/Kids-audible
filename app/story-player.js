"use client";

import {useEffect, useRef, useState} from 'react';

export default function StoryPlayer({story}) {
  const audio = useRef(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const player = audio.current;
    let cancelled = false;
    player.play().catch(() => {
      if (!cancelled) setStatus('Tap Play.');
    });
    return () => {
      cancelled = true;
      player.pause();
    };
  }, [story.id]);

  return <main className="story-page">
    <section className="modal" aria-labelledby="story-title">
      <div className="bigicon" style={{background: story.color}}>🐻 {story.icon}</div>
      <h1 id="story-title">{story.title}</h1>
      <p role="status">{status}</p>
      <audio ref={audio} controls autoPlay preload="auto"
        aria-label={story.title}
        src={'/audio/' + story.file}
        onPlay={() => setStatus('Playing')}
        onPause={event => {if (!event.currentTarget.ended) setStatus('Paused');}}
        onEnded={() => setStatus('Finished')}
        onError={() => setStatus('Couldn’t load audio. Try again.')}
      />
    </section>
  </main>;
}
