import mongoose, { Schema, Document } from 'mongoose';

export interface ILeague extends Document {
  slug: string;
  nameAr: string;
  nameEn: string;
  shortName: string;
  logoUrl: string;
  countryCode: string;
  countryAr: string;
  countryEn: string;
  type: 'LEAGUE' | 'CUP';
  currentSeason: string;
  priority: number;
}

const LeagueSchema = new Schema<ILeague>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    nameAr: { type: String, required: true },
    nameEn: { type: String, required: true },
    shortName: { type: String, required: true },
    logoUrl: { type: String, required: true },
    countryCode: { type: String, required: true },
    countryAr: { type: String, required: true },
    countryEn: { type: String, required: true },
    type: { type: String, enum: ['LEAGUE', 'CUP'], default: 'LEAGUE' },
    currentSeason: { type: String, default: '2025/26' },
    priority: { type: Number, default: 100 },
  },
  { timestamps: true }
);

LeagueSchema.index({ nameAr: 'text', nameEn: 'text', countryAr: 'text', countryEn: 'text' });

export const League = mongoose.model<ILeague>('League', LeagueSchema);
