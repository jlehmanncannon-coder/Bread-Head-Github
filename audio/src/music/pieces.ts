/** The pieces shipped with the library (JSON in audio/music/, format in audio/music/FORMAT.md). */
import prairie from '../../music/prairie_ride.json';
import rag from '../../music/saloon_rag.json';
import gunfight from '../../music/gunfight_ostinato.json';
import type { PieceJson } from './sequencer';

export const PIECES: Record<string, PieceJson> = {
  prairie_ride: prairie as unknown as PieceJson,
  saloon_rag: rag as unknown as PieceJson,
  gunfight_ostinato: gunfight as unknown as PieceJson,
};
export const PIECE_IDS = Object.keys(PIECES);
