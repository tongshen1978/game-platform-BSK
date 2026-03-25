'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Game, formatCurrency } from '@/lib/types';
import { Blurhash } from 'react-blurhash';

interface GameGridProps {
  games: Game[];
  onGameClick: (game: Game) => void;
  userCurrency: 'PKR' | 'AED' | 'SAR' | 'USD';
}

export default function GameGrid({ games, onGameClick, userCurrency }: GameGridProps) {
  const [imageLoaded, setImageLoaded] = useState<Record<string, boolean>>({});

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
      {games.map((game) => (
        <GameCard
          key={game.id}
          game={game}
          onClick={() => onGameClick(game)}
          userCurrency={userCurrency}
          imageLoaded={imageLoaded[game.id] || false}
          onImageLoad={() => setImageLoaded(prev => ({ ...prev, [game.id]: true }))}
        />
      ))}
    </div>
  );
}

interface GameCardProps {
  game: Game;
  onClick: () => void;
  userCurrency: 'PKR' | 'AED' | 'SAR' | 'USD';
  imageLoaded: boolean;
  onImageLoad: () => void;
}

function GameCard({ game, onClick, userCurrency, imageLoaded, onImageLoad }: GameCardProps) {
  return (
    <div
      onClick={onClick}
      className="group cursor-pointer bg-gradient-to-br from-purple-900/50 to-indigo-900/50 rounded-xl overflow-hidden border border-cyan-500/20 hover:border-cyan-500 hover:shadow-xl hover:shadow-cyan-500/30 transition-all duration-300 transform hover:scale-105"
    >
      {/* Thumbnail with Loading State */}
      <div className="relative aspect-square bg-black/30">
        {/* Loading Placeholder */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/50 to-indigo-900/50 animate-pulse flex items-center justify-center">
            <div className="text-4xl">🎮</div>
          </div>
        )}
        
        {/* Actual Image */}
        <Image
          src={game.thumbnailUrl}
          alt={game.title}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className={`object-cover transition-opacity duration-300 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={onImageLoad}
          loading="lazy"
        />

        {/* Play Count Badge */}
        {game.playCount > 0 && (
          <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm px-2 py-1 rounded-full text-xs text-white font-semibold flex items-center gap-1">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
              <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
            </svg>
            {game.playCount > 1000 ? `${(game.playCount / 1000).toFixed(1)}k` : game.playCount}
          </div>
        )}

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
          <button className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold rounded-lg shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            Play Now
          </button>
        </div>
      </div>

      {/* Game Info */}
      <div className="p-3 space-y-2">
        {/* Title */}
        <h3 className="text-white font-bold text-sm line-clamp-2 min-h-[2.5rem]">
          {game.title}
        </h3>

        {/* Category & Rating */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-cyan-300 font-semibold bg-cyan-500/20 px-2 py-1 rounded">
            {game.category}
          </span>
          {game.rating > 0 && (
            <div className="flex items-center gap-1 text-yellow-400">
              <svg className="w-3 h-3 fill-current" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="font-semibold">{game.rating.toFixed(1)}</span>
            </div>
          )}
        </div>

        {/* Entry Cost & Win Amount */}
        <div className="flex items-center justify-between pt-2 border-t border-cyan-500/20">
          <div>
            <p className="text-gray-400 text-xs">Entry</p>
            <p className="text-white font-bold text-sm">
              {formatCurrency(game.entryCost, userCurrency)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-gray-400 text-xs">Win up to</p>
            <p className="text-cyan-300 font-bold text-sm">
              {formatCurrency(game.maxWinAmount, userCurrency)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Loading Skeleton Component
export function GameGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 p-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-gradient-to-br from-purple-900/30 to-indigo-900/30 rounded-xl overflow-hidden border border-cyan-500/10 animate-pulse"
        >
          <div className="aspect-square bg-gray-700/50" />
          <div className="p-3 space-y-2">
            <div className="h-4 bg-gray-700/50 rounded w-3/4" />
            <div className="h-3 bg-gray-700/50 rounded w-1/2" />
            <div className="flex justify-between pt-2">
              <div className="h-8 bg-gray-700/50 rounded w-1/3" />
              <div className="h-8 bg-gray-700/50 rounded w-1/3" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
