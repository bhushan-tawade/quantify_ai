import mongoose, { Schema, Document, Model } from 'mongoose';

// ─────────────────────────────────────────────
//  TypeScript interface
// ─────────────────────────────────────────────

export interface ILead extends Document {
  // ── contact ───────────────────────────────
  email: string;           // required — captured at the email gate
  companyName?: string;    // optional form field
  role?: string;           // optional form field, e.g. "CTO", "Engineering Manager"
  teamSize?: number;       // optional — may differ from what was entered in the audit

  // ── audit reference ───────────────────────
  auditId: string;         // Audit._id as string (avoids ObjectId import in client code)
  shareId: string;         // Audit.shareId — lets you build the report URL from Lead alone

  // ── computed at capture time ──────────────
  totalSavings: number;    // denormalised from Audit so we can filter leads without joining
  highSavings: boolean;    // true when totalSavings >= 500 — triggers Credex outreach flag

  // ── timestamps ────────────────────────────
  createdAt: Date;
  updatedAt: Date;
}

// ─────────────────────────────────────────────
//  Mongoose schema
// ─────────────────────────────────────────────

const LeadSchema = new Schema<ILead>(
  {
    // ── contact ─────────────────────────────
    email: {
      type: String,
      required: [true, 'email is required'],
      trim: true,
      lowercase: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, 'email must be a valid email address'],
    },
    companyName: {
      type: String,
      trim: true,
    },
    role: {
      type: String,
      trim: true,
    },
    teamSize: {
      type: Number,
      min: [1, 'teamSize must be at least 1'],
    },

    // ── audit reference ──────────────────────
    auditId: {
      type: String,
      required: [true, 'auditId is required'],
      trim: true,
    },
    shareId: {
      type: String,
      required: [true, 'shareId is required'],
      trim: true,
    },

    // ── computed snapshot ────────────────────
    totalSavings: {
      type: Number,
      required: [true, 'totalSavings is required'],
      min: [0, 'totalSavings cannot be negative'],
    },
    highSavings: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'leads',
  }
);

// ─────────────────────────────────────────────
//  Indexes
// ─────────────────────────────────────────────

LeadSchema.index({ shareId: 1 });               // look up lead by audit share URL
LeadSchema.index({ highSavings: 1, createdAt: -1 }); // filter high-value leads newest-first
LeadSchema.index({ email: 1, shareId: 1 }, { unique: true }); // prevent duplicate submissions

// ─────────────────────────────────────────────
//  Model (singleton-safe for Next.js hot reload)
// ─────────────────────────────────────────────

const Lead: Model<ILead> =
  (mongoose.models.Lead as Model<ILead>) ||
  mongoose.model<ILead>('Lead', LeadSchema);

export default Lead;