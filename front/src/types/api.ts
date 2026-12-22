export interface AuthResponse {
  token: string
  user_id: number
  user_role: string
  user_member_id?: number | null
}

// ============================================
// DICTIONARY TYPES
// ============================================

export interface DictionaryItem {
  id: number | string
  name?: string
  parentId?: number | string | null
  [key: string]: unknown
}

export interface CityItem {
  count_name?: string
  okr_name?: string
  sub_name?: string
  id: number
  name_city: string
  desc_city?: string
  pred_city?: string
  tel_city?: string
  email?: string
  city_sub?: number
  updated_date?: string
}

export interface RegionItem {
  id: number
  region_name: string
  region_desk?: string
  updated_date?: string
}

export interface DistrictItem {
  id: number
  rai_name: string
  rai_desc?: string
  rai_num?: number
  rai_reg?: number
  updated_date?: string
}

export interface SubektItem {
  id: number
  sub_name: string
  sub_okr?: number
}

export interface OkrugItem {
  id: number
  okr_name: string
  okr_count?: number
}

export interface CountryItem {
  id: number
  count_name: string
}

export interface BaseItem {
  id: number
  base_name: string
  base_adres?: string
  base_desc?: string
  base_sait?: string
  base_rai?: number
  updated_date?: string
}

export interface BaseHouseItem {
  id: number
  basefd_name: string
  basefd_stol?: number
  basefd_kuh?: number
  basefd_base: number
  updated_date?: string
}

export interface BaseHouseRoomItem {
  id: number
  basenom_name: string
  basenom_mest?: number
  basenom_ud?: boolean
  basenom_bal?: boolean
  basenom_sem?: number
  basenom_pod?: string
  basenom_prais?: number
  basenom_akt?: string
  basenom_fd: number
  basenom_koi?: number
  updated_date?: string
}

export interface ContractorItem {
  id: number
  cont_fio: string
  cont_desc?: string
  cont_email?: string
  cont_tel1?: string
  cont_tel2?: string
  cont_tel3?: string
  cont_zan?: string
  updated_date?: string
}

export interface RouteItem {
  id: number
  rout_name: string
  rout_desc?: string
  rout_mount?: number
  rout_per?: string
  rout_sup?: number
  rout_tip?: string
  rout_comp?: string
  rout_winter?: boolean
  updated_date?: string
}

export interface SummitItem {
  id: number
  mount_name: string
  mount_rai: number
  mount_desc?: string
  mount_height?: number
  updated_date?: string
}

export interface LaboratoryItem {
  id: number
  laba_name: string
  laba_desk?: string
  laba_rai?: number
  updated_date?: string
}

export interface LaboratoryRouteItem {
  id: number
  labatr_name: string
  labatr_typ?: string
  labatr_sl?: string
  labatr_dl?: number
  labatr_kolb?: number
  labatr_lab?: number
  labatr_desk?: string
  updated_date?: string
}

export interface TrainingProgramItem {
  id: number
  prog_razd?: string
}

// ============================================
// MEMBER TYPES
// ============================================

export interface MemberItem<BirthDate = string, PaymentDate = string> {
  member_photo?: string | null
  id: number
  user_id?: number
  fio: string
  date_birth?: BirthDate
  gender?: string
  tel_1?: string
  tel_2?: string
  memb_email?: string
  memb_city?: number
  size_cloth?: string
  size_shoe?: string
  memb?: boolean
  emergency_contact?: string
  about_me?: string
  photo_preview?: string
  last_payment_date?: PaymentDate
  created_date?: string
  updated_date?: string
  [key: string]: unknown
}

export interface MemberPhotoItem {
  id: number
  photo?: string
}

export interface MembalpItem {
  id: number
  alprazr?: string
  alpinstr?: string
  alpinstrnom?: string
  alpzeton?: string
  date_zeton?: string
  skali?: string
  ledu?: string
  updated_date?: string
}

export interface MemberExamItem {
  id: number
  zachmemb?: number
  zach_name?: string
  zach_note?: string
  zach_e2?: string | number
  zach_e1?: string | number
  zach_grade?: string
  zach_date?: string
  updated_date?: string
}

export interface MemberSportCategoryItem {
  id: number
  member: number
  type?: string
  ball?: string | number
  date_pr?: string
  date_completion?: string
  nomer_prik?: string
  gde_pris?: string
  updated_date?: string
}

export interface MemberLabaAscentItem {
  id: number
  depart_plan?: number
  ascent_member?: number
  ascent_date?: string
  ascent_belay?: string
  laba_name?: string
  labatr_name?: string
  labatr_sl?: string
  ascent_type?: string
  laba_route?: number
  updated_date?: string
}

// ============================================
// EVENT TYPES
// ============================================

export interface EventItem<EventDate = string> {
  id: number
  status: import('../../../api/openapi').components['schemas']['EventStatus']
  event_name: string
  event_start: EventDate
  event_finish: EventDate
  event_st?: number
  isHeadCoach?: boolean
  event_ob?: number
  event_doctor?: number
  event_organizer?: number
  event_desc?: string
  event_full_desc?: string
  price?: number
  price_sport?: number
  price_tourist?: number
  price_desc?: string
  price_sport_desc?: string
  price_tourist_desc?: string
  sport_prepayment?: number
  background_color?: string
  updated_date?: string
  // Joined fields
  ob_fio?: string
  st_fio?: string
  doctor_fio?: string
  base_name?: string
  raion_id_list?: number[]
  [key: string]: unknown
}

export type EventApplicationItem =
  import('../../../api/openapi').components['schemas']['EventApplication']
export type ApplicationListItem =
  import('../../../api/openapi').components['schemas']['ApplicationListItem']

export interface EventMemberItem {
  id: number
  eventmemb_even?: number
  eventmemb_memb?: number
  eventmemb_dates?: string
  eventmemb_datef?: string
  eventmemb_gen?: string
  eventmemb_pred?: number
  eventmemb_opl?: number
  eventmemb_role?: string
  eventmemb_nstrah?: string
  eventmemb_nmed?: string
  strah_file_path?: string
  strah_file_name?: string
  med_file_path?: string
  med_file_name?: string
  updated_date?: string
  // Joined fields
  fio?: string
  [key: string]: unknown
}

export interface EventSmenaItem {
  id: number
  smena_event?: number
  smena_tip?: string
  smena_dates?: string
  smena_datef?: string
  smena_name?: string
  updated_date?: string
}

export interface EventFileItem {
  id: number
  file_name?: string
  file_path?: string
  event?: number
  file_desc?: string
}

export interface EventContractorServiceItem {
  id: number
  event?: number
  contractor?: number
  tarif?: string
  count?: number
  transfer?: boolean
  residence?: boolean
  date_start?: string
  date_end?: string
  service_type?: string
  updated_date?: string
}

export interface EventEquipmentItem {
  id: number
  event_id?: number
  template_id?: number
  equip_id?: number
  equip_name?: string
  equip_type?: string
  equip_desc?: string
  event_desc?: string
  quantity?: number
  type?: string
  updated_date?: string
}

export interface EventManagementStaffItem {
  id: number
  event?: number
  date?: string
  ob?: number
  st?: number
  doctor?: number
}

export interface EventInstructionLogItem {
  id: number
  event?: number
  date?: string
  instruction_order?: number
  instruction?: string
  manual?: boolean
}

export interface EventDepartPlanLabaAscentItem {
  id: number
  depart_plan?: number
  ascent_member?: number
  ascent_date?: string
  ascent_belay?: string
  ascent_type?: string
  laba_route?: number
  updated_date?: string
  // Joined fields
  fio?: string
  rout_name?: string
  laba_name?: string
}

export interface EventStatisticsItem {
  label: string
  value: number
  [key: string]: unknown
}

export interface EventProtocolItem {
  id?: number
  event?: number
  // Additional protocol fields
  [key: string]: unknown
}

export interface EventBaseItem {
  base_id?: number
  id: number
  base_name?: string
  base_adres?: string
  base_desc?: string
  base_sait?: string
  base_rai?: number
  updated_date?: string
  // Event-specific fields
  event_m?: number
  base_m?: number
}

export interface EventBaseHouseItem {
  id: number
  basefd_name?: string
  basefd_stol?: number
  basefd_kuh?: number
  basefd_base?: number
  updated_date?: string
}

export interface EventBaseHouseRoomItem {
  id: number
  basenom_name?: string
  basenom_mest?: number
  basenom_ud?: boolean
  basenom_bal?: boolean
  basenom_sem?: number
  basenom_pod?: string
  basenom_prais?: number
  basenom_akt?: string
  basenom_fd?: number
  basenom_koi?: number
  updated_date?: string
  // Event-specific fields
  event?: number
  basefd?: number
  date_st?: string
  date_f?: string
}

export interface EventMemberInRoomItem {
  id: number
  base_per?: number
  event_per?: number
  per_desk?: string
}

export interface EventFullBaseItem {
  id: number
  base_name?: string
  basefd_name?: string
  basenom_name?: string
  basenom_mest?: number
  [key: string]: unknown
}

// ============================================
// DEPARTMENT TYPES
// ============================================

export interface DepartmentItem {
  id: number
  depart_event?: number
  depart_tip?: string
  depart_dates?: string
  depart_datef?: string
  depart_name?: string
  depart_inst?: number
  updated_date?: string
  // Joined fields
  instructor_fio?: string
  [key: string]: unknown
}

export interface DepartmentMemberItem {
  member_id?: number
  member_fio?: string
  id: number
  membd_dep?: number
  membd_memb?: number
  membd_date?: string
  // Joined fields
  fio?: string
  [key: string]: unknown
}

export interface EventMemberDepartmentByDate extends DepartmentMemberItem {
  membd_date: string
  existedDept: boolean
  department?: string
  depart_plan?: string
}

export interface DepartPlanItem<PlanId = number> {
  approved_st: import('../../../api/openapi').components['schemas']['DepartmentPlan']['approved_st']
  rout_mount?: number
  mount_name?: string
  rout_name?: string
  rout_comp?: string
  id: PlanId
  department?: number
  route?: number
  start?: string
  ob_agreement?: string
  type?: string
  laba?: number
  ascent_head?: number
  place?: string
  comment?: string
  accepted?: string
  prev_accepted_route?: number
  updated_date?: string
  // Joined fields
  route_name?: string
  laba_name?: string
  ascent_head_fio?: string
  [key: string]: unknown
}

export interface DepartPlanJournalItem {
  id: number
  plan?: number
  comm_time?: string
  place_plan?: string
  direction?: string
  place_fact?: string
  updated_date?: string
}

// ============================================
// ASCENT TYPES
// ============================================

export interface MemberAscentItem {
  id: number
  asc_event?: number
  asc_memb?: number
  asc_route?: number
  asc_date?: string
  asc_typ?: string
  asc_kolu?: number
  asc_ruk?: string
  asc_times?: string
  asc_timesf?: string
  updated_date?: string
  // Joined from route
  rout_name?: string
  rout_mount?: number
  rout_comp?: string
  // Joined from mount
  mount_name?: string
  mount_rai?: number
  // Joined from raion
  rai_name?: string
  rai_reg?: number
  // Joined from region
  region_name?: string
  // Joined from event
  event_name?: string
}

export interface AscentChartPoint {
  label: string
  value: number
}

// ============================================
// BOARD & REGIONAL TYPES
// ============================================

export type BoardMemberItem = import('../../../api/openapi').components['schemas']['BoardMember']

export type RegionalOfficeItem =
  import('../../../api/openapi').components['schemas']['RegionalOffice']

// ============================================
// MEMBERSHIP TYPES
// ============================================

export interface VotingResult {
  [memberId: number]: 'yes' | 'no'
}

export interface MembershipApplicationItem {
  id: number
  member_id?: number | null
  status?: 'Новая' | 'Принято' | 'Отклонено'
  voting_results?: VotingResult | null
  payment_confirmed: number
  created_date?: string
  updated_date?: string
  // Joined fields
  fio?: string
  votes?: { memberId: number; fio: string; vote: 'yes' | 'no' }[]
  votingResultsWithFio?: string
}

// ============================================
// OTHER TYPES
// ============================================

export interface CompanyDataItem {
  id?: number
  company_name?: string
  company_charter?: string | null
  company_charter_file_path?: string
  company_charter_file_name?: string
  [key: string]: unknown
}

export interface MinutesOfMeetingsItem {
  id: number
  file_name?: string
  file_path?: string
  file_date?: string
  updated_date?: string
}

export interface StorageItem {
  id: number
  stor_name?: string
  stor_desk?: string
  morg?: boolean
  stor_user?: number
  updated_date?: string
}

export interface EquipmentTypeItem {
  equip_type?: string
  id: number
  equip_name?: string
  equip_desc?: string
  updated_date?: string
}

export interface EquipmentTemplateItem {
  id: number
  template_name?: string
  template_desc?: string
  updated_date?: string
}

export interface EquipmentTemplateEquipItem {
  id: number
  template_id?: number
  equip_id?: number
  quantity?: number
  updated_date?: string
  // Joined fields
  equip_name?: string
}

// ============================================
// CHART DATA
// ============================================

export interface ChartDataPoint {
  label: string
  value: number
}

export type MemberAscentChartDataPoint = [label: string, value: string]

export interface EventAscentChartDataPoint {
  rout_comp: string
  count: number
}

// ============================================
// AUTH TYPES
// ============================================

export interface UserProfile {
  id: number
  role: string
  memberId: number
  isClubMember: boolean
  isBoardMember: boolean
}

export interface LoginResponse {
  success: boolean
  token: string
  user_role: string
  user_id: number
  user_member_id: number
}

export interface AuthErrorResponse {
  success: boolean
  message?: string
}

export interface EquipmentItem {
  category?: string
  id: number
  equip_member: number
  equip_name: string
  equip: number
  equip_type: string
  equip_storage: number
  equip_storage_name: string
  loss: boolean
  quantity: number
  stor_name?: string
}
