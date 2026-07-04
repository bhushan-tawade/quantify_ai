import { Schema } from 'mongoose';

// ─────────────────────────────────────────────
//  TypeScript interface
// ─────────────────────────────────────────────

export interface IToolInput {
  toolId: string;       // e.g. "cursor", "chatgpt", "anthropic_api"
  toolName: string;     // e.g. "Cursor", "ChatGPT"
  plan: string;         // e.g. "pro", "team", "enterprise"
  monthlySpend: number; // total monthly cost in USD (seats × price)
  seats: number;        // number of seats / licences
}

// ─────────────────────────────────────────────
//  Mongoose sub-document schema
//  (exported so Audit.ts can embed it)
// ─────────────────────────────────────────────

export const ToolInputSchema = new Schema<IToolInput>(
  {
    toolId: {
      type: String,
      required: [true, 'toolId is required'],
      trim: true,
    },
    toolName: {
      type: String,
      required: [true, 'toolName is required'],
      trim: true,
    },
    plan: {
      type: String,
      required: [true, 'plan is required'],
      trim: true,
      lowercase: true,
    },
    monthlySpend: {
      type: Number,
      required: [true, 'monthlySpend is required'],
      min: [0, 'monthlySpend cannot be negative'],
    },
    seats: {
      type: Number,
      required: [true, 'seats is required'],
      min: [1, 'seats must be at least 1'],
    },
  },
  { _id: false } // no separate _id for subdocs
);