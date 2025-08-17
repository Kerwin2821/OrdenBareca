export interface WithdrawalOrder {
  id: number
  dateTime: string
  amount: number
  comment: string | null
  additionalInfo: string
  status: "HELD" | "PROCESSED" | "IN_PROGRESS" | "REJECTED"
  withdrawalType: string | null
  zelleBeneficiary: ZelleBeneficiary | null
  wireBeneficiary: WireBeneficiary | null
  bsBankBeneficiary: BsBankBeneficiary | null
  p2PBeneficiary: any | null
  userCustomer: UserCustomer
}

export interface ZelleBeneficiary {
  id: number
  alias: string
  name: string
  email: string
}

export interface WireBeneficiary {
  id: number
  alias: string
  firstName: string
  lastName: string
  accountNumber: string
  beneficiaryAddress: string
  additionalInfo: string
  hasIntermediaryBank: boolean
  internationalBank: any | null
  nationalBank: any | null
}

export interface BsBankBeneficiary {
  id: number
  alias: string
  accountNumber: string
  bankName: string
  imageSrc: string | null
  beneficiaryName: string
  idOrTaxId: string
}

export interface UserCustomer {
  id: number
  firstName: string
  lastName: string
  username: string
  password: string
  imageSrc: string
  userStatus: string
  coreClientNumber: string
}

export interface AuthResponse {
  id_token: string
}

// Nueva interfaz para la respuesta paginada
export interface PaginatedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number // Current page number (0-indexed)
  first: boolean
  last: boolean
  empty: boolean
}
