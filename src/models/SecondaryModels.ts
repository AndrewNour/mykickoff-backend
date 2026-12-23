import mongoose, { Schema, Document, Types } from 'mongoose';

// Standings
export interface IStanding extends Document {
  leagueId: Types.ObjectId;
  season: string;
  table: {
    rank: number;
    teamId: Types.ObjectId;
    teamNameAr: string;
    teamNameEn: string;
    logoUrl: string;
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    goalDifference: number;
    points: number;
    form: ('W' | 'D' | 'L')[];
    zone?: 'UCL' | 'UEL' | 'UECL' | 'RELEGATION' | 'NONE';
  }[];
}

const StandingSchema = new Schema<IStanding>(
  {
    leagueId: { type: Schema.Types.ObjectId, ref: 'League', required: true },
    season: { type: String, required: true },
    table: [
      {
        rank: Number,
        teamId: { type: Schema.Types.ObjectId, ref: 'Team' },
        teamNameAr: String,
        teamNameEn: String,
        logoUrl: String,
        played: Number,
        won: Number,
        drawn: Number,
        lost: Number,
        goalsFor: Number,
        goalsAgainst: Number,
        goalDifference: Number,
        points: Number,
        form: [String],
        zone: String,
      },
    ],
  },
  { timestamps: true }
);
StandingSchema.index({ leagueId: 1, season: 1 }, { unique: true });

// Live Draws & Knockout Brackets
export interface IDrawBracket extends Document {
  tournamentId: Types.ObjectId;
  slug: string;
  tournamentNameAr: string;
  tournamentNameEn: string;
  tournamentLogoUrl: string;
  season: string;
  stageAr: string;
  stageEn: string;
  status: 'UPCOMING' | 'LIVE' | 'COMPLETED';
  feed: {
    order: number;
    messageAr: string;
    messageEn: string;
    tieId: string;
    revealedAt: Date;
  }[];
  rounds: {
    roundKey: 'R16' | 'QF' | 'SF' | 'FINAL';
    titleAr: string;
    titleEn: string;
    ties: {
      tieId: string;
      revealed: boolean;
      homeTeam?: {
        teamId?: Types.ObjectId;
        nameAr: string;
        nameEn: string;
        logoUrl: string;
        score?: number;
      };
      awayTeam?: {
        teamId?: Types.ObjectId;
        nameAr: string;
        nameEn: string;
        logoUrl: string;
        score?: number;
      };
      nextTieId?: string;
      leg1Date?: string;
      leg2Date?: string;
      winnerSide?: 'home' | 'away';
    }[];
  }[];
}

const DrawBracketSchema = new Schema<IDrawBracket>(
  {
    tournamentId: { type: Schema.Types.ObjectId, ref: 'League', required: true },
    slug: { type: String, required: true, unique: true },
    tournamentNameAr: String,
    tournamentNameEn: String,
    tournamentLogoUrl: String,
    season: String,
    stageAr: String,
    stageEn: String,
    status: { type: String, enum: ['UPCOMING', 'LIVE', 'COMPLETED'], default: 'LIVE' },
    feed: [
      {
        order: Number,
        messageAr: String,
        messageEn: String,
        tieId: String,
        revealedAt: Date,
      },
    ],
    rounds: [
      {
        roundKey: String,
        titleAr: String,
        titleEn: String,
        ties: [
          {
            tieId: String,
            revealed: { type: Boolean, default: false },
            homeTeam: {
              teamId: { type: Schema.Types.ObjectId, ref: 'Team' },
              nameAr: String,
              nameEn: String,
              logoUrl: String,
              score: Number,
            },
            awayTeam: {
              teamId: { type: Schema.Types.ObjectId, ref: 'Team' },
              nameAr: String,
              nameEn: String,
              logoUrl: String,
              score: Number,
            },
            nextTieId: String,
            leg1Date: String,
            leg2Date: String,
            winnerSide: String,
          },
        ],
      },
    ],
  },
  { timestamps: true }
);

// Predictions & Private Leagues
export interface IPrediction extends Document {
  userId: Types.ObjectId;
  matchId: Types.ObjectId;
  predictedHomeScore: number;
  predictedAwayScore: number;
  predictedWinner: 'home' | 'draw' | 'away';
  pointsAwarded: number;
  settled: boolean;
}

const PredictionSchema = new Schema<IPrediction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    matchId: { type: Schema.Types.ObjectId, ref: 'Match', required: true },
    predictedHomeScore: { type: Number, required: true },
    predictedAwayScore: { type: Number, required: true },
    predictedWinner: { type: String, enum: ['home', 'draw', 'away'], required: true },
    pointsAwarded: { type: Number, default: 0 },
    settled: { type: Boolean, default: false },
  },
  { timestamps: true }
);
PredictionSchema.index({ userId: 1, matchId: 1 }, { unique: true });

export interface IPrivateLeague extends Document {
  name: string;
  description?: string;
  inviteCode: string;
  ownerId: Types.ObjectId;
  memberIds: Types.ObjectId[];
}

const PrivateLeagueSchema = new Schema<IPrivateLeague>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    inviteCode: { type: String, required: true, unique: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    memberIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

// News
export interface INews extends Document {
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  bodyAr: string;
  bodyEn: string;
  imageUrl: string;
  sourceName: string;
  sourceUrl: string;
  region: 'ARABIC' | 'GLOBAL';
  lang: 'ar' | 'en' | 'both';
  category: 'TRANSFER' | 'MATCH' | 'INJURY' | 'UCL' | 'ANALYSIS';
  relatedTeamIds: Types.ObjectId[];
  relatedLeagueIds: Types.ObjectId[];
  publishedAt: Date;
}

const NewsSchema = new Schema<INews>(
  {
    titleAr: String,
    titleEn: String,
    summaryAr: String,
    summaryEn: String,
    bodyAr: String,
    bodyEn: String,
    imageUrl: String,
    sourceName: String,
    sourceUrl: String,
    region: { type: String, enum: ['ARABIC', 'GLOBAL'], default: 'GLOBAL' },
    lang: { type: String, enum: ['ar', 'en', 'both'], default: 'both' },
    category: { type: String, default: 'MATCH' },
    relatedTeamIds: [{ type: Schema.Types.ObjectId, ref: 'Team' }],
    relatedLeagueIds: [{ type: Schema.Types.ObjectId, ref: 'League' }],
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
NewsSchema.index({ lang: 1, publishedAt: -1 });

// API ID Mappings
export interface IApiIdMapping extends Document {
  provider: 'api-football' | 'sportmonks' | 'highlightly';
  entityType: 'league' | 'team' | 'player' | 'match' | 'coach' | 'stadium';
  extId: string;
  internalId: Types.ObjectId;
}

const ApiIdMappingSchema = new Schema<IApiIdMapping>(
  {
    provider: { type: String, required: true },
    entityType: { type: String, required: true },
    extId: { type: String, required: true },
    internalId: { type: Schema.Types.ObjectId, required: true },
  },
  { timestamps: true }
);
ApiIdMappingSchema.index({ provider: 1, extId: 1, entityType: 1 }, { unique: true });

export const Standing = mongoose.model<IStanding>('Standing', StandingSchema);
export const DrawBracket = mongoose.model<IDrawBracket>('DrawBracket', DrawBracketSchema);
export const Prediction = mongoose.model<IPrediction>('Prediction', PredictionSchema);
export const PrivateLeague = mongoose.model<IPrivateLeague>('PrivateLeague', PrivateLeagueSchema);
export const News = mongoose.model<INews>('News', NewsSchema);
export const ApiIdMapping = mongoose.model<IApiIdMapping>('ApiIdMapping', ApiIdMappingSchema);
