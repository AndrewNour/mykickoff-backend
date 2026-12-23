import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IPlayerSeasonStat {
  season: string;
  leagueId?: Types.ObjectId;
  leagueNameAr: string;
  leagueNameEn: string;
  teamId?: Types.ObjectId;
  teamNameAr: string;
  teamNameEn: string;
  teamLogoUrl: string;
  appearances: number;
  minutes: number;
  ratingAvg: number;
  goals: number;
  assists: number;
  penaltiesScored: number;
  penaltiesMissed: number;
  disallowedGoals: number;
  yellowCards: number;
  redCards: number;
  cleanSheets: number;
  penaltiesSaved: number;
  motmCount: number;
  motmMatchIds: Types.ObjectId[];
  motmMatches: {
    matchId?: Types.ObjectId;
    opponentNameAr: string;
    opponentNameEn: string;
    opponentLogoUrl: string;
    scoreline: string;
    rating: number;
    goals: number;
    assists: number;
    date: Date;
  }[];
  top5Matches: {
    matchId?: Types.ObjectId;
    opponentNameAr: string;
    opponentNameEn: string;
    opponentLogoUrl: string;
    scoreline: string;
    rating: number;
    goals: number;
    assists: number;
    date: Date;
  }[];
}

export interface IPlayer extends Document {
  slug: string;
  fullNameAr: string;
  fullNameEn: string;
  photoUrl: string;
  birthDate: Date;
  heightCm: number;
  preferredFoot: 'Right' | 'Left' | 'Both';
  position: 'GK' | 'DF' | 'MF' | 'FW';
  shirtNumber: number;
  currentTeamId?: Types.ObjectId;
  nationalities: {
    countryCode: string;
    nameAr: string;
    nameEn: string;
    flagEmoji: string;
    isPrimary: boolean;
  }[];
  marketValue: {
    amountEur: number;
    updatedAt: Date;
    history: { date: Date; value: number }[];
  };
  seasonStats: IPlayerSeasonStat[];
  trophies: {
    tournamentNameAr: string;
    tournamentNameEn: string;
    clubNameAr: string;
    clubNameEn: string;
    clubLogoUrl: string;
    season: string;
  }[];
  transfers: {
    date: Date;
    fromTeamAr: string;
    fromTeamEn: string;
    fromTeamLogoUrl: string;
    toTeamAr: string;
    toTeamEn: string;
    toTeamLogoUrl: string;
    fee: string;
    type: string;
  }[];
  injuries: {
    typeAr: string;
    typeEn: string;
    startDate: Date;
    endDate: Date;
    missedGames: number;
  }[];
}

const MatchSummarySubSchema = new Schema(
  {
    matchId: { type: Schema.Types.ObjectId, ref: 'Match' },
    opponentNameAr: { type: String, required: true },
    opponentNameEn: { type: String, required: true },
    opponentLogoUrl: { type: String, default: '' },
    scoreline: { type: String, default: '' },
    rating: { type: Number, required: true },
    goals: { type: Number, default: 0 },
    assists: { type: Number, default: 0 },
    date: { type: Date, required: true },
  },
  { _id: false }
);

const PlayerSchema = new Schema<IPlayer>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    fullNameAr: { type: String, required: true },
    fullNameEn: { type: String, required: true },
    photoUrl: { type: String, default: '' },
    birthDate: { type: Date, required: true },
    heightCm: { type: Number, default: 180 },
    preferredFoot: { type: String, enum: ['Right', 'Left', 'Both'], default: 'Right' },
    position: { type: String, enum: ['GK', 'DF', 'MF', 'FW'], required: true },
    shirtNumber: { type: Number, default: 10 },
    currentTeamId: { type: Schema.Types.ObjectId, ref: 'Team', index: true },
    nationalities: [
      {
        countryCode: { type: String, required: true },
        nameAr: { type: String, required: true },
        nameEn: { type: String, required: true },
        flagEmoji: { type: String, default: '🏳️' },
        isPrimary: { type: Boolean, default: false },
      },
    ],
    marketValue: {
      amountEur: { type: Number, default: 0 },
      updatedAt: { type: Date, default: Date.now },
      history: [{ date: Date, value: Number }],
    },
    seasonStats: [
      {
        season: { type: String, required: true },
        leagueId: { type: Schema.Types.ObjectId, ref: 'League' },
        leagueNameAr: { type: String, default: '' },
        leagueNameEn: { type: String, default: '' },
        teamId: { type: Schema.Types.ObjectId, ref: 'Team' },
        teamNameAr: { type: String, default: '' },
        teamNameEn: { type: String, default: '' },
        teamLogoUrl: { type: String, default: '' },
        appearances: { type: Number, default: 0 },
        minutes: { type: Number, default: 0 },
        ratingAvg: { type: Number, default: 7.0 },
        goals: { type: Number, default: 0 },
        assists: { type: Number, default: 0 },
        penaltiesScored: { type: Number, default: 0 },
        penaltiesMissed: { type: Number, default: 0 },
        disallowedGoals: { type: Number, default: 0 },
        yellowCards: { type: Number, default: 0 },
        redCards: { type: Number, default: 0 },
        cleanSheets: { type: Number, default: 0 },
        penaltiesSaved: { type: Number, default: 0 },
        motmCount: { type: Number, default: 0 },
        motmMatchIds: [{ type: Schema.Types.ObjectId, ref: 'Match' }],
        motmMatches: [MatchSummarySubSchema],
        top5Matches: [MatchSummarySubSchema],
      },
    ],
    trophies: [
      {
        tournamentNameAr: String,
        tournamentNameEn: String,
        clubNameAr: String,
        clubNameEn: String,
        clubLogoUrl: String,
        season: String,
      },
    ],
    transfers: [
      new Schema(
        {
          date: Date,
          fromTeamAr: String,
          fromTeamEn: String,
          fromTeamLogoUrl: String,
          toTeamAr: String,
          toTeamEn: String,
          toTeamLogoUrl: String,
          fee: String,
          type: { type: String },
        },
        { _id: false }
      ),
    ],
    injuries: [
      {
        typeAr: String,
        typeEn: String,
        startDate: Date,
        endDate: Date,
        missedGames: Number,
      },
    ],
  },
  { timestamps: true }
);

PlayerSchema.index({ fullNameAr: 'text', fullNameEn: 'text' });

export const Player = mongoose.model<IPlayer>('Player', PlayerSchema);
