import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IUser extends Document {
  username?: string;
  name: string;
  email: string;
  passwordHash?: string;
  googleId?: string;
  avatarUrl?: string;
  role: 'user' | 'admin';
  refreshTokenHash?: string;
  predictionPoints: number;
  preferences: {
    lang: 'ar' | 'en';
    theme: 'dark' | 'light';
    spoilerFree: boolean;
    onboardingCompleted: boolean;
    leagueOrder: string[];
    matchOrder: Record<string, string[]>;
    favoriteTeams: Types.ObjectId[];
    favoriteLeagues: Types.ObjectId[];
    notifications: {
      goals: boolean;
      kickoff: boolean;
      lineups: boolean;
      var: boolean;
      fullTime: boolean;
      teamOverrides: Record<string, { goals: boolean; kickoff: boolean; lineups: boolean; var: boolean }>;
    };
  };
  pushSubscriptions: {
    endpoint: string;
    keys: { p256dh: string; auth: string };
  }[];
}

const UserSchema = new Schema<IUser>(
  {
    username: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String },
    googleId: { type: String, sparse: true },
    avatarUrl: { type: String, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    refreshTokenHash: { type: String },
    predictionPoints: { type: Number, default: 0 },
    preferences: {
      lang: { type: String, enum: ['ar', 'en'], default: 'ar' },
      theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
      spoilerFree: { type: Boolean, default: false },
      onboardingCompleted: { type: Boolean, default: false },
      leagueOrder: [{ type: String }],
      matchOrder: { type: Schema.Types.Mixed, default: {} },
      favoriteTeams: [{ type: Schema.Types.ObjectId, ref: 'Team' }],
      favoriteLeagues: [{ type: Schema.Types.ObjectId, ref: 'League' }],
      notifications: {
        goals: { type: Boolean, default: true },
        kickoff: { type: Boolean, default: true },
        lineups: { type: Boolean, default: true },
        var: { type: Boolean, default: true },
        fullTime: { type: Boolean, default: true },
        teamOverrides: { type: Schema.Types.Mixed, default: {} },
      },
    },
    pushSubscriptions: [
      {
        endpoint: String,
        keys: { p256dh: String, auth: String },
      },
    ],
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);
