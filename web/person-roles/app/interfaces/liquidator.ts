export interface LiquidatorPayload extends FilingPayloadData {
  relationships?: BusinessRelationship[]
  type: LiquidateType
  offices?: {
    liquidationRecordsOffice: {
      mailingAddress: ApiAddress
      deliveryAddress: ApiAddress
    }
  }
  changeOfLiquidatorsDate?: string // yyyy-mm-dd
  liquidationReportYear?: number // liquidationReport only
}

export interface ChangeOfLiquidators {
  changeOfLiquidators: LiquidatorPayload
}

export type LiquidatorDraftState = FilingGetByIdResponse<ChangeOfLiquidators>
