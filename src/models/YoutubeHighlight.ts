import mongoose, { Schema, Document } from 'mongoose';

export interface IYoutubeHighlight extends Document {
  videoId: string;
  source: 'bein' | 'onsport';
  channelId: string;
  category: 'egyptian_league' | 'egypt_national_team' | 'caf' | 'ucl' | 'europe' | 'other';
  title: string;
  thumbnailUrl: string;
  durationSec: number;
  embeddable: boolean;
  regionBlocked: string[];
  matchId: string | null;
  publishedAt: Date;
  createdAt: Date;
}

const YoutubeHighlightSchema = new Schema<IYoutubeHighlight>(
  {
    videoId: { type: String, required: true, unique: true, trim: true },
    source: { type: String, enum: ['bein', 'onsport'], required: true },
    channelId: { type: String, default: '' },
    category: {
      type: String,
      enum: ['egyptian_league', 'egypt_national_team', 'caf', 'ucl', 'europe', 'other'],
      default: 'other',
    },
    title: { type: String, required: true },
    thumbnailUrl: { type: String, default: '' },
    durationSec: { type: Number, default: 0 },
    embeddable: { type: Boolean, default: true },
    regionBlocked: [{ type: String }],
    matchId: { type: String, default: null },
    publishedAt: { type: Date, required: true },
  },
  { timestamps: true, collection: 'youtube_highlights' }
);

YoutubeHighlightSchema.index({ source: 1, category: 1, publishedAt: -1 });
YoutubeHighlightSchema.index({ matchId: 1 });

export const YoutubeHighlightModel = mongoose.model<IYoutubeHighlight>(
  'YoutubeHighlight',
  YoutubeHighlightSchema
);
