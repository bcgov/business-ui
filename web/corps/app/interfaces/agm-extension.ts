// https://github.com/bcgov/business-schemas/blob/main/src/registry_schemas/schemas/agm_extension.json
export interface AgmExtensionPayload extends FilingPayloadData {
  year: string
  isFirstAgm: boolean | null
  extReqForAgmYear: boolean | null
  prevAgmRefDate?: string | null
  expireDateCurrExt?: string | null
}

export interface AgmExtensionFiling {
  agmExtension: AgmExtensionPayload
}

export type AgmExtensionDraftState = FilingGetByIdResponse<AgmExtensionFiling>
