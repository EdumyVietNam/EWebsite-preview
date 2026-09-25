export interface ProvinceSeedLevelResponse {
  inserted: number
  updated: number
  unchanged: number
  total: number
}

export interface ProvinceSeedResponse {
  provinces: ProvinceSeedLevelResponse
  wards: ProvinceSeedLevelResponse
}
