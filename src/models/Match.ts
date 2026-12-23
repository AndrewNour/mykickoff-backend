import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IMatch extends Document {
  slug: string;
  leagueId: Types.ObjectId;
  leagueNameAr: string;
  leagueNameEn: string;
  leagueLogoUrl: string;
  season: string;
  roundAr: string;
  roundEn: string;
  kickoffAt: Date;
  status: 'SCHEDULED' | 'LIVE' | 'HT' | 'FT' | 'POSTPONED';
  minute: number;
  isFeatured: boolean;
  isHistoricalH2H: boolean;
  homeTeam: {
    teamId: Types.ObjectId;
    nameAr: string;
    nameEn: string;
    shortName: string;
    logoUrl: string;
    score: number;
    coachId?: Types.ObjectId;
  };
  awayTeam: {
    teamId: Types.ObjectId;
    nameAr: string;
    nameEn: string;
    shortName: string;
    logoUrl: string;
    score: number;
    coachId?: Types.ObjectId;
  };
  stadiumId?: Types.ObjectId;
  broadcastChannels: { name: string; region: string; logoUrl?: string }[];
  referees: {
    main?: Types.ObjectId;
    assistant1?: Types.ObjectId;
    assistant2?: Types.ObjectId;
    var?: Types.ObjectId;
  };
  commentatorIds: Types.ObjectId[];
  manOfTheMatch?: {
    playerId?: Types.ObjectId;
    playerNameAr: string;
    playerNameEn: string;
    photoUrl?: string;
    teamId?: Types.ObjectId;
    rating: number;
    goals: number;
    assists: number;
    keyPasses: number;
    dribbles: string;
    announcedAt?: Date;
  };
  lineups: {
    confirmed: boolean;
    home: {
      formation: string;
      starters: {
        playerId?: Types.ObjectId;
        nameAr: string;
        nameEn: string;
        shirtNumber: number;
        position: 'GK' | 'DF' | 'MF' | 'FW';
        gridX: number;
        gridY: number;
        rating: number;
        isCaptain?: boolean;
        goals?: number;
        assists?: number;
        yellowCard?: boolean;
        redCard?: boolean;
      }[];
      substitutes: {
        playerId?: Types.ObjectId;
        nameAr: string;
        nameEn: string;
        shirtNumber: number;
        position: 'GK' | 'DF' | 'MF' | 'FW';
        rating?: number;
        subInMinute?: number;
      }[];
    };
    away: {
      formation: string;
      starters: {
        playerId?: Types.ObjectId;
        nameAr: string;
        nameEn: string;
        shirtNumber: number;
        position: 'GK' | 'DF' | 'MF' | 'FW';
        gridX: number;
        gridY: number;
        rating: number;
        isCaptain?: boolean;
        goals?: number;
        assists?: number;
        yellowCard?: boolean;
        redCard?: boolean;
      }[];
      substitutes: {
        playerId?: Types.ObjectId;
        nameAr: string;
        nameEn: string;
        shirtNumber: number;
        position: 'GK' | 'DF' | 'MF' | 'FW';
        rating?: number;
        subInMinute?: number;
      }[];
    };
  };
  events: {
    minute: number;
    extraMinute?: number;
    type: 'GOAL' | 'PENALTY_GOAL' | 'OWN_GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'SUB' | 'VAR' | 'DISALLOWED_GOAL' | 'MISSED_PENALTY';
    teamSide: 'home' | 'away';
    playerId?: Types.ObjectId;
    playerNameAr: string;
    playerNameEn: string;
    assistPlayerNameAr?: string;
    assistPlayerNameEn?: string;
    detailAr?: string;
    detailEn?: string;
  }[];
  teamStats: {
    key: string;
    labelAr: string;
    labelEn: string;
    home: number;
    away: number;
    unit?: string;
  }[];
  playerMatchStats: {
    playerId?: Types.ObjectId;
    playerNameAr: string;
    playerNameEn: string;
    teamId?: Types.ObjectId;
    teamSide: 'home' | 'away';
    position: 'GK' | 'DF' | 'MF' | 'FW';
    shirtNumber: number;
    rating: number;
    stats: {
      minutes: number;
      goals: number;
      assists: number;
      shots: number;
      shotsOnTarget: number;
      xG: number;
      passes: number;
      passAccuracy: number;
      keyPasses: number;
      dribblesAttempted: number;
      dribblesWon: number;
      tackles: number;
      interceptions: number;
      saves: number;
      yellowCards: number;
      redCards: number;
    };
    heatmap: { x: number; y: number; value: number }[];
  }[];
  shotMap: {
    x: number;
    y: number;
    xG: number;
    teamSide: 'home' | 'away';
    playerId?: Types.ObjectId;
    playerNameAr: string;
    playerNameEn: string;
    minute: number;
    outcome: 'GOAL' | 'SAVED' | 'MISSED' | 'BLOCKED' | 'POST';
  }[];
  momentum: { minute: number; value: number }[];
  highlights: {
    titleAr: string;
    titleEn: string;
    type: 'GOAL' | 'HIGHLIGHTS' | 'VAR' | 'SAVE';
    url: string;
    thumbnailUrl: string;
    duration?: string;
  }[];
  aiPrediction: {
    homeWin: number;
    draw: number;
    awayWin: number;
    suggestedScore: string;
    factorsAr: string[];
    factorsEn: string[];
  };
  crowdVotes: {
    home: number;
    draw: number;
    away: number;
  };
  absences: {
    playerId?: Types.ObjectId;
    playerNameAr: string;
    playerNameEn: string;
    teamId?: Types.ObjectId;
    teamSide: 'home' | 'away';
    reasonType: 'INJURY' | 'SUSPENSION' | 'INTERNATIONAL' | 'DOUBTFUL';
    reasonAr: string;
    reasonEn: string;
    expectedReturnDate?: Date;
  }[];
  varEvents: {
    minute: number;
    incidentType: 'GOAL_CHECK' | 'PENALTY_CHECK' | 'RED_CARD' | 'MISTAKEN_IDENTITY';
    status: 'CHECKING' | 'CONFIRMED' | 'OVERTURNED' | 'DISALLOWED';
    decisionAr: string;
    decisionEn: string;
    reasonAr: string;
    reasonEn: string;
    teamSide: 'home' | 'away';
    playerNameAr: string;
    playerNameEn: string;
  }[];
}

const LineupStarterSchema = new Schema(
  {
    playerId: { type: Schema.Types.ObjectId, ref: 'Player' },
    nameAr: String,
    nameEn: String,
    shirtNumber: Number,
    position: { type: String, enum: ['GK', 'DF', 'MF', 'FW'] },
    gridX: Number,
    gridY: Number,
    rating: Number,
    isCaptain: Boolean,
    goals: Number,
    assists: Number,
    yellowCard: Boolean,
    redCard: Boolean,
  },
  { _id: false }
);

const LineupSubSchema = new Schema(
  {
    playerId: { type: Schema.Types.ObjectId, ref: 'Player' },
    nameAr: String,
    nameEn: String,
    shirtNumber: Number,
    position: { type: String, enum: ['GK', 'DF', 'MF', 'FW'] },
    rating: Number,
    subInMinute: Number,
  },
  { _id: false }
);

const MatchSchema = new Schema<IMatch>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    leagueId: { type: Schema.Types.ObjectId, ref: 'League', required: true, index: true },
    leagueNameAr: { type: String, required: true },
    leagueNameEn: { type: String, required: true },
    leagueLogoUrl: { type: String, default: '' },
    season: { type: String, default: '2025/26' },
    roundAr: { type: String, default: '' },
    roundEn: { type: String, default: '' },
    kickoffAt: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: ['SCHEDULED', 'LIVE', 'HT', 'FT', 'POSTPONED'],
      default: 'SCHEDULED',
      index: true,
    },
    minute: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    isHistoricalH2H: { type: Boolean, default: false, index: true },
    homeTeam: {
      teamId: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
      nameAr: String,
      nameEn: String,
      shortName: String,
      logoUrl: String,
      score: { type: Number, default: 0 },
      coachId: { type: Schema.Types.ObjectId, ref: 'Coach' },
    },
    awayTeam: {
      teamId: { type: Schema.Types.ObjectId, ref: 'Team', required: true },
      nameAr: String,
      nameEn: String,
      shortName: String,
      logoUrl: String,
      score: { type: Number, default: 0 },
      coachId: { type: Schema.Types.ObjectId, ref: 'Coach' },
    },
    stadiumId: { type: Schema.Types.ObjectId, ref: 'Stadium' },
    broadcastChannels: [{ name: String, region: String, logoUrl: String }],
    referees: {
      main: { type: Schema.Types.ObjectId, ref: 'Referee' },
      assistant1: { type: Schema.Types.ObjectId, ref: 'Referee' },
      assistant2: { type: Schema.Types.ObjectId, ref: 'Referee' },
      var: { type: Schema.Types.ObjectId, ref: 'Referee' },
    },
    commentatorIds: [{ type: Schema.Types.ObjectId, ref: 'Commentator' }],
    manOfTheMatch: {
      playerId: { type: Schema.Types.ObjectId, ref: 'Player' },
      playerNameAr: String,
      playerNameEn: String,
      photoUrl: String,
      teamId: { type: Schema.Types.ObjectId, ref: 'Team' },
      rating: Number,
      goals: Number,
      assists: Number,
      keyPasses: Number,
      dribbles: String,
      announcedAt: Date,
    },
    lineups: {
      confirmed: { type: Boolean, default: false },
      home: {
        formation: { type: String, default: '4-3-3' },
        starters: [LineupStarterSchema],
        substitutes: [LineupSubSchema],
      },
      away: {
        formation: { type: String, default: '4-2-3-1' },
        starters: [LineupStarterSchema],
        substitutes: [LineupSubSchema],
      },
    },
    events: [
      new Schema(
        {
          minute: Number,
          extraMinute: Number,
          type: { type: String },
          teamSide: String,
          playerId: { type: Schema.Types.ObjectId, ref: 'Player' },
          playerNameAr: String,
          playerNameEn: String,
          assistPlayerNameAr: String,
          assistPlayerNameEn: String,
          detailAr: String,
          detailEn: String,
        },
        { _id: false }
      ),
    ],
    teamStats: [
      {
        key: String,
        labelAr: String,
        labelEn: String,
        home: Number,
        away: Number,
        unit: String,
      },
    ],
    playerMatchStats: [
      {
        playerId: { type: Schema.Types.ObjectId, ref: 'Player' },
        playerNameAr: String,
        playerNameEn: String,
        teamId: { type: Schema.Types.ObjectId, ref: 'Team' },
        teamSide: String,
        position: String,
        shirtNumber: Number,
        rating: Number,
        stats: {
          minutes: Number,
          goals: Number,
          assists: Number,
          shots: Number,
          shotsOnTarget: Number,
          xG: Number,
          passes: Number,
          passAccuracy: Number,
          keyPasses: Number,
          dribblesAttempted: Number,
          dribblesWon: Number,
          tackles: Number,
          interceptions: Number,
          saves: Number,
          yellowCards: Number,
          redCards: Number,
        },
        heatmap: [{ x: Number, y: Number, value: Number }],
      },
    ],
    shotMap: [
      {
        x: Number,
        y: Number,
        xG: Number,
        teamSide: String,
        playerId: { type: Schema.Types.ObjectId, ref: 'Player' },
        playerNameAr: String,
        playerNameEn: String,
        minute: Number,
        outcome: String,
      },
    ],
    momentum: [{ minute: Number, value: Number }],
    highlights: [
      new Schema(
        {
          titleAr: String,
          titleEn: String,
          type: { type: String },
          url: String,
          thumbnailUrl: String,
          duration: String,
        },
        { _id: false }
      ),
    ],
    aiPrediction: {
      homeWin: { type: Number, default: 34 },
      draw: { type: Number, default: 33 },
      awayWin: { type: Number, default: 33 },
      suggestedScore: { type: String, default: '1 - 1' },
      factorsAr: [String],
      factorsEn: [String],
    },
    crowdVotes: {
      home: { type: Number, default: 0 },
      draw: { type: Number, default: 0 },
      away: { type: Number, default: 0 },
    },
    absences: [
      {
        playerId: { type: Schema.Types.ObjectId, ref: 'Player' },
        playerNameAr: String,
        playerNameEn: String,
        teamId: { type: Schema.Types.ObjectId, ref: 'Team' },
        teamSide: String,
        reasonType: String,
        reasonAr: String,
        reasonEn: String,
        expectedReturnDate: Date,
      },
    ],
    varEvents: [
      {
        minute: Number,
        incidentType: String,
        status: String,
        decisionAr: String,
        decisionEn: String,
        reasonAr: String,
        reasonEn: String,
        teamSide: String,
        playerNameAr: String,
        playerNameEn: String,
      },
    ],
  },
  { timestamps: true }
);

MatchSchema.index({ 'homeTeam.teamId': 1, 'awayTeam.teamId': 1, kickoffAt: -1 });

export const Match = mongoose.model<IMatch>('Match', MatchSchema);
