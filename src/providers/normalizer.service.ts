import { Types } from 'mongoose';
import { ApiIdMapping } from '../models/SecondaryModels';

export const normalizerService = {
  async resolveInternalId(
    provider: 'api-football' | 'sportmonks' | 'highlightly',
    entityType: 'league' | 'team' | 'player' | 'match' | 'coach' | 'stadium',
    extId: string
  ): Promise<Types.ObjectId | null> {
    const mapping = await ApiIdMapping.findOne({ provider, entityType, extId }).lean();
    return mapping ? mapping.internalId : null;
  },
  async upsertMapping(
    provider: 'api-football' | 'sportmonks' | 'highlightly',
    entityType: 'league' | 'team' | 'player' | 'match' | 'coach' | 'stadium',
    extId: string,
    internalId: Types.ObjectId
  ) {
    return ApiIdMapping.findOneAndUpdate(
      { provider, entityType, extId },
      { internalId },
      { upsert: true, new: true }
    );
  },
};
