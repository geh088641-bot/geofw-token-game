import type { RewardClaimRequest } from "./types";

export const ENABLE_ONCHAIN_REWARDS = false;

export interface OnchainRewardGateway {
  requestClaim(request: RewardClaimRequest): Promise<{ claimId: string }>;
}

export class DisabledOnchainRewardGateway implements OnchainRewardGateway {
  async requestClaim(_request: RewardClaimRequest): Promise<{ claimId: string }> {
    throw new Error("ONCHAIN_REWARDS_DISABLED");
  }
}
