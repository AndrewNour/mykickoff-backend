import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICoach extends Document {
  slug: string;
  fullNameAr: string;
  fullNameEn: string;
  photoUrl: string;
  birthDate: Date;
  nationalityAr: string;
  nationalityEn: string;
  countryCode: string;
  flagEmoji: string;
  currentTeamId?: Types.ObjectId;
  preferredFormations: string[];
  previousClubs: {
    nameAr: string;
    nameEn: string;
    logoUrl?: string;
    fromYear: number;
    toYear: number | 'Present';
  }[];
  trophies: {
    nameAr: string;
    nameEn: string;
    clubAr: string;
    clubEn: string;
    season: string;
  }[];
  bioAr: string;
  bioEn: string;
  careerStats: { matches: number; wins: number; draws: number; losses: number; winRate: number };
}

export interface IStadium extends Document {
  slug: string;
  nameAr: string;
  nameEn: string;
  cityAr: string;
  cityEn: string;
  countryAr: string;
  countryEn: string;
  countryCode: string;
  openedYear: number;
  capacity: number;
  surfaceAr: string;
  surfaceEn: string;
  ownerTeamId?: Types.ObjectId;
  ownerTeamNameAr: string;
  ownerTeamNameEn: string;
  ownerTeamLogoUrl: string;
  imageUrl: string;
  historyAr: string;
  historyEn: string;
}

export interface IReferee extends Document {
  slug: string;
  fullNameAr: string;
  fullNameEn: string;
  photoUrl: string;
  birthDate: Date;
  nationalityAr: string;
  nationalityEn: string;
  countryCode: string;
  flagEmoji: string;
  fifaBadgeSince: number;
  careerStats: {
    matchesOfficiated: number;
    avgYellowCards: number;
    avgRedCards: number;
    penaltiesAwarded: number;
    varOverturns: number;
  };
  bioAr: string;
  bioEn: string;
}

export interface ICommentator extends Document {
  slug: string;
  fullNameAr: string;
  fullNameEn: string;
  photoUrl: string;
  birthDate: Date;
  nationalityAr: string;
  nationalityEn: string;
  countryCode: string;
  flagEmoji: string;
  primaryChannel: string;
  languages: string[];
  signatureLinesAr: string[];
  signatureLinesEn: string[];
  majorTournamentsCovered: string[];
  bioAr: string;
  bioEn: string;
}

const CoachSchema = new Schema<ICoach>(
  {
    slug: { type: String, required: true, unique: true },
    fullNameAr: { type: String, required: true },
    fullNameEn: { type: String, required: true },
    photoUrl: { type: String, default: '' },
    birthDate: { type: Date, required: true },
    nationalityAr: String,
    nationalityEn: String,
    countryCode: { type: String, index: true },
    flagEmoji: String,
    currentTeamId: { type: Schema.Types.ObjectId, ref: 'Team' },
    preferredFormations: [String],
    previousClubs: [
      {
        nameAr: String,
        nameEn: String,
        logoUrl: String,
        fromYear: Number,
        toYear: Schema.Types.Mixed,
      },
    ],
    trophies: [
      {
        nameAr: String,
        nameEn: String,
        clubAr: String,
        clubEn: String,
        season: String,
      },
    ],
    bioAr: String,
    bioEn: String,
    careerStats: {
      matches: Number,
      wins: Number,
      draws: Number,
      losses: Number,
      winRate: Number,
    },
  },
  { timestamps: true }
);

const StadiumSchema = new Schema<IStadium>(
  {
    slug: { type: String, required: true, unique: true },
    nameAr: { type: String, required: true },
    nameEn: { type: String, required: true },
    cityAr: String,
    cityEn: String,
    countryAr: String,
    countryEn: String,
    countryCode: { type: String, index: true },
    openedYear: { type: Number, required: true },
    capacity: { type: Number, required: true },
    surfaceAr: String,
    surfaceEn: String,
    ownerTeamId: { type: Schema.Types.ObjectId, ref: 'Team' },
    ownerTeamNameAr: String,
    ownerTeamNameEn: String,
    ownerTeamLogoUrl: String,
    imageUrl: String,
    historyAr: String,
    historyEn: String,
  },
  { timestamps: true }
);

const RefereeSchema = new Schema<IReferee>(
  {
    slug: { type: String, required: true, unique: true },
    fullNameAr: { type: String, required: true },
    fullNameEn: { type: String, required: true },
    photoUrl: String,
    birthDate: { type: Date, required: true },
    nationalityAr: String,
    nationalityEn: String,
    countryCode: { type: String, index: true },
    flagEmoji: String,
    fifaBadgeSince: Number,
    careerStats: {
      matchesOfficiated: Number,
      avgYellowCards: Number,
      avgRedCards: Number,
      penaltiesAwarded: Number,
      varOverturns: Number,
    },
    bioAr: String,
    bioEn: String,
  },
  { timestamps: true }
);

const CommentatorSchema = new Schema<ICommentator>(
  {
    slug: { type: String, required: true, unique: true },
    fullNameAr: { type: String, required: true },
    fullNameEn: { type: String, required: true },
    photoUrl: String,
    birthDate: { type: Date, required: true },
    nationalityAr: String,
    nationalityEn: String,
    countryCode: { type: String, index: true },
    flagEmoji: String,
    primaryChannel: String,
    languages: [String],
    signatureLinesAr: [String],
    signatureLinesEn: [String],
    majorTournamentsCovered: [String],
    bioAr: String,
    bioEn: String,
  },
  { timestamps: true }
);

export const Coach = mongoose.model<ICoach>('Coach', CoachSchema);
export const Stadium = mongoose.model<IStadium>('Stadium', StadiumSchema);
export const Referee = mongoose.model<IReferee>('Referee', RefereeSchema);
export const Commentator = mongoose.model<ICommentator>('Commentator', CommentatorSchema);
