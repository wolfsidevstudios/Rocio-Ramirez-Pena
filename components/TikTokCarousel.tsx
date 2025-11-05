import React from 'react';
import { TIKTOK_VIDEOS } from '../constants';
import type { TikTokVideo } from '../types';

const TikTokEmbed: React.FC<{ video: TikTokVideo }> = ({ video }) => {
  return (
    <blockquote
      className="tiktok-embed"
      cite={video.cite}
      data-video-id={video.id}
      style={{ maxWidth: '605px', minWidth: '325px' }}
    >
      <section>
        {/* This content is populated by TikTok's script */}
      </section>
    </blockquote>
  );
};

const TikTokCarousel: React.FC = () => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 w-full max-w-7xl mx-auto">
          {TIKTOK_VIDEOS.map((video) => (
            <div key={video.id} className="flex justify-center items-center rounded-xl shadow-xl overflow-hidden bg-gray-50 p-2" style={{minHeight: '575px'}}>
               <TikTokEmbed video={video} />
            </div>
          ))}
        </div>
    );
};

export default TikTokCarousel;
