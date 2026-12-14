import { relations } from "drizzle-orm/relations";
import { eventalp, ascent, member, route, raion, base, baseHouse, baseHouseRoom, baseInEventalp, baseroomInEvent, boardMembers, subekt, city, contrInBase, contractor, depart, departPlan, laba, departPlanJournal, equip, equipMtc, storage, eventApplication, eventContractorService, equipmentTemplate, eventEquipment, eventFiles, eventInstructionLog, eventManagementStaff, eventWarnings, eventalpInRaion, eventmemb, eventmemberInEventroom, labaRouteAscent, labaTr, membalp, membalpzach, user, memberInDepart, memberSportCategory, membershipApplication, mount, country, okrug, progrPodRazd, progrPod, progrpInDepartPlan, region, regionalOffices, rentStor, rental, zacheti, zachetEl, zzzDeleteEventEquip } from "./schema";

export const ascentRelations = relations(ascent, ({one}) => ({
	eventalp: one(eventalp, {
		fields: [ascent.ascEvent],
		references: [eventalp.id]
	}),
	member: one(member, {
		fields: [ascent.ascMemb],
		references: [member.id]
	}),
	route: one(route, {
		fields: [ascent.ascRoute],
		references: [route.id]
	}),
}));

export const eventalpRelations = relations(eventalp, ({one, many}) => ({
	ascents: many(ascent),
	baseInEventalps: many(baseInEventalp),
	baseroomInEvents: many(baseroomInEvent),
	departs: many(depart),
	eventApplications: many(eventApplication),
	eventContractorServices: many(eventContractorService),
	eventEquipments: many(eventEquipment),
	eventFiles: many(eventFiles),
	eventInstructionLogs: many(eventInstructionLog),
	eventManagementStaffs: many(eventManagementStaff),
	eventWarnings: many(eventWarnings),
	member_eventSt: one(member, {
		fields: [eventalp.eventSt],
		references: [member.id],
		relationName: "eventalp_eventSt_member_id"
	}),
	member_eventOb: one(member, {
		fields: [eventalp.eventOb],
		references: [member.id],
		relationName: "eventalp_eventOb_member_id"
	}),
	member_eventOrganizer: one(member, {
		fields: [eventalp.eventOrganizer],
		references: [member.id],
		relationName: "eventalp_eventOrganizer_member_id"
	}),
	member_eventDoctor: one(member, {
		fields: [eventalp.eventDoctor],
		references: [member.id],
		relationName: "eventalp_eventDoctor_member_id"
	}),
	eventalpInRaions: many(eventalpInRaion),
	eventmembs: many(eventmemb),
	zzzDeleteEventEquips: many(zzzDeleteEventEquip),
}));

export const memberRelations = relations(member, ({one, many}) => ({
	ascents: many(ascent),
	boardMembers: many(boardMembers),
	departs: many(depart),
	equipMtcs: many(equipMtc),
	eventApplications: many(eventApplication),
	eventManagementStaffs_ob: many(eventManagementStaff, {
		relationName: "eventManagementStaff_ob_member_id"
	}),
	eventManagementStaffs_st: many(eventManagementStaff, {
		relationName: "eventManagementStaff_st_member_id"
	}),
	eventManagementStaffs_doctor: many(eventManagementStaff, {
		relationName: "eventManagementStaff_doctor_member_id"
	}),
	eventalps_eventSt: many(eventalp, {
		relationName: "eventalp_eventSt_member_id"
	}),
	eventalps_eventOb: many(eventalp, {
		relationName: "eventalp_eventOb_member_id"
	}),
	eventalps_eventOrganizer: many(eventalp, {
		relationName: "eventalp_eventOrganizer_member_id"
	}),
	eventalps_eventDoctor: many(eventalp, {
		relationName: "eventalp_eventDoctor_member_id"
	}),
	eventmembs: many(eventmemb),
	labaRouteAscents: many(labaRouteAscent),
	membalps: many(membalp),
	membalpzaches: many(membalpzach),
	city: one(city, {
		fields: [member.membCity],
		references: [city.id]
	}),
	user: one(user, {
		fields: [member.userId],
		references: [user.id]
	}),
	memberSportCategories: many(memberSportCategory),
	membershipApplications: many(membershipApplication),
	regionalOffices: many(regionalOffices),
	rentStors: many(rentStor),
	storages: many(storage),
}));

export const routeRelations = relations(route, ({one, many}) => ({
	ascents: many(ascent),
	departPlans: many(departPlan),
	mount: one(mount, {
		fields: [route.routMount],
		references: [mount.id]
	}),
}));

export const baseRelations = relations(base, ({one, many}) => ({
	raion: one(raion, {
		fields: [base.baseRai],
		references: [raion.id]
	}),
	baseHouses: many(baseHouse),
	baseInEventalps: many(baseInEventalp),
	contrInBases: many(contrInBase),
}));

export const raionRelations = relations(raion, ({one, many}) => ({
	bases: many(base),
	eventalpInRaions: many(eventalpInRaion),
	labas: many(laba),
	mounts: many(mount),
	region: one(region, {
		fields: [raion.raiReg],
		references: [region.id]
	}),
}));

export const baseHouseRelations = relations(baseHouse, ({one, many}) => ({
	base: one(base, {
		fields: [baseHouse.basefdBase],
		references: [base.id]
	}),
	baseHouseRooms: many(baseHouseRoom),
}));

export const baseHouseRoomRelations = relations(baseHouseRoom, ({one, many}) => ({
	baseHouse: one(baseHouse, {
		fields: [baseHouseRoom.basenomFd],
		references: [baseHouse.id]
	}),
	baseroomInEvents: many(baseroomInEvent),
}));

export const baseInEventalpRelations = relations(baseInEventalp, ({one}) => ({
	base: one(base, {
		fields: [baseInEventalp.baseM],
		references: [base.id]
	}),
	eventalp: one(eventalp, {
		fields: [baseInEventalp.eventM],
		references: [eventalp.id]
	}),
}));

export const baseroomInEventRelations = relations(baseroomInEvent, ({one, many}) => ({
	baseHouseRoom: one(baseHouseRoom, {
		fields: [baseroomInEvent.basefd],
		references: [baseHouseRoom.id]
	}),
	eventalp: one(eventalp, {
		fields: [baseroomInEvent.event],
		references: [eventalp.id]
	}),
	eventmemberInEventrooms: many(eventmemberInEventroom),
}));

export const boardMembersRelations = relations(boardMembers, ({one}) => ({
	member: one(member, {
		fields: [boardMembers.memberId],
		references: [member.id]
	}),
}));

export const cityRelations = relations(city, ({one, many}) => ({
	subekt: one(subekt, {
		fields: [city.citySub],
		references: [subekt.id]
	}),
	members: many(member),
}));

export const subektRelations = relations(subekt, ({one, many}) => ({
	cities: many(city),
	regionalOffices: many(regionalOffices),
	okrug: one(okrug, {
		fields: [subekt.subOkr],
		references: [okrug.id]
	}),
}));

export const contrInBaseRelations = relations(contrInBase, ({one}) => ({
	base: one(base, {
		fields: [contrInBase.baseBase],
		references: [base.id]
	}),
	contractor: one(contractor, {
		fields: [contrInBase.baseContr],
		references: [contractor.id]
	}),
}));

export const contractorRelations = relations(contractor, ({many}) => ({
	contrInBases: many(contrInBase),
	eventContractorServices: many(eventContractorService),
}));

export const departRelations = relations(depart, ({one, many}) => ({
	eventalp: one(eventalp, {
		fields: [depart.departEvent],
		references: [eventalp.id]
	}),
	member: one(member, {
		fields: [depart.departInst],
		references: [member.id]
	}),
	departPlans: many(departPlan),
	eventApplications: many(eventApplication),
	memberInDeparts: many(memberInDepart),
}));

export const departPlanRelations = relations(departPlan, ({one, many}) => ({
	depart: one(depart, {
		fields: [departPlan.department],
		references: [depart.id]
	}),
	route: one(route, {
		fields: [departPlan.route],
		references: [route.id]
	}),
	laba: one(laba, {
		fields: [departPlan.laba],
		references: [laba.id]
	}),
	departPlanJournals: many(departPlanJournal),
	labaRouteAscents: many(labaRouteAscent),
	progrpInDepartPlans: many(progrpInDepartPlan),
}));

export const labaRelations = relations(laba, ({one, many}) => ({
	departPlans: many(departPlan),
	raion: one(raion, {
		fields: [laba.labaRai],
		references: [raion.id]
	}),
	labaTrs: many(labaTr),
}));

export const departPlanJournalRelations = relations(departPlanJournal, ({one}) => ({
	departPlan: one(departPlan, {
		fields: [departPlanJournal.plan],
		references: [departPlan.id]
	}),
}));

export const equipMtcRelations = relations(equipMtc, ({one}) => ({
	equip: one(equip, {
		fields: [equipMtc.equip],
		references: [equip.id]
	}),
	member: one(member, {
		fields: [equipMtc.equipMember],
		references: [member.id]
	}),
	storage: one(storage, {
		fields: [equipMtc.equipStorage],
		references: [storage.id]
	}),
}));

export const equipRelations = relations(equip, ({many}) => ({
	equipMtcs: many(equipMtc),
	eventEquipments: many(eventEquipment),
	rentals: many(rental),
	zzzDeleteEventEquips: many(zzzDeleteEventEquip),
}));

export const storageRelations = relations(storage, ({one, many}) => ({
	equipMtcs: many(equipMtc),
	rentals: many(rental),
	member: one(member, {
		fields: [storage.storUser],
		references: [member.id]
	}),
}));

export const eventApplicationRelations = relations(eventApplication, ({one}) => ({
	eventalp: one(eventalp, {
		fields: [eventApplication.event],
		references: [eventalp.id]
	}),
	member: one(member, {
		fields: [eventApplication.member],
		references: [member.id]
	}),
	depart: one(depart, {
		fields: [eventApplication.department],
		references: [depart.id]
	}),
}));

export const eventContractorServiceRelations = relations(eventContractorService, ({one}) => ({
	contractor: one(contractor, {
		fields: [eventContractorService.contractor],
		references: [contractor.id]
	}),
	eventalp: one(eventalp, {
		fields: [eventContractorService.event],
		references: [eventalp.id]
	}),
}));

export const eventEquipmentRelations = relations(eventEquipment, ({one}) => ({
	equipmentTemplate: one(equipmentTemplate, {
		fields: [eventEquipment.templateId],
		references: [equipmentTemplate.id]
	}),
	equip: one(equip, {
		fields: [eventEquipment.equipId],
		references: [equip.id]
	}),
	eventalp: one(eventalp, {
		fields: [eventEquipment.eventId],
		references: [eventalp.id]
	}),
}));

export const equipmentTemplateRelations = relations(equipmentTemplate, ({many}) => ({
	eventEquipments: many(eventEquipment),
}));

export const eventFilesRelations = relations(eventFiles, ({one}) => ({
	eventalp: one(eventalp, {
		fields: [eventFiles.event],
		references: [eventalp.id]
	}),
}));

export const eventInstructionLogRelations = relations(eventInstructionLog, ({one}) => ({
	eventalp: one(eventalp, {
		fields: [eventInstructionLog.event],
		references: [eventalp.id]
	}),
}));

export const eventManagementStaffRelations = relations(eventManagementStaff, ({one}) => ({
	eventalp: one(eventalp, {
		fields: [eventManagementStaff.event],
		references: [eventalp.id]
	}),
	member_ob: one(member, {
		fields: [eventManagementStaff.ob],
		references: [member.id],
		relationName: "eventManagementStaff_ob_member_id"
	}),
	member_st: one(member, {
		fields: [eventManagementStaff.st],
		references: [member.id],
		relationName: "eventManagementStaff_st_member_id"
	}),
	member_doctor: one(member, {
		fields: [eventManagementStaff.doctor],
		references: [member.id],
		relationName: "eventManagementStaff_doctor_member_id"
	}),
}));

export const eventWarningsRelations = relations(eventWarnings, ({one}) => ({
	eventalp: one(eventalp, {
		fields: [eventWarnings.event],
		references: [eventalp.id]
	}),
}));

export const eventalpInRaionRelations = relations(eventalpInRaion, ({one}) => ({
	eventalp: one(eventalp, {
		fields: [eventalpInRaion.eventM],
		references: [eventalp.id]
	}),
	raion: one(raion, {
		fields: [eventalpInRaion.raionM],
		references: [raion.id]
	}),
}));

export const eventmembRelations = relations(eventmemb, ({one, many}) => ({
	eventalp: one(eventalp, {
		fields: [eventmemb.eventmembEven],
		references: [eventalp.id]
	}),
	member: one(member, {
		fields: [eventmemb.eventmembMemb],
		references: [member.id]
	}),
	eventmemberInEventrooms: many(eventmemberInEventroom),
	memberInDeparts: many(memberInDepart),
}));

export const eventmemberInEventroomRelations = relations(eventmemberInEventroom, ({one}) => ({
	baseroomInEvent: one(baseroomInEvent, {
		fields: [eventmemberInEventroom.basePer],
		references: [baseroomInEvent.id]
	}),
	eventmemb: one(eventmemb, {
		fields: [eventmemberInEventroom.eventPer],
		references: [eventmemb.id]
	}),
}));

export const labaRouteAscentRelations = relations(labaRouteAscent, ({one}) => ({
	departPlan: one(departPlan, {
		fields: [labaRouteAscent.departPlan],
		references: [departPlan.id]
	}),
	labaTr: one(labaTr, {
		fields: [labaRouteAscent.labaRoute],
		references: [labaTr.id]
	}),
	member: one(member, {
		fields: [labaRouteAscent.ascentMember],
		references: [member.id]
	}),
}));

export const labaTrRelations = relations(labaTr, ({one, many}) => ({
	labaRouteAscents: many(labaRouteAscent),
	laba: one(laba, {
		fields: [labaTr.labatrLab],
		references: [laba.id]
	}),
}));

export const membalpRelations = relations(membalp, ({one}) => ({
	member: one(member, {
		fields: [membalp.id],
		references: [member.id]
	}),
}));

export const membalpzachRelations = relations(membalpzach, ({one}) => ({
	member: one(member, {
		fields: [membalpzach.zachmemb],
		references: [member.id]
	}),
}));

export const userRelations = relations(user, ({many}) => ({
	members: many(member),
}));

export const memberInDepartRelations = relations(memberInDepart, ({one}) => ({
	depart: one(depart, {
		fields: [memberInDepart.membdDep],
		references: [depart.id]
	}),
	eventmemb: one(eventmemb, {
		fields: [memberInDepart.membdMemb],
		references: [eventmemb.id]
	}),
}));

export const memberSportCategoryRelations = relations(memberSportCategory, ({one}) => ({
	member: one(member, {
		fields: [memberSportCategory.member],
		references: [member.id]
	}),
}));

export const membershipApplicationRelations = relations(membershipApplication, ({one}) => ({
	member: one(member, {
		fields: [membershipApplication.memberId],
		references: [member.id]
	}),
}));

export const mountRelations = relations(mount, ({one, many}) => ({
	raion: one(raion, {
		fields: [mount.mountRai],
		references: [raion.id]
	}),
	routes: many(route),
}));

export const okrugRelations = relations(okrug, ({one, many}) => ({
	country: one(country, {
		fields: [okrug.okrCount],
		references: [country.id]
	}),
	subekts: many(subekt),
}));

export const countryRelations = relations(country, ({many}) => ({
	okrugs: many(okrug),
}));

export const progrPodRelations = relations(progrPod, ({one}) => ({
	progrPodRazd: one(progrPodRazd, {
		fields: [progrPod.progRaz],
		references: [progrPodRazd.id]
	}),
}));

export const progrPodRazdRelations = relations(progrPodRazd, ({many}) => ({
	progrPods: many(progrPod),
	progrpInDepartPlans: many(progrpInDepartPlan),
}));

export const progrpInDepartPlanRelations = relations(progrpInDepartPlan, ({one}) => ({
	departPlan: one(departPlan, {
		fields: [progrpInDepartPlan.departPlan],
		references: [departPlan.id]
	}),
	progrPodRazd: one(progrPodRazd, {
		fields: [progrpInDepartPlan.progrP],
		references: [progrPodRazd.id]
	}),
}));

export const regionRelations = relations(region, ({many}) => ({
	raions: many(raion),
}));

export const regionalOfficesRelations = relations(regionalOffices, ({one}) => ({
	member: one(member, {
		fields: [regionalOffices.directorMemberId],
		references: [member.id]
	}),
	subekt: one(subekt, {
		fields: [regionalOffices.region],
		references: [subekt.id]
	}),
}));

export const rentStorRelations = relations(rentStor, ({one}) => ({
	member: one(member, {
		fields: [rentStor.rentStMemb],
		references: [member.id]
	}),
	rental: one(rental, {
		fields: [rentStor.rentStEq],
		references: [rental.id]
	}),
}));

export const rentalRelations = relations(rental, ({one, many}) => ({
	rentStors: many(rentStor),
	equip: one(equip, {
		fields: [rental.rentalEquip],
		references: [equip.id]
	}),
	storage: one(storage, {
		fields: [rental.rentalStor],
		references: [storage.id]
	}),
}));

export const zachetElRelations = relations(zachetEl, ({one}) => ({
	zacheti: one(zacheti, {
		fields: [zachetEl.zachetName],
		references: [zacheti.id]
	}),
}));

export const zachetiRelations = relations(zacheti, ({many}) => ({
	zachetEls: many(zachetEl),
}));

export const zzzDeleteEventEquipRelations = relations(zzzDeleteEventEquip, ({one}) => ({
	equip: one(equip, {
		fields: [zzzDeleteEventEquip.equipId],
		references: [equip.id]
	}),
	eventalp: one(eventalp, {
		fields: [zzzDeleteEventEquip.eventId],
		references: [eventalp.id]
	}),
}));