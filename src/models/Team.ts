import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ITeam extends Document {
  slug: string;
  nameAr: string;
  nameEn: string;
  shortName: string;
  logoUrl: string;
  primaryColor: string;
  countryCode: string;
  countryAr: string;
  countryEn: string;
  foundedYear: number;
  leagueIds: Types.ObjectId[];
  stadiumId?: Types.ObjectId;
  currentCoachId?: Types.ObjectId;
  currentSquad: {
    playerId: Types.ObjectId;
    position: 'GK' | 'DF' | 'MF' | 'FW';
    shirtNumber: number;
  }[];
  trophies: {
    nameAr: string;
    nameEn: string;
    seasons: string[];
    count: number;
  }[];
}

const TeamSchema = new Schema<ITeam>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    nameAr: { type: String, required: true },
    nameEn: { type: String, required: true },
    shortName: { type: String, required: true },
    logoUrl: { type: String, required: true },
    primaryColor: { type: String, default: '#2563eb' },
    countryCode: { type: String, required: true },
    countryAr: { type: String, required: true },
    countryEn: { type: String, required: true },
    foundedYear: { type: Number, default: 1900 },
    leagueIds: [{ type: Schema.Types.ObjectId, ref: 'League' }],
    stadiumId: { type: Schema.Types.ObjectId, ref: 'Stadium' },
    currentCoachId: { type: Schema.Types.ObjectId, ref: 'Coach' },
    currentSquad: [
      {
        playerId: { type: Schema.Types.ObjectId, ref: 'Player', required: true },
        position: { type: String, enum: ['GK', 'DF', 'MF', 'FW'], required: true },
        shirtNumber: { type: Number, required: true },
      },
    ],
    trophies: [
      {
        nameAr: { type: String, required: true },
        nameEn: { type: String, required: true },
        seasons: [{ type: String }],
        count: { type: Number, required: true },
      },
    ],
  },
  { timestamps: true }
);

TeamSchema.index({ nameAr: 'text', nameEn: 'text', shortName: 'text' });

export const Team = mongoose.model<ITeam>('Team', TeamSchema);
