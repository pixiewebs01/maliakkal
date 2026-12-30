"use server";

import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { advisorRegistrations, agriWaterRequests, bplRegistrations, churchRegistrations, personRegistrations } from "@/db/schema";
import { sendMail, siteUrl } from "@/lib/server/mail";
import { nextNumber } from "@/lib/server/numbers";
import { rateLimit } from "@/lib/server/rate-limit";
import { clientInfo } from "@/lib/server/session";
import { storage } from "@/lib/server/storage";
import { UploadError, isFile, saveUpload } from "@/lib/server/uploads";
import { ADVISORY_FEE_TEXT, CHURCH_FEE_TEXT, MAX_UPLOAD_MB, REPLY_DAYS, advisorCategories, agriWaterApplicants, bplProofs, churchNeeds, personPrefixes, personRoles } from "@/lib/portal";
import { site } from "@/lib/site";
import { advisorSchema, agriWaterSchema, bplSchema, churchSchema, employeeSchema, formToObject, personSchema, zodErrors, type FormState } from "@/lib/validation";

/*
 * Public registration forms: the Trust Advisory Board, BPL families, churches,
 * water for agriculture, and employees, employers, directors and Group 4S.
 * No account is needed. Each registration gets a number, the files go to private
 * storage, and the team is emailed.
 */

const OPEN = ["submitted", "under_review", "approved"] as const;
const tooBig = (f: File) => f.size > MAX_UPLOAD_MB * 1024 * 1024;

async function limited(kind: string) {
  const { ip } = await clientInfo();
  const r = await rateLimit(`${kind}:${ip}`, 5, 60 * 60);
  return r.ok ? null : { message: `Too many registrations from this connection. Try again in ${r.retryInMinutes} minutes, or call ${site.phone}.` };
}

async function notifyTeam(subject: string, text: string) {
  if (process.env.ADMIN_NOTIFY_EMAIL) await sendMail({ to: process.env.ADMIN_NOTIFY_EMAIL, subject, text });
}

/* ---------------------------------------------------------- advisory board */

export async function submitAdvisor(_prev: FormState, form: FormData): Promise<FormState> {
  const raw = formToObject(form);
  const values = { ...raw, terms: undefined };
  const block = await limited("advisor");
  if (block) return { ...block, values };

  const parsed = advisorSchema.safeParse(raw);
  const photo = form.get("photo");
  const errors = parsed.success ? {} : zodErrors(parsed.error);
  if (!isFile(photo)) errors.photo = "Upload a recent photograph.";
  else if (tooBig(photo)) errors.photo = `The photo is larger than ${MAX_UPLOAD_MB} MB.`;
  if (!parsed.success || Object.keys(errors).length) {
    return { message: "Please check the highlighted fields.", errors, values };
  }
  const v = parsed.data;

  const existing = await db.query.advisorRegistrations.findFirst({
    where: and(eq(advisorRegistrations.phone, v.phone), eq(advisorRegistrations.division, v.division), inArray(advisorRegistrations.status, [...OPEN])),
    columns: { registrationNo: true },
  });
  if (existing) {
    return { message: `This mobile number is already registered for this division (${existing.registrationNo}). Call ${site.phone} if you need to change anything.`, values };
  }

  const registrationNo = await nextNumber("ADV");
  const [row] = await db
    .insert(advisorRegistrations)
    .values({
      registrationNo,
      name: v.name,
      phone: v.phone,
      email: v.email ?? null,
      category: v.category,
      categoryOther: v.category === "other" ? (v.categoryOther ?? null) : null,
      division: v.division,
      qualification: v.qualification,
      termsAccepted: true,
    })
    .returning();

  try {
    await saveUpload(photo as File, { kind: "profile_photo", advisorId: row.id, uploadedBy: null, imagesOnly: true, label: "Photograph" });
  } catch (err) {
    await db.delete(advisorRegistrations).where(eq(advisorRegistrations.id, row.id));
    if (err instanceof UploadError) return { message: "Please check the highlighted fields.", errors: { photo: err.message }, values };
    throw err;
  }

  const area = v.category === "other" ? `Other: ${v.categoryOther}` : advisorCategories[v.category];
  await notifyTeam(
    `New Advisory Board registration ${registrationNo}`,
    `${v.name} registered for the Trust Advisory Board.\n\nCategory: ${area}\nQualification: ${v.qualification}\nMobile: ${v.phone}${v.email ? `\nEmail: ${v.email}` : ""}\n\n${siteUrl()}/admin/advisory/${row.id}`,
  );
  if (v.email) {
    await sendMail({
      to: v.email,
      subject: `Advisory Board registration received: ${registrationNo}`,
      text: `Hello ${v.name},\n\nThank you for registering for the Trust Advisory Board. Your registration number is ${registrationNo}.\n\nOur team will contact you within ${REPLY_DAYS} days. Check the current stage any time: ${siteUrl()}/track\n\nOnce we confirm your application, the non-refundable registration fee of ${ADVISORY_FEE_TEXT} is paid online or by bank transfer.`,
    });
  }
  return { ok: true, message: registrationNo };
}

/* ------------------------------------------------------------ BPL families */

export async function submitBpl(_prev: FormState, form: FormData): Promise<FormState> {
  const raw = formToObject(form);
  const values = { ...raw, declaration: undefined };
  const block = await limited("bpl");
  if (block) return { ...block, values };

  const parsed = bplSchema.safeParse(raw);
  const proof = form.get("proof");
  const idProof = form.get("idProof");
  const errors = parsed.success ? {} : zodErrors(parsed.error);
  if (!isFile(proof)) errors.proof = "Upload a photo or scan of your ration card or other proof.";
  else if (tooBig(proof)) errors.proof = `This file is larger than ${MAX_UPLOAD_MB} MB.`;
  if (isFile(idProof) && tooBig(idProof)) errors.idProof = `This file is larger than ${MAX_UPLOAD_MB} MB.`;
  if (!parsed.success || Object.keys(errors).length) {
    return { message: "Please check the highlighted fields.", errors, values };
  }
  const v = parsed.data;

  const existing = await db.query.bplRegistrations.findFirst({
    where: and(eq(bplRegistrations.phone, v.phone), inArray(bplRegistrations.status, [...OPEN])),
    columns: { registrationNo: true },
  });
  if (existing) {
    return { message: `A family is already registered with this mobile number (${existing.registrationNo}). Call ${site.phone} if you need to change anything.`, values };
  }

  const registrationNo = await nextNumber("BPL");
  const [row] = await db
    .insert(bplRegistrations)
    .values({
      registrationNo,
      headName: v.headName,
      phone: v.phone,
      email: v.email ?? null,
      address: v.address,
      district: v.district,
      state: v.state,
      pincode: v.pincode,
      familyMembers: v.familyMembers,
      proofType: v.proofType,
      proofNumber: v.proofNumber ?? null,
      churchName: v.churchName ?? null,
      notes: v.notes ?? null,
      declarationAccepted: true,
    })
    .returning();

  let field = "proof";
  try {
    await saveUpload(proof as File, { kind: "bpl_proof", bplId: row.id, uploadedBy: null, label: bplProofs[v.proofType] });
    field = "idProof";
    if (isFile(idProof)) await saveUpload(idProof, { kind: "id_proof", bplId: row.id, uploadedBy: null, label: "ID proof" });
  } catch (err) {
    // Deleting the row also removes the record of any file already saved.
    await db.delete(bplRegistrations).where(eq(bplRegistrations.id, row.id));
    if (err instanceof UploadError) return { message: "Please check the highlighted fields.", errors: { [field]: err.message }, values };
    throw err;
  }

  await notifyTeam(
    `New BPL family registration ${registrationNo}`,
    `${v.headName} registered a family of ${v.familyMembers} for BPL support.\n\nProof: ${bplProofs[v.proofType]}${v.proofNumber ? ` (${v.proofNumber})` : ""}\nMobile: ${v.phone}\nPlace: ${v.district}, ${v.state} ${v.pincode}${v.churchName ? `\nChurch: ${v.churchName}` : ""}\n\n${siteUrl()}/admin/bpl/${row.id}`,
  );
  if (v.email) {
    await sendMail({
      to: v.email,
      subject: `BPL family registration received: ${registrationNo}`,
      text: `Hello ${v.headName},\n\nWe have your family's registration. Your registration number is ${registrationNo}.\n\nOur team will check your documents and call you within ${REPLY_DAYS} days. Check the current stage any time: ${siteUrl()}/track\n\nOnce your family is verified, you can buy the full Food (Ready to Eat & Drink) package for ₹24 (Except Transport and Taxes).`,
    });
  }
  return { ok: true, message: registrationNo };
}

/* ---------------------------------------------- churches, for power and water */

export async function submitChurch(_prev: FormState, form: FormData): Promise<FormState> {
  const values = formToObject(form);
  const block = await limited("church");
  if (block) return { ...block, values };

  const parsed = churchSchema.safeParse(values);
  if (!parsed.success) return { message: "Please check the highlighted fields.", errors: zodErrors(parsed.error), values };
  const v = parsed.data;

  const existing = await db.query.churchRegistrations.findFirst({
    where: and(eq(churchRegistrations.phone, v.phone), inArray(churchRegistrations.status, [...OPEN])),
    columns: { registrationNo: true },
  });
  if (existing) {
    return { message: `A church is already registered with this mobile number (${existing.registrationNo}). Call ${site.phone} if you need to change anything.`, values };
  }

  const registrationNo = await nextNumber("CHR");
  const [row] = await db
    .insert(churchRegistrations)
    .values({ registrationNo, ...v, email: v.email ?? null, notes: v.notes ?? null })
    .returning({ id: churchRegistrations.id });

  await notifyTeam(
    `New church registration ${registrationNo}`,
    `${v.churchName} registered for ${churchNeeds[v.need]}.\n\nFather: ${v.fatherName}\nBishop House: ${v.bishopHouse}${v.feeHelp ? "\nAsked for help with the registration fee" : ""}\nContact: ${v.contactName}\nMobile: ${v.phone}${v.email ? `\nEmail: ${v.email}` : ""}\nPlace: ${v.district}, ${v.state} ${v.pincode}\n\n${siteUrl()}/admin/churches/${row.id}`,
  );
  if (v.email) {
    await sendMail({
      to: v.email,
      subject: `Church registration received: ${registrationNo}`,
      text: `Hello ${v.contactName},\n\nWe have the registration of ${v.churchName} for ${churchNeeds[v.need]}. Your registration number is ${registrationNo}.\n\nOur team will contact you within ${REPLY_DAYS} days. The registration fee is ${CHURCH_FEE_TEXT}.${v.feeHelp ? " We have noted that you need help with the fee." : ""} Check the current stage any time: ${siteUrl()}/track`,
    });
  }
  return { ok: true, message: registrationNo };
}

/* --------------------------------------------------- water for agriculture */

export async function submitAgriWater(_prev: FormState, form: FormData): Promise<FormState> {
  const values = formToObject(form);
  const block = await limited("agriwater");
  if (block) return { ...block, values };

  const parsed = agriWaterSchema.safeParse(values);
  if (!parsed.success) return { message: "Please check the highlighted fields.", errors: zodErrors(parsed.error), values };
  const v = parsed.data;

  const existing = await db.query.agriWaterRequests.findFirst({
    where: and(eq(agriWaterRequests.phone, v.phone), inArray(agriWaterRequests.status, [...OPEN])),
    columns: { registrationNo: true },
  });
  if (existing) {
    return { message: `Water for agriculture is already asked for with this mobile number (${existing.registrationNo}). Call ${site.phone} if you need to change anything.`, values };
  }

  const registrationNo = await nextNumber("AGW");
  const fpoName = v.applicant === "fpo" ? (v.fpoName ?? null) : null;
  const [row] = await db
    .insert(agriWaterRequests)
    .values({ registrationNo, ...v, fpoName, email: v.email ?? null })
    .returning({ id: agriWaterRequests.id });

  await notifyTeam(
    `New request for agricultural water ${registrationNo}`,
    `${fpoName ?? v.contactName} asked for water for agriculture.\n\nFrom: ${agriWaterApplicants[v.applicant]}\nContact: ${v.contactName}\nMobile: ${v.phone}${v.email ? `\nEmail: ${v.email}` : ""}\nPlace: ${v.district}, ${v.state} ${v.pincode}\n\nWater needed: ${v.requirement}\n\n${siteUrl()}/admin/agricultural-water/${row.id}`,
  );
  if (v.email) {
    await sendMail({
      to: v.email,
      subject: `Request for agricultural water received: ${registrationNo}`,
      text: `Hello ${v.contactName},\n\nWe have your request for water for agriculture. Your registration number is ${registrationNo}.\n\nOur team will contact you within ${REPLY_DAYS} days. Check the current stage any time: ${siteUrl()}/track`,
    });
  }
  return { ok: true, message: registrationNo };
}

/* ---------------------------- employees, employers, directors and Group 4S */

export async function submitPerson(_prev: FormState, form: FormData): Promise<FormState> {
  const raw = formToObject(form);
  const values = { ...raw, declaration: undefined };
  const block = await limited("person");
  if (block) return { ...block, values };

  const isEmployee = raw.role === "employee";
  const parsed = isEmployee ? employeeSchema.safeParse(raw) : personSchema.safeParse(raw);
  const errors = parsed.success ? {} : zodErrors(parsed.error);

  // Only employees send documents.
  const files = isEmployee
    ? ([
        ["cv", "cv", "Upload your CV."],
        ["biodata", "biodata", "Upload your biodata."],
        ["wardCertificate", "ward_certificate", "Upload the document attested by your ward member."],
      ] as const).map(([field, kind, missing]) => ({ field, kind, missing, file: form.get(field) }))
    : [];
  for (const f of files) {
    if (!isFile(f.file)) errors[f.field] = f.missing;
    else if (tooBig(f.file)) errors[f.field] = `This file is larger than ${MAX_UPLOAD_MB} MB.`;
  }
  if (!parsed.success || Object.keys(errors).length) {
    return { message: "Please check the highlighted fields.", errors, values };
  }
  const { declaration, ...v } = parsed.data;
  void declaration; // Checked above; not stored.
  const role = personRoles[v.role];

  const existing = await db.query.personRegistrations.findFirst({
    where: and(eq(personRegistrations.phone, v.phone), eq(personRegistrations.role, v.role), inArray(personRegistrations.status, [...OPEN])),
    columns: { registrationNo: true },
  });
  if (existing) {
    return { message: `This mobile number is already registered as ${role} (${existing.registrationNo}). Call ${site.phone} if you need to change anything.`, values };
  }

  const registrationNo = await nextNumber(personPrefixes[v.role]);
  const [row] = await db.insert(personRegistrations).values({ registrationNo, ...v }).returning({ id: personRegistrations.id });

  let field = "";
  const saved: string[] = [];
  try {
    for (const f of files) {
      field = f.field;
      const doc = await saveUpload(f.file as File, { kind: f.kind, personId: row.id, uploadedBy: null });
      saved.push(doc.storageKey);
    }
  } catch (err) {
    // Remove any file already saved, then the row and its file records.
    await Promise.allSettled(saved.map((key) => storage().remove(key)));
    await db.delete(personRegistrations).where(eq(personRegistrations.id, row.id));
    if (err instanceof UploadError) return { message: "Please check the highlighted fields.", errors: { [field]: err.message }, values };
    throw err;
  }

  await notifyTeam(
    `New registration ${registrationNo}: ${role}`,
    `${v.name} registered as ${role}.\n\nMobile: ${v.phone}${v.email ? `\nEmail: ${v.email}` : ""}\nPlace: ${v.district}, ${v.state} ${v.pincode}${v.feeHelp ? "\nAsked for help with the registration fee" : ""}\n\n${siteUrl()}/admin/people/${row.id}`,
  );
  if (v.email) {
    await sendMail({
      to: v.email,
      subject: `Registration received: ${registrationNo}`,
      text: `Hello ${v.name},\n\nWe have your registration as ${role}. Your registration number is ${registrationNo}.\n\nOur team will contact you within ${REPLY_DAYS} days. Check the current stage any time: ${siteUrl()}/track`,
    });
  }
  return { ok: true, message: registrationNo };
}
