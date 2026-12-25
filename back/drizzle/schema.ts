import { mysqlTable, mysqlSchema, AnyMySqlColumn, foreignKey, primaryKey, int, date, mysqlEnum, datetime, varchar, text, unique, longtext, index, tinyint, json, double, customType, boolean } from "drizzle-orm/mysql-core"
import { sql } from "drizzle-orm"

const mediumblob = customType<{ data: Buffer; driverData: Buffer }>({
	dataType: () => "mediumblob",
})

export const ascent = mysqlTable("ascent", {
	id: int().autoincrement().notNull(),
	ascEvent: int("asc_event").references(() => eventalp.id),
	ascMemb: int("asc_memb").notNull().references(() => member.id),
	ascRoute: int("asc_route").notNull().references(() => route.id),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	ascDate: date("asc_date", { mode: 'string' }).notNull(),
	ascTyp: mysqlEnum("asc_typ", ['Участник','Инструктор','Руководитель','Стажёр']).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	ascKolu: int("asc_kolu"),
	ascRuk: varchar("asc_ruk", { length: 120 }),
	ascTimes: datetime("asc_times", { mode: 'string'}),
	ascTimesf: datetime("asc_timesf", { mode: 'string'}),
},
(table) => [
	primaryKey({ columns: [table.id], name: "ascent_id"}),
]);

export const base = mysqlTable("base", {
	id: int().autoincrement().notNull(),
	baseRai: int("base_rai").notNull().references(() => raion.id),
	baseName: varchar("base_name", { length: 100 }).notNull(),
	baseAdres: varchar("base_adres", { length: 250 }),
	baseDesc: text("base_desc"),
	baseSait: varchar("base_sait", { length: 250 }),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "base_id"}),
]);

export const baseHouse = mysqlTable("base_house", {
	id: int().autoincrement().notNull(),
	basefdBase: int("basefd_base").notNull().references(() => base.id),
	basefdName: varchar("basefd_name", { length: 100 }).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	basefdStol: tinyint("basefd_stol").default(0).notNull(),
	basefdKuh: tinyint("basefd_kuh").default(0).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "base_house_id"}),
]);

export const baseHouseRoom = mysqlTable("base_house_room", {
	id: int().autoincrement().notNull(),
	basenomFd: int("basenom_fd").notNull().references(() => baseHouse.id),
	basenomMest: int("basenom_mest").default(2).notNull(),
	basenomUd: mysqlEnum("basenom_ud", ['В номере','На этаже','На улице']).notNull(),
	basenomBal: tinyint("basenom_bal").default(0).notNull(),
	basenomSem: tinyint("basenom_sem").default(0).notNull(),
	basenomPod: tinyint("basenom_pod").default(0).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	basenomPrais: int("basenom_prais").default(1000).notNull(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	basenomAkt: date("basenom_akt", { mode: 'string' }).default(sql`(curdate())`).notNull(),
	basenomName: varchar("basenom_name", { length: 100 }).notNull(),
	basenomKoi: tinyint("basenom_koi").default(0).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "base_house_room_id"}),
]);

export const baseInEventalp = mysqlTable("base_in_eventalp", {
	id: int().autoincrement().notNull(),
	baseM: int("base_m").references(() => base.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	eventM: int("event_m").references(() => eventalp.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "base_in_eventalp_id"}),
	unique("base_eventalp_unique").on(table.baseM, table.eventM),
]);

export const baseroomInEvent = mysqlTable("baseroom_in_event", {
	id: int().autoincrement().notNull(),
	event: int().notNull().references(() => eventalp.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	basefd: int().notNull().references(() => baseHouseRoom.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	dateSt: date("date_st", { mode: 'string' }).notNull(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	dateF: date("date_f", { mode: 'string' }).notNull(),
	fpay: tinyint().default(0).notNull(),
	ppay: int().default(0).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "baseroom_in_event_id"}),
]);

export const boardMembers = mysqlTable("board_members", {
	id: int().autoincrement().notNull(),
	memberId: int("member_id").notNull().references(() => member.id),
	position: varchar({ length: 256 }),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	primaryKey({ columns: [table.id], name: "board_members_id"}),
]);

export const city = mysqlTable("city", {
	id: int().autoincrement().notNull(),
	nameCity: varchar("name_city", { length: 100 }).notNull(),
	descCity: text("desc_city"),
	predCity: varchar("pred_city", { length: 250 }),
	telCity: varchar("tel_city", { length: 20 }),
	email: varchar({ length: 100 }),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	citySub: int("city_sub").references(() => subekt.id, { onDelete: "restrict", onUpdate: "cascade" } ),
},
(table) => [
	primaryKey({ columns: [table.id], name: "city_id"}),
]);

export const companyData = mysqlTable("company_data", {
	id: int().autoincrement().notNull(),
	companyCharter: longtext("company_charter"),
	legalAddress: varchar("legal_address", { length: 512 }),
	phone: varchar({ length: 20 }),
	email: varchar({ length: 100 }),
	companyCharterFilePath: varchar("company_charter_file_path", { length: 200 }),
},
(table) => [
	primaryKey({ columns: [table.id], name: "company_data_id"}),
]);

export const contrInBase = mysqlTable("contr_in_base", {
	baseBase: int("base_base").notNull().references(() => base.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	baseContr: int("base_contr").notNull().references(() => contractor.id),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	primaryKey({ columns: [table.baseBase, table.baseContr], name: "contr_in_base_base_base_base_contr"}),
]);

export const contractor = mysqlTable("contractor", {
	id: int().autoincrement().notNull(),
	contFio: varchar("cont_fio", { length: 100 }).notNull(),
	contTel1: varchar("cont_tel1", { length: 15 }),
	contTel2: varchar("cont_tel2", { length: 15 }),
	contTel3: varchar("cont_tel3", { length: 15 }),
	contEmail: varchar("cont_email", { length: 100 }),
	contDesc: text("cont_desc"),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	contZan: mysqlEnum("cont_zan", ['Администратор','Водитель','Повар']).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "contractor_id"}),
]);

export const country = mysqlTable("country", {
	id: int().autoincrement().notNull(),
	countName: varchar("count_name", { length: 100 }).notNull(),
	countDesk: text("count_desk"),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "country_id"}),
]);

export const depart = mysqlTable("depart", {
	id: int().autoincrement().notNull(),
	departEvent: int("depart_event").notNull().references(() => eventalp.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	departTip: mysqlEnum("depart_tip", ['СО','НП','УТ','СС','СМ','ХЗ']).default('НП'),
	departName: varchar("depart_name", { length: 100 }).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	departDates: date("depart_dates", { mode: 'string' }).notNull(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	departDatef: date("depart_datef", { mode: 'string' }).notNull(),
	departInst: int("depart_inst").references(() => member.id, { onDelete: "cascade", onUpdate: "cascade" } ),
},
(table) => [
	primaryKey({ columns: [table.id], name: "depart_id"}),
]);

export const departPlan = mysqlTable("depart_plan", {
	id: int().autoincrement().notNull(),
	department: int().notNull().references(() => depart.id, { onDelete: "cascade", onUpdate: "restrict" } ),
	route: int().references(() => route.id, { onDelete: "restrict", onUpdate: "cascade" } ),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	start: date({ mode: 'string' }).notNull(),
	approvedSt: tinyint("approved_st").default(0).notNull(),
	obAgreement: tinyint("ob_agreement").default(0).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	type: mysqlEnum(['Заезд','Подход/отход','Восхождение','Занятие','Отдых','Отъезд','Лекция','Практика']).notNull(),
	laba: int().references(() => laba.id),
	accepted: mysqlEnum(['','Зачтено','Не зачтено']),
	ascentHead: int("ascent_head"),
	place: varchar({ length: 100 }),
	prevAcceptedRoute: int("prev_accepted_route"),
	comment: text(),
},
(table) => [
	index("ascent_plan_depart_FK").on(table.department),
	index("ascent_plan_route_FK").on(table.route),
	primaryKey({ columns: [table.id], name: "depart_plan_id"}),
]);

export const departPlanJournal = mysqlTable("depart_plan_journal", {
	id: int().autoincrement().notNull(),
	plan: int().notNull().references(() => departPlan.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	locationType: varchar("location_type", { length: 30 }),
	routeSection: tinyint("route_section"),
	noContact: tinyint("no_contact").default(0).notNull(),
	comment: text(),
	updatedBy: int("updated_by"),
	revision: int().default(1).notNull(),
	commTime: datetime("comm_time", { mode: 'string'}).notNull(),
	placePlan: varchar("place_plan", { length: 250 }),
	direction: mysqlEnum(['Подъем','Спуск','Бивуак','Пропуск']),
	placeFact: varchar("place_fact", { length: 250 }),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	index("ascplan_zur_ascent_plan_FK").on(table.plan),
	primaryKey({ columns: [table.id], name: "depart_plan_journal_id"}),
]);

export const equip = mysqlTable("equip", {
	id: int().autoincrement().notNull(),
	equipName: varchar("equip_name", { length: 100 }).notNull(),
	equipDesc: text("equip_desc"),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	equipType: mysqlEnum("equip_type", ['Альп','Скалы','Лед','Бивуак','Шмотки']).default('Альп').notNull(),
	equipPrice: int("equip_price").default(0).notNull(),
	equipLossPrice: int("equip_loss_price").default(0).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "equip_id"}),
]);

export const equipMtc = mysqlTable("equip_mtc", {
	id: int().autoincrement().notNull(),
	equip: int().notNull().references(() => equip.id, { onDelete: "restrict", onUpdate: "cascade" } ),
	equipName: varchar("equip_name", { length: 100 }).notNull(),
	equipMember: int("equip_member").notNull().references(() => member.id, { onDelete: "restrict", onUpdate: "cascade" } ),
	equipStorage: int("equip_storage").references(() => storage.id, { onDelete: "restrict", onUpdate: "cascade" } ),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	loss: tinyint().default(0).notNull(),
	quantity: int().default(1),
},
(table) => [
	primaryKey({ columns: [table.id], name: "equip_mtc_id"}),
]);

export const equipmentTemplate = mysqlTable("equipment_template", {
	id: int().autoincrement().notNull(),
	templateName: varchar("template_name", { length: 100 }).notNull(),
	templateDesc: text("template_desc"),
},
(table) => [
	primaryKey({ columns: [table.id], name: "equipment_template_id"}),
]);

export const eventApplication = mysqlTable("event_application", {
	id: int().autoincrement().notNull(),
	event: int().notNull().references(() => eventalp.id),
	member: int().notNull().references(() => member.id),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	dateStart: date("date_start", { mode: 'string' }).notNull(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	dateFinish: date("date_finish", { mode: 'string' }).notNull(),
	departmentType: mysqlEnum("department_type", ['СО','НП','УТ','СС','СМ']).notNull(),
	department: int(),
	accepted: tinyint().default(0),
},
(table) => [
	index("eventinst_eventalp_FK").on(table.event),
	index("eventinst_member_FK").on(table.member),
	foreignKey({ name: "event_application_department_id_fk", columns: [table.department], foreignColumns: [depart.id] }).onDelete("set null"),
	primaryKey({ columns: [table.id], name: "event_application_id"}),
]);

export const eventContractorService = mysqlTable("event_contractor_service", {
	event: int().notNull().references(() => eventalp.id),
	contractor: int().notNull().references(() => contractor.id),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	tarif: int().default(0).notNull(),
	count: int().default(1).notNull(),
	transfer: int().default(0).notNull(),
	residence: int().default(0).notNull(),
	id: int().autoincrement().notNull(),
	dateStart: datetime("date_start", { mode: 'string'}),
	dateEnd: datetime("date_end", { mode: 'string'}),
	serviceType: varchar("service_type", { length: 100 }).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "event_contractor_service_id"}),
]);

export const eventEquipment = mysqlTable("event_equipment", {
	id: int().autoincrement().notNull(),
	eventId: int("event_id").references(() => eventalp.id, { onDelete: "restrict", onUpdate: "cascade" } ),
	templateId: int("template_id").references(() => equipmentTemplate.id, { onDelete: "restrict", onUpdate: "cascade" } ),
	equipId: int("equip_id").references(() => equip.id, { onDelete: "restrict", onUpdate: "cascade" } ),
	quantity: int().default(1).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	type: mysqlEnum(['Личное','Групповое']).default('Личное'),
},
(table) => [
	primaryKey({ columns: [table.id], name: "event_equipment_id"}),
]);

export const eventFiles = mysqlTable("event_files", {
	id: int().autoincrement().notNull(),
	fileName: varchar("file_name", { length: 100 }).notNull(),
	filePath: varchar("file_path", { length: 100 }).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	event: int().notNull().references(() => eventalp.id),
	fileDesc: longtext("file_desc"),
},
(table) => [
	primaryKey({ columns: [table.id], name: "event_files_id"}),
]);

export const eventInstructionLog = mysqlTable("event_instruction_log", {
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	date: date({ mode: 'string' }),
	id: int().autoincrement().notNull(),
	event: int().notNull().references(() => eventalp.id, { onDelete: "cascade", onUpdate: "restrict" } ),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`),
	instruction: longtext(),
	manual: tinyint().default(0),
	instructionOrder: int("instruction_order").default(0),
},
(table) => [
	index("event_management_staff_eventalp_FK").on(table.event),
	index("event_instruction_log_eventalp_FK").on(table.event),
	primaryKey({ columns: [table.id], name: "event_instruction_log_id"}),
]);

export const eventManagementStaff = mysqlTable("event_management_staff", {
	ob: int().references(() => member.id),
	st: int().references(() => member.id),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	date: date({ mode: 'string' }),
	id: int().autoincrement().notNull(),
	event: int().notNull().references(() => eventalp.id, { onDelete: "cascade", onUpdate: "restrict" } ),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`),
	doctor: int().references(() => member.id),
},
(table) => [
	primaryKey({ columns: [table.id], name: "event_management_staff_id"}),
	unique("event_management_staff_unique").on(table.date, table.event),
]);

export const eventWarnings = mysqlTable("event_warnings", {
	event: int().notNull().references(() => eventalp.id),
	id: int().autoincrement().notNull(),
	type: varchar({ length: 100 }).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	isActual: tinyint("is_actual").default(0).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "event_warnings_id"}),
]);

export const eventalp = mysqlTable("eventalp", {
	id: int().autoincrement().notNull(),
	timezone: varchar({ length: 64 }).default('Europe/Moscow').notNull(),
	eventName: varchar("event_name", { length: 100 }).notNull(),
	status: mysqlEnum("status", ['open','closed']).default('open').notNull(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	eventStart: date("event_start", { mode: 'string' }).notNull(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	eventFinish: date("event_finish", { mode: 'string' }).notNull(),
	eventSt: int("event_st").notNull().references(() => member.id),
	eventOb: int("event_ob").notNull().references(() => member.id),
	eventDesc: text("event_desc"),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	price: int(),
	eventOrganizer: int("event_organizer").references(() => member.id, { onDelete: "restrict" } ),
	eventType: mysqlEnum("event_type", ['Восхождения','ТрИТОнн','Скалы','Лёд','Спасработы','Лавинка','ОФП']),
	eventDoctor: int("event_doctor").references(() => member.id),
	priceSport: int("price_sport").default(0),
	priceTourist: int("price_tourist").default(0),
	eventFullDesc: text("event_full_desc"),
	priceDesc: text("price_desc"),
	priceSportDesc: text("price_sport_desc"),
	priceTouristDesc: text("price_tourist_desc"),
	backgroundColor: varchar("background_color", { length: 100 }),
	sportPrepayment: int("sport_prepayment"),
},
(table) => [
	primaryKey({ columns: [table.id], name: "eventalp_id"}),
]);

export const eventalpInRaion = mysqlTable("eventalp_in_raion", {
	id: int().autoincrement().notNull(),
	raionM: int("raion_m").references(() => raion.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	eventM: int("event_m").references(() => eventalp.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	index("base_eventalp_eventalp_FK").on(table.eventM),
	primaryKey({ columns: [table.id], name: "eventalp_in_raion_id"}),
	unique("base_eventalp_unique").on(table.raionM, table.eventM),
]);

export const eventmemb = mysqlTable("eventmemb", {
	id: int().autoincrement().notNull(),
	eventmembEven: int("eventmemb_even").notNull().references(() => eventalp.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	eventmembMemb: int("eventmemb_memb").notNull().references(() => member.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	eventmembNstrah: tinyint("eventmemb_nstrah").default(0).notNull(),
	eventmembNmed: tinyint("eventmemb_nmed").default(0).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	eventmembDates: date("eventmemb_dates", { mode: 'string' }).notNull(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	eventmembDatef: date("eventmemb_datef", { mode: 'string' }).notNull(),
	eventmembGen: tinyint("eventmemb_gen").default(0).notNull(),
	eventmembPred: int("eventmemb_pred"),
	eventmembOpl: tinyint("eventmemb_opl").default(0).notNull(),
	eventmembRole: mysqlEnum("eventmemb_role", ['Участник','Инструктор','Стажёр','Спортсмен','Турист']).default('Участник').notNull(),
	strahFilePath: varchar("strah_file_path", { length: 300 }),
	medFilePath: varchar("med_file_path", { length: 300 }),
	strahFileName: varchar("strah_file_name", { length: 300 }),
	medFileName: varchar("med_file_name", { length: 300 }),
},
(table) => [
	index("eventinst_eventalp_FK").on(table.eventmembEven),
	index("eventinst_member_FK").on(table.eventmembMemb),
	primaryKey({ columns: [table.id], name: "eventmemb_id"}),
	unique("eventmemb_unique_1").on(table.eventmembEven, table.eventmembMemb, table.eventmembDates, table.eventmembDatef),
]);

export const eventmemberInEventroom = mysqlTable("eventmember_in_eventroom", {
	id: int().autoincrement().notNull(),
	basePer: int("base_per").notNull().references(() => baseroomInEvent.id, { onDelete: "cascade", onUpdate: "restrict" } ),
	eventPer: int("event_per").notNull().references(() => eventmemb.id),
	perDesk: varchar("per_desk", { length: 100 }),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "eventmember_in_eventroom_id"}),
	unique("base_ev_per_unique").on(table.basePer, table.eventPer),
]);

export const laba = mysqlTable("laba", {
	id: int().autoincrement().notNull(),
	labaRai: int("laba_rai").notNull().references(() => raion.id),
	labaName: varchar("laba_name", { length: 250 }).notNull(),
	labaDesk: text("laba_desk"),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	labaTyp: mysqlEnum("laba_typ", ['Скалы','Лёд','Ночевки']),
},
(table) => [
	primaryKey({ columns: [table.id], name: "laba_id"}),
]);

export const labaRouteAscent = mysqlTable("laba_route_ascent", {
	id: int().autoincrement().notNull(),
	ascentType: mysqlEnum("ascent_type", ['Онсайт','Флеш','Редпоинт']).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	labaRoute: int("laba_route").notNull().references(() => labaTr.id),
	ascentBelay: varchar("ascent_belay", { length: 100 }).notNull(),
	ascentDate: datetime("ascent_date", { mode: 'string'}).notNull(),
	ascentMember: int("ascent_member").notNull().references(() => member.id),
	departPlan: int("depart_plan").references(() => departPlan.id),
},
(table) => [
	index("laba_tr_laba_FK").on(table.labaRoute),
	primaryKey({ columns: [table.id], name: "laba_route_ascent_id"}),
]);

export const labaTr = mysqlTable("laba_tr", {
	id: int().autoincrement().notNull(),
	labatrName: varchar("labatr_name", { length: 100 }).notNull(),
	labatrTyp: mysqlEnum("labatr_typ", ['Скала','Лед','Микст','Драйтул','ИТО','Теория','Практика']).notNull(),
	labatrSl: varchar("labatr_sl", { length: 5 }).default('0').notNull(),
	labatrDl: int("labatr_dl").default(0).notNull(),
	labatrKolb: int("labatr_kolb").default(0).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	labatrLab: int("labatr_lab").notNull().references(() => laba.id),
	labatrDesk: text("labatr_desk"),
},
(table) => [
	primaryKey({ columns: [table.id], name: "laba_tr_id"}),
]);

export const membalp = mysqlTable("membalp", {
	id: int().notNull().references(() => member.id, { onDelete: "cascade", onUpdate: "restrict" } ),
	alprazr: mysqlEnum(['3','2','1','КМС','МС','МСМК','ЗМС']),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	dateRazr: date("date_razr", { mode: 'string' }),
	alpzeton: int(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	dateZeton: date("date_zeton", { mode: 'string' }),
	alpinstr: mysqlEnum(['3','2','1']),
	alpinstrnom: int(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	dateInstr: date("date_instr", { mode: 'string' }),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	skali: mysqlEnum(['5a','5b','5c','6a','6b','6c','7a','7b','7c','8a','8b','8c','9a']).default('5a'),
	ledu: mysqlEnum(['WI2','WI3','WI4','WI5','WI6','WI7']).default('WI2'),
},
(table) => [
	unique("membalp_unique").on(table.id),
]);

export const membalpzach = mysqlTable("membalpzach", {
	zachmemb: int().notNull().references(() => member.id),
	zachName: mysqlEnum("zach_name", ['Оказание доврачебной помощи','Транспортировка подручными средствами','Нормативные документы ФАР','Cпасработы на сложном рельефе в двойке','Cпасработы на сложном рельефе в группе']).notNull(),
	zachGrade: mysqlEnum("zach_grade", ['3','4','5']).notNull(),
	zachE1: varchar("zach_e1", { length: 100 }),
	zachE2: varchar("zach_e2", { length: 100 }),
	zachNote: text("zach_note"),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	id: int().autoincrement().notNull(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	zachDate: date("zach_date", { mode: 'string' }),
},
(table) => [
	index("membalpzach_member_FK_1").on(table.zachE1),
	index("membalpzach_member_FK_2").on(table.zachE2),
	primaryKey({ columns: [table.id], name: "membalpzach_id"}),
]);

export const member = mysqlTable("member", {
	id: int().autoincrement().notNull(),
	fio: varchar({ length: 100 }).notNull(),
	gender: mysqlEnum(['М','Ж']).default('М').notNull(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	dateBirth: date("date_birth", { mode: 'string' }),
	membCity: int("memb_city").references(() => city.id, { onDelete: "restrict", onUpdate: "cascade" } ),
	tel1: varchar("tel_1", { length: 15 }),
	tel2: varchar("tel_2", { length: 15 }),
	membEmail: varchar("memb_email", { length: 100 }),
	sizeCloth: mysqlEnum("size_cloth", ['40','42','44','46','48','50','52','54','56','58','60','62','?']).default('?'),
	sizeShoe: mysqlEnum("size_shoe", ['32','33','34','35','36','37','38','39','40','41','42','43','44','45','46','47','48','49','50','?']).default('?'),
	userId: int("user_id").references(() => user.id),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	memb: tinyint().default(0),
	emergencyContact: varchar("emergency_contact", { length: 100 }),
	aboutMe: text("about_me"),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	lastPaymentDate: date("last_payment_date", { mode: 'string' }),
	photoPreview: mediumblob("photo_preview"),
	shareActivity: boolean("share_activity").default(false).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "member_id"}),
]);

export const memberInDepart = mysqlTable("member_in_depart", {
	id: int().autoincrement().notNull(),
	membdMemb: int("membd_memb").notNull().references(() => eventmemb.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	membdDate: date("membd_date", { mode: 'string' }).notNull(),
	membdDep: int("membd_dep").notNull().references(() => depart.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "member_in_depart_id"}),
	unique("membdepart_unique").on(table.membdDate, table.membdMemb),
]);

export const memberPhoto = mysqlTable("member_photo", {
	photo: mediumblob("photo"),
	id: int().notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "member_photo_id"}),
]);

export const memberSportCategory = mysqlTable("member_sport_category", {
	id: int().autoincrement().notNull(),
	type: mysqlEnum(['Разряд','Судья','Инструктор']),
	ball: varchar({ length: 10 }),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	datePr: date("date_pr", { mode: 'string' }),
	member: int().references(() => member.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	nomerPrik: varchar("nomer_prik", { length: 100 }),
	gdePris: varchar("gde_pris", { length: 100 }),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	dateCompletion: date("date_completion", { mode: 'string' }),
},
(table) => [
	primaryKey({ columns: [table.id], name: "member_sport_category_id"}),
]);

export const membershipApplication = mysqlTable("membership_application", {
	id: int().autoincrement().notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`),
	memberId: int("member_id").references(() => member.id),
	status: mysqlEnum(['Новая','Принято','Отклонено']).default('Новая'),
	votingResults: json("voting_results"),
	paymentConfirmed: tinyint("payment_confirmed").default(0),
},
(table) => [
	index("member").on(table.memberId),
	primaryKey({ columns: [table.id], name: "membership_application_id"}),
]);

export const minutesOfMeetings = mysqlTable("minutes_of_meetings", {
	id: int().autoincrement().notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`),
	filePath: varchar("file_path", { length: 256 }),
	fileName: varchar("file_name", { length: 256 }),
	fileTitle: varchar("file_title", { length: 512 }),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	fileDate: date("file_date", { mode: 'string' }),
},
(table) => [
	primaryKey({ columns: [table.id], name: "minutes_of_meetings_id"}),
]);

export const mount = mysqlTable("mount", {
	id: int().autoincrement().notNull(),
	mountRai: int("mount_rai").notNull().references(() => raion.id),
	mountName: varchar("mount_name", { length: 250 }).notNull(),
	mountHeight: int("mount_height"),
	mountDesc: text("mount_desc"),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "mount_id"}),
]);

export const okrug = mysqlTable("okrug", {
	id: int().autoincrement().notNull(),
	okrName: varchar("okr_name", { length: 100 }).notNull(),
	okrDesk: text("okr_desk"),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	okrCount: int("okr_count").references(() => country.id, { onDelete: "restrict", onUpdate: "cascade" } ),
},
(table) => [
	primaryKey({ columns: [table.id], name: "okrug_id"}),
]);

export const progrPod = mysqlTable("progr_pod", {
	id: int().notNull(),
	progRazd: varchar("prog_razd", { length: 50 }),
	progTem: varchar("prog_tem", { length: 250 }),
	progDesk: text("prog_desk"),
	tnp1: double(),
	pnp1: double(),
	tnp2: double(),
	pnp2: double(),
	tsp1: double(),
	psp1: double(),
	tsp2: double(),
	psp2: double(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	progRaz: int("prog_raz").references(() => progrPodRazd.id, { onDelete: "restrict", onUpdate: "cascade" } ),
},
(table) => [
	primaryKey({ columns: [table.id], name: "progr_pod_id"}),
]);

export const progrPodRazd = mysqlTable("progr_pod_razd", {
	id: int().autoincrement().notNull(),
	progRazd: varchar("prog_razd", { length: 50 }),
	progDesk: text("prog_desk"),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "progr_pod_razd_id"}),
]);

export const progrpInDepartPlan = mysqlTable("progrp_in_depart_plan", {
	id: int().autoincrement().notNull(),
	progrP: int("progr_p").references(() => progrPodRazd.id, { onDelete: "restrict", onUpdate: "cascade" } ),
	departPlan: int("depart_plan").references(() => departPlan.id, { onDelete: "cascade", onUpdate: "cascade" } ),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	index("base_eventalp_eventalp_FK").on(table.departPlan),
	primaryKey({ columns: [table.id], name: "progrp_in_depart_plan_id"}),
	unique("base_eventalp_unique").on(table.progrP, table.departPlan),
]);

export const raion = mysqlTable("raion", {
	id: int().autoincrement().notNull(),
	raiReg: int("rai_reg").notNull().references(() => region.id, { onDelete: "restrict", onUpdate: "cascade" } ),
	raiNum: varchar("rai_num", { length: 10 }).notNull(),
	raiName: varchar("rai_name", { length: 250 }).notNull(),
	raiDesc: text("rai_desc"),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "raion_id"}),
	unique("raion_unique").on(table.raiNum),
]);

export const region = mysqlTable("region", {
	id: int().autoincrement().notNull(),
	regionName: varchar("region_name", { length: 100 }).notNull(),
	regionDesk: text("region_desk"),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "region_id"}),
]);

export const regionalOffices = mysqlTable("regional_offices", {
	id: int().autoincrement().notNull(),
	directorMemberId: int("director_member_id").references(() => member.id, { onDelete: "set null", onUpdate: "restrict" } ),
	region: int().references(() => subekt.id, { onDelete: "set null", onUpdate: "restrict" } ),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`),
},
(table) => [
	primaryKey({ columns: [table.id], name: "regional_offices_id"}),
]);

export const rentStor = mysqlTable("rent_stor", {
	id: int().autoincrement().notNull(),
	rentStEq: int("rent_st_eq").notNull().references(() => rental.id),
	rentStMemb: int("rent_st_memb").notNull().references(() => member.id),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	rentStDates: date("rent_st_dates", { mode: 'string' }).notNull(),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	rentStDatef: date("rent_st_datef", { mode: 'string' }).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "rent_stor_id"}),
]);

export const rental = mysqlTable("rental", {
	id: int().autoincrement().notNull(),
	rentalEquip: int("rental_equip").notNull().references(() => equip.id),
	rentalStor: int("rental_stor").notNull().references(() => storage.id),
	rentalMorg: tinyint("rental_morg").default(0).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "rental_id"}),
]);

export const route = mysqlTable("route", {
	id: int().autoincrement().notNull(),
	routMount: int("rout_mount").notNull().references(() => mount.id),
	routName: varchar("rout_name", { length: 250 }).notNull(),
	routComp: mysqlEnum("rout_comp", ['','1Б','2А','2Б','3А','3Б','4А','4Б','5А','5Б','6А','6Б']).notNull(),
	routTip: mysqlEnum("rout_tip", ['ск','к','лс']).notNull(),
	routSup: varchar("rout_sup", { length: 100 }),
	routPer: int("rout_per"),
	routDesc: text("rout_desc"),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	routWinter: tinyint("rout_winter").default(0).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "route_id"}),
]);

export const storage = mysqlTable("storage", {
	id: int().autoincrement().notNull(),
	storName: varchar("stor_name", { length: 100 }).notNull(),
	storDesk: varchar("stor_desk", { length: 100 }).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	morg: tinyint().default(0).notNull(),
	storUser: int("stor_user").references(() => member.id),
},
(table) => [
	primaryKey({ columns: [table.id], name: "storage_id"}),
]);

export const subekt = mysqlTable("subekt", {
	id: int().autoincrement().notNull(),
	subName: varchar("sub_name", { length: 100 }).notNull(),
	subDesk: text("sub_desk"),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	subOkr: int("sub_okr").references(() => okrug.id, { onDelete: "restrict", onUpdate: "cascade" } ),
},
(table) => [
	primaryKey({ columns: [table.id], name: "subekt_id"}),
]);

export const user = mysqlTable("user", {
	id: int().autoincrement().notNull(),
	login: varchar({ length: 100 }).notNull(),
	password: varchar({ length: 100 }).notNull(),
	userRole: varchar("user_role", { length: 100 }).default('USER_ROLE').notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	confirmed: tinyint().default(0),
	passwordBckp: varchar("password_bckp", { length: 100 }),
	passwordResetToken: varchar("password_reset_token", { length: 300 }),
	passwordResetDate: datetime("password_reset_date", { mode: 'string'}),
},
(table) => [
	primaryKey({ columns: [table.id], name: "user_id"}),
	unique("user_unique").on(table.login),
]);

export const userToken = mysqlTable("user_token", {
	userId: int("user_id").notNull(),
	id: int().autoincrement().notNull(),
	token: longtext().notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "user_token_id"}),
]);

export const vopros = mysqlTable("vopros", {
	vopros: text(),
	resolved: tinyint().default(0),
	id: int().autoincrement().notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "vopros_id"}),
]);

export const zachetEl = mysqlTable("zachet_el", {
	id: int().autoincrement().notNull(),
	zachetName: int("zachet_name").notNull().references(() => zacheti.id),
	elName: varchar("el_name", { length: 100 }).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	opis: text(),
	np: int(),
	sp: int(),
	ss: int(),
	sm: int(),
	koment: varchar({ length: 100 }),
},
(table) => [
	primaryKey({ columns: [table.id], name: "zachet_el_id"}),
]);

export const zacheti = mysqlTable("zacheti", {
	zName: varchar("z_name", { length: 100 }).notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	id: int().autoincrement().notNull(),
	srok: int().default(1).notNull(),
},
(table) => [
	unique("zacheti_unique").on(table.id),
]);

export const zzzDeleteEventEquip = mysqlTable("zzz_delete_event_equip", {
	id: int().autoincrement().notNull(),
	eventId: int("event_id").notNull().references(() => eventalp.id),
	equipId: int("equip_id").notNull().references(() => equip.id),
	quant: int().notNull(),
	createdDate: datetime("created_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	updatedDate: datetime("updated_date", { mode: 'string'}).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
	eventTyp: mysqlEnum("event_typ", ['Все','НП','СП']).notNull(),
},
(table) => [
	primaryKey({ columns: [table.id], name: "zzz_delete_event_equip_id"}),
]);

export const eventCommunicationTime = mysqlTable("event_communication_time", {
	event: int().notNull().references(() => eventalp.id, { onDelete: "cascade" }),
	commTime: datetime("comm_time", { mode: "string" }).notNull(),
}, (table) => [
	primaryKey({ columns: [table.event, table.commTime] }),
]);
