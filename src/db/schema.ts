import { pgTable, text, integer, timestamp, boolean, json, real, uuid } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password_hash: text("password_hash").notNull(),
  role: text("role").default("staff").notNull(), // 'admin' | 'doctor' | 'staff'
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const patients = pgTable("patients", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  gender: text("gender").notNull(),
  phone: text("phone").notNull(),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const prescriptions = pgTable("prescriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  patient_id: uuid("patient_id")
    .references(() => patients.id, { onDelete: "cascade" })
    .notNull(),
  image_url: text("image_url").notNull(),
  raw_ocr: text("raw_ocr").notNull(),
  corrected_text: text("corrected_text").notNull(),
  ai_summary: text("ai_summary").notNull(),
  medicines_json: json("medicines_json").$type<any[]>().notNull(),
  doctor_notes: text("doctor_notes"),
  tags: json("tags").$type<string[]>(),
  important: boolean("important").default(false).notNull(),
  ocr_confidence: real("ocr_confidence"),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const patientsRelations = relations(patients, ({ many }) => ({
  prescriptions: many(prescriptions),
}));

export const prescriptionsRelations = relations(prescriptions, ({ one }) => ({
  patient: one(patients, {
    fields: [prescriptions.patient_id],
    references: [patients.id],
  }),
}));

export type UserRow = typeof users.$inferSelect;
export type NewUserRow = typeof users.$inferInsert;
export type PatientRow = typeof patients.$inferSelect;
export type NewPatientRow = typeof patients.$inferInsert;
export type PrescriptionRow = typeof prescriptions.$inferSelect;
export type NewPrescriptionRow = typeof prescriptions.$inferInsert;
